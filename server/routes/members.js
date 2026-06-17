const express = require('express');
const User = require('../models/User');
const MembershipOrder = require('../models/MembershipOrder');
const Notification = require('../models/Notification');
const { protect, authorize } = require('../middleware/auth');
const moment = require('moment');

const router = express.Router();

router.get('/', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { keyword, membershipType, status, page = 1, limit = 10 } = req.query;
    
    const query = { role: 'member' };
    if (keyword) {
      query.$or = [
        { username: { $regex: keyword, $options: 'i' } },
        { realName: { $regex: keyword, $options: 'i' } },
        { phone: { $regex: keyword, $options: 'i' } }
      ];
    }
    if (membershipType) query['memberProfile.membershipType'] = membershipType;
    if (status) query.status = status;
    
    const members = await User.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await User.countDocuments(query);
    
    res.json({
      success: true,
      data: members,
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

router.get('/profile', protect, authorize('member'), async (req, res, next) => {
  try {
    const member = await User.findById(req.user._id);
    res.json({
      success: true,
      data: member
    });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', protect, async (req, res, next) => {
  try {
    if (req.user.role === 'member' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ error: '无权查看他人信息' });
    }
    
    const member = await User.findById(req.params.id);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ error: '会员不存在' });
    }
    
    res.json({
      success: true,
      data: member
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/membership', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { type, packageName, amount, duration, durationUnit, sessions, paymentMethod } = req.body;
    
    const member = await User.findById(req.params.id);
    if (!member || member.role !== 'member') {
      return res.status(404).json({ error: '会员不存在' });
    }
    
    const orderNo = 'MB' + Date.now() + Math.random().toString(36).substr(2, 4).toUpperCase();
    
    const order = await MembershipOrder.create({
      member: member._id,
      orderNo,
      type,
      packageName,
      amount,
      duration,
      durationUnit,
      sessions,
      status: 'paid',
      paidAt: new Date(),
      paymentMethod,
      isApplied: true,
      appliedAt: new Date()
    });
    
    if (type === 'membership') {
      let days = 0;
      if (durationUnit === 'day') days = duration;
      else if (durationUnit === 'month') days = duration * 30;
      
      const now = new Date();
      const existingExpiry = member.memberProfile.membershipExpiryDate;
      const startDate = existingExpiry && existingExpiry > now ? existingExpiry : now;
      
      member.memberProfile.membershipType = durationUnit === 'month' 
        ? (duration === 1 ? 'monthly' : duration === 3 ? 'quarterly' : 'yearly')
        : member.memberProfile.membershipType;
      member.memberProfile.membershipStartDate = startDate;
      member.memberProfile.membershipExpiryDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
      member.memberProfile.remainingDays = days;
      member.memberProfile.renewalReminderSent = false;
    } else if (type === 'session_package') {
      const newPackage = {
        name: packageName,
        totalSessions: sessions,
        usedSessions: 0,
        purchaseDate: new Date(),
        expiryDate: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000),
        isActive: true
      };
      
      member.memberProfile.sessionPackages.push(newPackage);
      member.memberProfile.totalPrivateSessions += sessions;
      member.memberProfile.remainingPrivateSessions += sessions;
      member.memberProfile.sessionReminderSent = false;
    }
    
    await member.save();
    
    await Notification.create({
      user: member._id,
      type: 'system',
      title: '购买成功',
      content: `您已成功购买${packageName}，感谢您的支持！`
    });
    
    res.status(201).json({
      success: true,
      data: order,
      message: '会员资格/课时包添加成功'
    });
  } catch (err) {
    next(err);
  }
});

