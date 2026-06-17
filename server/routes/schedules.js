const express = require('express');
const { body, validationResult } = require('express-validator');
const moment = require('moment');
const Schedule = require('../models/Schedule');
const Course = require('../models/Course');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { date, startDate, endDate, course, coach, status, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (date) {
      const targetDate = new Date(date);
      query.date = {
        $gte: new Date(targetDate.setHours(0, 0, 0, 0)),
        $lte: new Date(targetDate.setHours(23, 59, 59, 999))
      };
    }
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (course) query.course = course;
    if (coach) query.coach = coach;
    if (status) query.status = status;
    
    const schedules = await Schedule.find(query)
      .populate('course', 'name type color duration isPrivate')
      .populate('coach', 'realName avatar coachProfile')
      .sort({ date: 1, startTime: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Schedule.countDocuments(query);
    
    res.json({
      success: true,
      data: schedules,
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

router.get('/weekly', async (req, res, next) => {
  try {
    const { weekStart } = req.query;
    let startOfWeek;
    
    if (weekStart) {
      startOfWeek = new Date(weekStart);
    } else {
      const now = new Date();
      const day = now.getDay();
      const diff = now.getDate() - day + (day === 0 ? -6 : 1);
      startOfWeek = new Date(now.setDate(diff));
    }
    
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const schedules = await Schedule.find({
      date: {
        $gte: startOfWeek,
        $lte: endOfWeek
      },
      status: { $ne: 'cancelled' }
    })
      .populate('course', 'name type color duration isPrivate capacity')
      .populate('coach', 'realName avatar')
      .sort({ date: 1, startTime: 1 });
    
    const weeklyData = {};
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      weeklyData[dateStr] = [];
    }
    
    schedules.forEach(schedule => {
      const dateStr = schedule.date.toISOString().split('T')[0];
      if (weeklyData[dateStr]) {
        weeklyData[dateStr].push(schedule);
      }
    });
    
    res.json({
      success: true,
      data: weeklyData,
      weekStart: startOfWeek.toISOString().split('T')[0],
      weekEnd: endOfWeek.toISOString().split('T')[0]
    });
  } catch (err) {
    next(err);
  }
});

router.get('/coach/my-schedule', protect, authorize('coach'), async (req, res, next) => {
  try {
    const { date, startDate, endDate, status } = req.query;
    
    const query = { coach: req.user._id };
    if (date) {
      const targetDate = new Date(date);
      query.date = {
        $gte: new Date(targetDate.setHours(0, 0, 0, 0)),
        $lte: new Date(targetDate.setHours(23, 59, 59, 999))
      };
    }
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (status) query.status = status;
    
    const schedules = await Schedule.find(query)
      .populate('course', 'name type color duration')
      .populate('coach', 'realName avatar')
      .sort({ date: 1, startTime: 1 });
    
    res.json({
      success: true,
      data: schedules
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const schedule = await Schedule.findById(req.params.id)
      .populate('course')
      .populate('coach', 'realName avatar coachProfile');
    
    if (!schedule) {
      return res.status(404).json({ error: '排课不存在' });
    }
    
    res.json({
      success: true,
      data: schedule
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, authorize('admin'), [
  body('course').notEmpty().withMessage('请选择课程'),
  body('coach').notEmpty().withMessage('请选择教练'),
  body('date').notEmpty().withMessage('请选择日期'),
  body('startTime').notEmpty().withMessage('请选择开始时间'),
  body('endTime').notEmpty().withMessage('请选择结束时间'),
  body('capacity').isInt({ min: 1 }).withMessage('课程容量不能少于1人')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    
    const { course, coach, date, startTime, endTime, capacity } = req.body;
    
    const courseDoc = await Course.findById(course);
    if (!courseDoc) {
      return res.status(404).json({ error: '课程不存在' });
    }
    
    const coachDoc = await User.findOne({ _id: coach, role: 'coach' });
    if (!coachDoc) {
      return res.status(404).json({ error: '教练不存在' });
    }
    
    const scheduleDate = new Date(date);
    scheduleDate.setHours(0, 0, 0, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    
    if (scheduleDate < now) {
      return res.status(400).json({ error: '不能排过去的课程' });
    }
    
    const existingSchedule = await Schedule.findOne({
      coach,
      date: scheduleDate,
      startTime,
      _id: { $ne: req.params.id }
    });
    
    if (existingSchedule) {
      return res.status(400).json({ error: '该教练在此时段已有课程安排' });
    }
    
    const schedule = await Schedule.create({
      course,
      coach,
      date: scheduleDate,
      startTime,
      endTime,
      capacity: capacity || courseDoc.capacity
    });
    
    await schedule.populate('course coach');
    
    res.status(201).json({
      success: true,
      data: schedule
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    let schedule = await Schedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ error: '排课不存在' });
    }
    
    if (schedule.bookedCount > 0 && req.body.status === 'cancelled') {
      return res.status(400).json({ error: '已有会员预约，无法取消该课程' });
    }
    
    schedule = await Schedule.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('course coach');
    
    res.json({
      success: true,
      data: schedule
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const schedule = await Schedule.findById(req.params.id);
    if (!schedule) {
      return res.status(404).json({ error: '排课不存在' });
    }
    
    if (schedule.bookedCount > 0) {
      return res.status(400).json({ error: '已有会员预约，无法删除该课程' });
    }
    
    await Schedule.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: '排课删除成功'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
