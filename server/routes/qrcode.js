const express = require('express');
const QRCode = require('qrcode');
const Schedule = require('../models/Schedule');
const Booking = require('../models/Booking');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/schedule/:scheduleId', protect, authorize('coach', 'admin'), async (req, res, next) => {
  try {
    const schedule = await Schedule.findById(req.params.scheduleId)
      .populate('course coach');
    
    if (!schedule) {
      return res.status(404).json({ error: '排课不存在' });
    }
    
    if (req.user.role === 'coach' && schedule.coach._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '无权生成其他教练课程的二维码' });
    }
    
    const qrData = JSON.stringify({
      type: 'ATTENDANCE',
      scheduleId: schedule._id,
      courseId: schedule.course._id,
      coachId: schedule.coach._id,
      date: schedule.date,
      startTime: schedule.startTime,
      timestamp: Date.now()
    });
    
    const qrCodeUrl = await QRCode.toDataURL(qrData, {
      width: 300,
      margin: 2,
      color: {
        dark: '#333333',
        light: '#ffffff'
      }
    });
    
    schedule.qrCode = qrCodeUrl;
    await schedule.save();
    
    res.json({
      success: true,
      data: {
        qrCode: qrCodeUrl,
        schedule: {
          id: schedule._id,
          courseName: schedule.course.name,
          coachName: schedule.coach.realName,
          date: schedule.date,
          startTime: schedule.startTime,
          endTime: schedule.endTime,
          bookedCount: schedule.bookedCount
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/scan', protect, authorize('coach', 'admin'), async (req, res, next) => {
  try {
    const { qrData, memberPhone, memberId } = req.body;
    
    if (!qrData) {
      return res.status(400).json({ error: '二维码数据不能为空' });
    }
    
    let decodedData;
    try {
      decodedData = JSON.parse(qrData);
    } catch (e) {
      return res.status(400).json({ error: '无效的二维码数据' });
    }
    
    if (decodedData.type !== 'ATTENDANCE') {
      return res.status(400).json({ error: '无效的签到二维码' });
    }
    
    const schedule = await Schedule.findById(decodedData.scheduleId);
    if (!schedule) {
      return res.status(404).json({ error: '课程不存在' });
    }
    
    if (req.user.role === 'coach' && schedule.coach.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '无权为其他教练的课程签到' });
    }
    
    if (schedule.status !== 'scheduled' && schedule.status !== 'in_progress') {
      return res.status(400).json({ error: '该课程无法签到' });
    }
    
    let member;
    if (memberId) {
      member = await User.findById(memberId);
    } else if (memberPhone) {
      member = await User.findOne({ phone: memberPhone, role: 'member' });
    }
    
    if (!member) {
      return res.status(404).json({ error: '会员不存在' });
    }
    
    const booking = await Booking.findOne({
      member: member._id,
      schedule: schedule._id
    });
    
    if (!booking) {
      return res.status(400).json({ error: '该会员未预约此课程' });
    }
    
    if (booking.status === 'attended') {
      return res.status(400).json({ error: '该会员已签到' });
    }
    
    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: '该会员已取消预约' });
    }
    
    booking.status = 'attended';
    booking.checkInTime = new Date();
    await booking.save();
    
    schedule.attendedCount++;
    if (schedule.status === 'scheduled') {
      schedule.status = 'in_progress';
    }
    await schedule.save();
    
    const Notification = require('../models/Notification');
    await Notification.create({
      user: member._id,
      type: 'attendance_verified',
      title: '签到成功',
      content: `您已成功签到【${schedule.course.name}】课程`,
      schedule: schedule._id,
      booking: booking._id
    });
    
    res.json({
      success: true,
      data: {
        member: {
          id: member._id,
          realName: member.realName,
          phone: member.phone,
          avatar: member.avatar
        },
        booking: {
          id: booking._id,
          status: booking.status,
          checkInTime: booking.checkInTime
        }
      },
      message: '签到成功'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