router.post('/renew', protect, authorize('member'), async (req, res, next) => {
  try {
    const { type, packageId, paymentMethod } = req.body;
    
    const member = await User.findById(req.user._id);
    
    const packages = {
      membership: [
        { name: '月卡', duration: 1, durationUnit: 'month', amount: 299 },
        { name: '季卡', duration: 3, durationUnit: 'month', amount: 799 },
        { name: '年卡', duration: 12, durationUnit: 'month', amount: 2999 }
      ],
      session: [
        { name: '10节私教课', sessions: 10, amount: 2000 },
        { name: '30节私教课', sessions: 30, amount: 5400 },
        { name: '50节私教课', sessions: 50, amount: 8500 }
      ]
    };
    
    const selectedPackage = type === 'membership' 
      ? packages.membership.find(p => p.name === packageId)
      : packages.session.find(p => p.name === packageId);
    
    if (!selectedPackage) {
      return res.status(400).json({ error: '请选择有效的套餐' });
    }
    
    const orderNo = 'MB' + Date.now() + Math.random().toString(36).substr(2, 4).toUpperCase();
    
    const order = await MembershipOrder.create({
      member: member._id,
      orderNo,
      type: type === 'membership' ? 'membership' : 'session_package',
      packageName: selectedPackage.name,
      amount: selectedPackage.amount,
      duration: selectedPackage.duration || 0,
      durationUnit: selectedPackage.durationUnit || 'session',
      sessions: selectedPackage.sessions || 0,
      status: 'pending',
      paymentMethod: paymentMethod || 'wechat'
    });
    
    res.status(201).json({
      success: true,
      data: {
        order,
        payParams: {
          orderId: order._id,
          amount: selectedPackage.amount,
          orderNo: order.orderNo
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

router.put('/order/:orderId/confirm-payment', protect, async (req, res, next) => {
  try {
    const { paymentNo } = req.body;
    
    const order = await MembershipOrder.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ error: '订单不存在' });
    }
    
    if (req.user.role === 'member' && order.member.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '无权操作此订单' });
    }
    
    if (order.status !== 'pending') {
      return res.status(400).json({ error: '订单状态不正确' });
    }
    
    order.status = 'paid';
    order.paidAt = new Date();
    order.paymentNo = paymentNo;
    order.isApplied = true;
    order.appliedAt = new Date();
    await order.save();
    
    const member = await User.findById(order.member);
    
    if (order.type === 'membership') {
      let days = 0;
      if (order.durationUnit === 'day') days = order.duration;
      else if (order.durationUnit === 'month') days = order.duration * 30;
      
      const now = new Date();
      const existingExpiry = member.memberProfile.membershipExpiryDate;
      const startDate = existingExpiry && existingExpiry > now ? existingExpiry : now;
      
      member.memberProfile.membershipType = order.durationUnit === 'month'
        ? (order.duration === 1 ? 'monthly' : order.duration === 3 ? 'quarterly' : 'yearly')
        : member.memberProfile.membershipType;
      member.memberProfile.membershipStartDate = startDate;
      member.memberProfile.membershipExpiryDate = new Date(startDate.getTime() + days * 24 * 60 * 60 * 1000);
      member.memberProfile.remainingDays = days;
      member.memberProfile.renewalReminderSent = false;
    } else if (order.type === 'session_package') {
      const newPackage = {
        name: order.packageName,
        totalSessions: order.sessions,
        usedSessions: 0,
        purchaseDate: new Date(),
        expiryDate: new Date(new Date().getTime() + 365 * 24 * 60 * 60 * 1000),
        isActive: true
      };
      
      member.memberProfile.sessionPackages.push(newPackage);
      member.memberProfile.totalPrivateSessions += order.sessions;
      member.memberProfile.remainingPrivateSessions += order.sessions;
      member.memberProfile.sessionReminderSent = false;
    }
    
    await member.save();
    
    await Notification.create({
      user: member._id,
      type: 'system',
      title: '续费成功',
      content: `您已成功续费${order.packageName}，感谢您的支持！`
    });
    
    res.json({
      success: true,
      data: order,
      message: '支付成功，权益已生效'
    });
  } catch (err) {
    next(err);
  }
});

router.get('/orders/my-orders', protect, authorize('member'), async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const query = { member: req.user._id };
    if (status) query.status = status;
    
    const orders = await MembershipOrder.find(query)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const total = await MembershipOrder.countDocuments(query);
    
    res.json({
      success: true,
      data: orders,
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

router.get('/notifications', protect, async (req, res, next) => {
  try {
    const { isRead, page = 1, limit = 20 } = req.query;
    
    const query = { user: req.user._id };
    if (isRead !== undefined) query.isRead = isRead === 'true';
    
    const notifications = await Notification.find(query)
      .populate('schedule booking')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
    
    res.json({
      success: true,
      data: notifications,
      unreadCount,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: await Notification.countDocuments(query),
        pages: Math.ceil(await Notification.countDocuments(query) / limit)
      }
    });
  } catch (err) {
    next(err);
  }
});

router.put('/notifications/:id/read', protect, async (req, res, next) => {
  try {
    const notification = await Notification.findById(req.params.id);
    
    if (!notification || notification.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ error: '通知不存在' });
    }
    
    notification.isRead = true;
    notification.readAt = new Date();
    await notification.save();
    
    res.json({
      success: true,
      message: '标记已读成功'
    });
  } catch (err) {
    next(err);
  }
});

router.put('/notifications/read-all', protect, async (req, res, next) => {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { $set: { isRead: true, readAt: new Date() } }
    );
    
    res.json({
      success: true,
      message: '全部标记已读成功'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
