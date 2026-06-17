const express = require('express');
const { body, validationResult } = require('express-validator');
const Course = require('../models/Course');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { type, difficulty, isActive, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (type) query.type = type;
    if (difficulty) query.difficulty = difficulty;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    
    const courses = await Course.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Course.countDocuments(query);
    
    res.json({
      success: true,
      data: courses,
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
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: '课程不存在' });
    }
    
    res.json({
      success: true,
      data: course
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', protect, authorize('admin'), [
  body('name').notEmpty().withMessage('课程名称不能为空'),
  body('type').notEmpty().withMessage('课程类型不能为空'),
  body('duration').isInt({ min: 15 }).withMessage('课程时长不能少于15分钟'),
  body('capacity').isInt({ min: 1 }).withMessage('课程容量不能少于1人')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    
    const course = await Course.create(req.body);
    
    res.status(201).json({
      success: true,
      data: course
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    let course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: '课程不存在' });
    }
    
    course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: course
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ error: '课程不存在' });
    }
    
    await Course.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: '课程删除成功'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
