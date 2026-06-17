const express = require('express');
const { body, validationResult } = require('express-validator');
const moment = require('moment');
const Booking = require('../models/Booking');
const Schedule = require('../models/Schedule');
const Course = require('../models/Course');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

const sendNotification = async (userId, type, title, content, scheduleId = null, bookingId = null) => {
  try {
    await Notification.create({ user: userId, type, title, content, schedule: scheduleId, booking: bookingId });
  } catch (err) {
    console.error('Failed to send notification:', err);
  }
};

router.get('/', protect, async (req, res, next) => {
  try {
    const { status, schedule, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (req.user.role === 'member') {
      query.member = req.user._id;
    }
    if (status) query.status = status;
    if (schedule) query.schedule = schedule;
    
    const bookings = await Booking.find(query)
      .populate('schedule')
      .populate({
        path: 'schedule',
        populate: { path: 'course', select: 'name type color' }
      })
      .populate({
        path: 'schedule',
        populate: { path: 'coach', select: 'realName avatar' }
      })
      .populate('member', 'realName phone avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Booking.countDocuments(query);
    
    res.json({
      success: true,
      data: bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/my-bookings', protect, authorize('member'), async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    
    const query = { member: req.user._id };
    if (status) query.status = status;
    
    const bookings = await Booking.find(query)
      .populate({
        path: 'schedule',
        populate: [
          { path: 'course', select: 'name type color duration location' },
          { path: 'coach', select: 'realName avatar' }
        ]
      })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Booking.countDocuments(query);
    
    res.json({
      success: true,
      data: bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/schedule/:scheduleId', protect, authorize('admin', 'coach'), async (req, res, next) => {
  try {
    const { status } = req.query;
    const query = { schedule: req.params.scheduleId };
    if (status) query.status = status;
    
    const bookings = await Booking.find(query)
      .populate('member', 'realName phone avatar memberProfile')
      .sort({ bookingTime: 1 });
    
    res.json({
      success: true,
      data: bookings
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, authorize('member'), [
  body('scheduleId').notEmpty().withMessage('请选择课程')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    
    const { scheduleId } = req.body;
    
    const schedule = await Schedule.findById(scheduleId).populate('course');
    if (!schedule) {
      return res.status(404).json({ error: '课程不存在' });
    }
    
    if (schedule.status !== 'scheduled') {
      return res.status(400).json({ error: '该课程无法预约' });
    }
    
    const scheduleDateTime = new Date(`${schedule.date.toISOString().split('T')[0]}T${schedule.startTime}`);
    if (scheduleDateTime < new Date()) {
      return res.status(400).json({ error: '该课程已开始，无法预约' });
    }
    
    if (schedule.bookedCount >= schedule.capacity) {
      return res.status(400).json({ error: '该课程已约满' });
    }
    
    const existingBooking = await Booking.findOne({
      member: req.user._id,
      schedule: scheduleId
    });
    
    if (existingBooking) {
      return res.status(400).json({ error: '您已预约该课程' });
    }
    
    const member = await User.findById(req.user._id);
    
    if (schedule.course.isPrivate) {
      if (member.memberProfile.remainingPrivateSessions <= 0) {
        return res.status(400).json({ error: '您的私教课课时不足，请先购买课时包' });
      }
    } else {
      if (member.memberProfile.membershipType === 'none' || 
          (member.memberProfile.membershipExpiryDate && member.memberProfile.membershipExpiryDate < new Date())) {
        return res.status(400).json({ error: '您的会员资格已过期，请先续费' });
      }
    }
    
    const bookingData = {
      member: req.user._id,
      schedule: scheduleId,
      course: schedule.course._id
    };
    
    if (schedule.course.isPrivate) {
      bookingData.usedPrivateSession = true;
      
      const activePackage = member.memberProfile.sessionPackages.find(p => p.isActive && p.usedSessions < p.totalSessions);
      if (activePackage) {
        bookingData.sessionPackageId = activePackage._id;
        activePackage.usedSessions++;
      }
      
      member.memberProfile.usedPrivateSessions++;
      member.memberProfile.remainingPrivateSessions--;
      
      if (member.memberProfile.remainingPrivateSessions > 5) {
        member.memberProfile.sessionReminderSent = false;
      }
      
      await member.save();
    }
    
    const booking = await Booking.create(bookingData);
    
    schedule.bookedCount++;
    await schedule.save();
    
    await booking.populate({
      path: 'schedule',
      populate: [
        { path: 'course', select: 'name type color' },
        { path: 'coach', select: 'realName' }
      ]
    });
    
    await sendNotification(
      req.user._id,
      'booking_success',
      '预约成功',
      `您已成功预约【${schedule.course.name}】${schedule.date.toISOString().split('T')[0]} ${schedule.startTime}的课程`,
      schedule._id,
      booking._id
    );
    
    res.status(201).json({
      success: true,
      data: booking
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id/cancel', protect, authorize('member', 'admin'), async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('schedule course');
    
    if (!booking) {
      return res.status(404).json({ error: '预约不存在' });
    }
    
    if (req.user.role === 'member' && booking.member.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '无权取消他人的预约' });
    }
    
    if (booking.status !== 'booked') {
      return res.status(400).json({ error: '该预约无法取消' });
    }
    
    const scheduleDateTime = new Date(`${booking.schedule.date.toISOString().split('T')[0]}T${booking.schedule.startTime}`);
    const hoursBefore = (scheduleDateTime - new Date()) / (1000 * 60 * 60);
    
    if (hoursBefore < 2) {
      return res.status(400).json({ error: '课程开始前2小时内无法取消预约' });
    }
    
    if (booking.usedPrivateSession) {
      const member = await User.findById(booking.member);
      member.memberProfile.usedPrivateSessions--;
      member.memberProfile.remainingPrivateSessions++;
      
      if (booking.sessionPackageId) {
        const pkg = member.memberProfile.sessionPackages.id(booking.sessionPackageId);
        if (pkg) {
          pkg.usedSessions--;
        }
      }
      
      await member.save();
    }
    
    booking.status = 'cancelled';
    booking.cancelTime = new Date();
    await booking.save();
    
    const schedule = await Schedule.findById(booking.schedule._id);
    schedule.bookedCount = Math.max(0, schedule.bookedCount - 1);
    await schedule.save();
    
    await sendNotification(
      booking.member,
      'booking_cancelled',
      '预约已取消',
      `您已取消【${booking.schedule.course.name}】的课程预约`,
      booking.schedule._id,
      booking._id
    );
    
    res.json({
      success: true,
      data: booking
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id/checkin', protect, authorize('coach', 'admin'), async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id).populate('schedule member');
    
    if (!booking) {
      return res.status(404).json({ error: '预约不存在' });
    }
    
    if (req.user.role === 'coach' && booking.schedule.coach.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '无权为其他教练的课程签到' });
    }
    
    if (booking.status === 'attended') {
      return res.status(400).json({ error: '该会员已签到' });
    }
    
    if (booking.status !== 'booked') {
      return res.status(400).json({ error: '该预约无法签到' });
    }
    
    booking.status = 'attended';
    booking.checkInTime = new Date();
    await booking.save();
    
    const schedule = await Schedule.findById(booking.schedule._id);
    schedule.attendedCount++;
    await schedule.save();
    
    await sendNotification(
      booking.member._id,
      'attendance_verified',
      '签到成功',
      `您已成功签到【${booking.schedule.course.name}】课程`,
      booking.schedule._id,
      booking._id
    );
    
    res.json({
      success: true,
      data: booking,
      message: '签到成功'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
