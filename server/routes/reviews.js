const express = require('express');
const { body, validationResult } = require('express-validator');
const Review = require('../models/Review');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, async (req, res, next) => {
  try {
    const { coach, course, rating, isBadReview, isVerified, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (coach) query.coach = coach;
    if (course) query.course = course;
    if (rating) query.rating = parseInt(rating);
    if (isBadReview !== undefined) query.isBadReview = isBadReview === 'true';
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    
    if (req.user.role === 'member') {
      query.member = req.user._id;
    }
    
    const reviews = await Review.find(query)
      .populate('member', 'realName avatar')
      .populate('coach', 'realName avatar')
      .populate('course', 'name type')
      .populate({
        path: 'schedule',
        select: 'date startTime endTime'
      })
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Review.countDocuments(query);
    
    res.json({
      success: true,
      data: reviews,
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

router.get('/coach/:coachId', async (req, res, next) => {
  try {
    const { page = 1, limit = 10, rating } = req.query;
    
    const query = { coach: req.params.coachId, isVerified: true };
    if (rating) query.rating = parseInt(rating);
    
    const reviews = await Review.find(query)
      .populate('member', 'realName avatar')
      .populate('course', 'name type')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await Review.countDocuments(query);
    const avgRating = await Review.aggregate([
      { $match: { coach: query.coach, isVerified: true } },
      { $group: { _id: null, avg: { $avg: '$rating' } } }
    ]);
    
    res.json({
      success: true,
      data: reviews,
      avgRating: avgRating.length > 0 ? avgRating[0].avg : 5.0,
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

router.post('/', protect, authorize('member'), [
  body('bookingId').notEmpty().withMessage('请选择要评价的课程'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('评分必须在1-5之间'),
  body('content').notEmpty().withMessage('请填写评价内容')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    
    const { bookingId, rating, coachRating, courseRating, content, tags } = req.body;
    
    const booking = await Booking.findById(bookingId).populate('schedule course');
    if (!booking) {
      return res.status(404).json({ error: '预约记录不存在' });
    }
    
    if (booking.member.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '无权评价他人的课程' });
    }
    
    if (booking.status !== 'attended') {
      return res.status(400).json({ error: '只能评价已完成的课程' });
    }
    
    const existingReview = await Review.findOne({
      member: req.user._id,
      schedule: booking.schedule._id
    });
    
    if (existingReview) {
      return res.status(400).json({ error: '您已评价过该课程' });
    }
    
    const review = await Review.create({
      member: req.user._id,
      coach: booking.schedule.coach,
      schedule: booking.schedule._id,
      course: booking.course._id,
      rating,
      coachRating: coachRating || rating,
      courseRating: courseRating || rating,
      content,
      tags: tags || [],
      isBadReview: rating <= 2
    });
    
    const coach = await User.findById(booking.schedule.coach);
    if (coach) {
      const allReviews = await Review.find({ coach: coach._id, isVerified: true });
      const totalRating = allReviews.reduce((sum, r) => sum + r.rating, 0);
      coach.coachProfile.rating = allReviews.length > 0 
        ? Math.round((totalRating / allReviews.length) * 10) / 10 
        : 5.0;
      coach.coachProfile.reviewCount = allReviews.length;
      
      if (rating <= 2) {
        coach.coachProfile.badReviewCount++;
      }
      
      await coach.save();
    }
    
    if (rating <= 2) {
      await Notification.create({
        user: coach._id,
        type: 'system',
        title: '收到新的差评',
        content: `您收到了一条差评（${rating}星），请及时关注并改进服务质量。`
      });
      
      const admins = await User.find({ role: 'admin' });
      for (const admin of admins) {
        await Notification.create({
          user: admin._id,
          type: 'system',
          title: '差评待审核',
          content: `有新的差评需要审核，评价ID：${review._id}`
        });
      }
    }
    
    await review.populate('member coach course schedule');
    
    res.status(201).json({
      success: true,
      data: review,
      message: '评价提交成功'
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id/verify', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { isVerified, verificationNotes, affectsCoachPriority } = req.body;
    
    let review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ error: '评价不存在' });
    }
    
    review.isVerified = isVerified !== undefined ? isVerified : true;
    review.verifiedBy = req.user._id;
    review.verifiedAt = new Date();
    review.verificationNotes = verificationNotes || '';
    review.affectsCoachPriority = affectsCoachPriority !== undefined ? affectsCoachPriority : false;
    
    await review.save();
    
    if (review.isVerified && review.affectsCoachPriority && review.isBadReview) {
      const coach = await User.findById(review.coach);
      if (coach) {
        coach.coachProfile.priority = Math.max(0, coach.coachProfile.priority - 1);
        await coach.save();
        
        await Notification.create({
          user: coach._id,
          type: 'system',
          title: '差评已生效',
          content: `您的差评已被核实，排课优先级已调整为${coach.coachProfile.priority}。`
        });
      }
    }
    
    await review.populate('member coach course schedule');
    
    res.json({
      success: true,
      data: review,
      message: '评价审核完成'
    });
  } catch (err) {
    next(err);
  }
});

router.put('/:id/reply', protect, authorize('admin', 'coach'), async (req, res, next) => {
  try {
    const { reply } = req.body;
    
    let review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ error: '评价不存在' });
    }
    
    if (req.user.role === 'coach' && review.coach.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '无权回复他人的评价' });
    }
    
    review.reply = reply;
    review.replyAt = new Date();
    await review.save();
    
    await Notification.create({
      user: review.member,
      type: 'system',
      title: '评价已回复',
      content: `您的评价已收到回复，请查看。`
    });
    
    res.json({
      success: true,
      data: review,
      message: '回复成功'
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ error: '评价不存在' });
    }
    
    await Review.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: '评价删除成功'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
