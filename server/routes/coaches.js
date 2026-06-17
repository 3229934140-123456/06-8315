const express = require('express');
const User = require('../models/User');
const Schedule = require('../models/Schedule');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { specialty, status, page = 1, limit = 20 } = req.query;
    
    const query = { role: 'coach' };
    if (specialty) query['coachProfile.specialties'] = { $in: [specialty] };
    if (status) query.status = status;
    query.status = query.status || 'active';
    
    const coaches = await User.find(query)
      .sort({ 'coachProfile.priority': -1, 'coachProfile.rating': -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await User.countDocuments(query);
    
    res.json({
      success: true,
      data: coaches,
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

router.get('/:id', async (req, res, next) => {
  try {
    const coach = await User.findOne({ _id: req.params.id, role: 'coach' });
    if (!coach) {
      return res.status(404).json({ error: '教练不存在' });
    }
    
    res.json({
      success: true,
      data: coach
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/schedules', async (req, res, next) => {
  try {
    const { startDate, endDate, status } = req.query;
    
    const query = { coach: req.params.id };
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    if (status) query.status = status;
    query.status = query.status || { $ne: 'cancelled' };
    
    const schedules = await Schedule.find(query)
      .populate('course', 'name type color duration capacity')
      .sort({ date: 1, startTime: 1 });
    
    res.json({
      success: true,
      data: schedules
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { username, phone, password, realName, specialties, introduction, certification, avatar } = req.body;
    
    const existingUser = await User.findOne({ $or: [{ username }, { phone }] });
    if (existingUser) {
      return res.status(400).json({ error: '用户名或手机号已存在' });
    }
    
    const coach = await User.create({
      username,
      phone,
      password,
      role: 'coach',
      realName,
      avatar,
      coachProfile: {
        specialties: specialties || [],
        introduction,
        certification,
        rating: 5.0,
        reviewCount: 0,
        priority: 10
      }
    });
    
    res.status(201).json({
      success: true,
      data: coach
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { realName, specialties, introduction, certification, avatar, status } = req.body;
    
    let coach = await User.findOne({ _id: req.params.id, role: 'coach' });
    if (!coach) {
      return res.status(404).json({ error: '教练不存在' });
    }
    
    const updateData = { realName, avatar, status };
    if (specialties) updateData['coachProfile.specialties'] = specialties;
    if (introduction !== undefined) updateData['coachProfile.introduction'] = introduction;
    if (certification !== undefined) updateData['coachProfile.certification'] = certification;
    
    coach = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: coach
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id/adjust-priority', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { priority } = req.body;
    
    if (priority === undefined || priority < 0 || priority > 10) {
      return res.status(400).json({ error: '优先级必须在0-10之间' });
    }
    
    const coach = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'coach' },
      { 'coachProfile.priority': priority },
      { new: true }
    );
    
    if (!coach) {
      return res.status(404).json({ error: '教练不存在' });
    }
    
    res.json({
      success: true,
      data: coach,
      message: '教练优先级调整成功'
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const coach = await User.findOne({ _id: req.params.id, role: 'coach' });
    if (!coach) {
      return res.status(404).json({ error: '教练不存在' });
    }
    
    const activeSchedules = await Schedule.countDocuments({
      coach: req.params.id,
      date: { $gte: new Date() },
      status: 'scheduled'
    });
    
    if (activeSchedules > 0) {
      return res.status(400).json({ error: '该教练还有未完成的课程，无法删除' });
    }
    
    coach.status = 'inactive';
    await coach.save();
    
    res.json({
      success: true,
      message: '教练已禁用'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
