const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/login', [
  body('phone').notEmpty().withMessage('手机号不能为空'),
  body('password').notEmpty().withMessage('密码不能为空')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    
    const { phone, password } = req.body;
    
    const user = await User.findOne({ phone }).select('+password');
    if (!user) {
      return res.status(401).json({ error: '手机号或密码错误' });
    }
    
    if (user.status !== 'active') {
      return res.status(401).json({ error: '账号已被禁用，请联系管理员' });
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: '手机号或密码错误' });
    }
    
    const token = user.getSignedJwtToken();
    
    res.json({
      success: true,
      token,
      user: {
        _id: user._id,
        username: user.username,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        realName: user.realName
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/register', [
  body('username').notEmpty().withMessage('用户名不能为空'),
  body('phone').notEmpty().withMessage('手机号不能为空'),
  body('password').isLength({ min: 6 }).withMessage('密码长度不能少于6位'),
  body('role').isIn(['member', 'coach']).withMessage('角色类型不正确')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    
    const { username, phone, password, role, realName } = req.body;
    
    const existingUser = await User.findOne({ $or: [{ username }, { phone }] });
    if (existingUser) {
      return res.status(400).json({ error: '用户名或手机号已存在' });
    }
    
    const userData = {
      username,
      phone,
      password,
      role,
      realName: realName || username
    };
    
    if (role === 'member') {
      userData.memberProfile = {
        membershipType: 'none',
        remainingDays: 0,
        remainingPrivateSessions: 0
      };
    } else if (role === 'coach') {
      userData.coachProfile = {
        specialties: [],
        rating: 5.0,
        reviewCount: 0,
        priority: 10
      };
    }
    
    const user = await User.create(userData);
    
    const token = user.getSignedJwtToken();
    
    res.status(201).json({
      success: true,
      token,
      user: {
        _id: user._id,
        username: user.username,
        phone: user.phone,
        role: user.role,
        avatar: user.avatar,
        realName: user.realName
      }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
});

router.put('/change-password', protect, [
  body('oldPassword').notEmpty().withMessage('旧密码不能为空'),
  body('newPassword').isLength({ min: 6 }).withMessage('新密码长度不能少于6位')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    
    const { oldPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user._id).select('+password');
    
    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({ error: '旧密码不正确' });
    }
    
    user.password = newPassword;
    await user.save();
    
    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (err) {
    next(err);
  }
});

router.put('/profile', protect, async (req, res, next) => {
  try {
    const { avatar, realName, gender, birthday, address } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar, realName, gender, birthday, address },
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: user
    });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', protect, (req, res) => {
  res.json({
    success: true,
    message: '退出登录成功'
  });
});

module.exports = router;
