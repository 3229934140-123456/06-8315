const express = require('express');
const Schedule = require('../models/Schedule');
const Booking = require('../models/Booking');
const Course = require('../models/Course');
const User = require('../models/User');
const Review = require('../models/Review');
const MembershipOrder = require('../models/MembershipOrder');
const { protect, authorize } = require('../middleware/auth');
const moment = require('moment');

const router = express.Router();

router.get('/overview', protect, authorize('admin'), async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const monthAgo = new Date(today);
    monthAgo.setMonth(monthAgo.getMonth() - 1);
    
    const [
      totalMembers,
      activeMembers,
      newMembersToday,
      newMembersWeek,
      newMembersMonth,
      totalCoaches,
      activeCoaches,
      totalCourses,
      activeCourses,
      todaySchedules,
      todayBookings,
      todayAttendance,
      weekSchedules,
      weekBookings,
      weekAttendance,
      totalRevenue,
      monthRevenue,
      pendingReviews
    ] = await Promise.all([
      User.countDocuments({ role: 'member' }),
      User.countDocuments({ role: 'member', status: 'active' }),
      User.countDocuments({ role: 'member', createdAt: { $gte: today, $lt: tomorrow } }),
      User.countDocuments({ role: 'member', createdAt: { $gte: weekAgo, $lt: tomorrow } }),
      User.countDocuments({ role: 'member', createdAt: { $gte: monthAgo, $lt: tomorrow } }),
      User.countDocuments({ role: 'coach' }),
      User.countDocuments({ role: 'coach', status: 'active' }),
      Course.countDocuments(),
      Course.countDocuments({ isActive: true }),
      Schedule.countDocuments({ date: { $gte: today, $lt: tomorrow } }),
      Booking.countDocuments({ createdAt: { $gte: today, $lt: tomorrow } }),
      Booking.countDocuments({ checkInTime: { $gte: today, $lt: tomorrow } }),
      Schedule.countDocuments({ date: { $gte: weekAgo, $lt: tomorrow } }),
      Booking.countDocuments({ createdAt: { $gte: weekAgo, $lt: tomorrow } }),
      Booking.countDocuments({ checkInTime: { $gte: weekAgo, $lt: tomorrow } }),
      MembershipOrder.aggregate([
        { $match: { status: 'paid' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      MembershipOrder.aggregate([
        { $match: { status: 'paid', paidAt: { $gte: monthAgo, $lt: tomorrow } } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),
      Review.countDocuments({ isBadReview: true, isVerified: false })
    ]);
    
    const membershipStats = await User.aggregate([
      { $match: { role: 'member' } },
      { $group: { _id: '$memberProfile.membershipType', count: { $sum: 1 } } }
    ]);
    
    const expiringMembers = await User.countDocuments({
      role: 'member',
      'memberProfile.membershipExpiryDate': {
        $gte: today,
        $lte: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000)
      }
    });
    
    const lowSessionMembers = await User.countDocuments({
      role: 'member',
      'memberProfile.remainingPrivateSessions': { $gt: 0, $lte: 5 }
    });
    
    res.json({
      success: true,
      data: {
        members: {
          total: totalMembers,
          active: activeMembers,
          newToday: newMembersToday,
          newWeek: newMembersWeek,
          newMonth: newMembersMonth,
          expiring: expiringMembers,
          lowSessions: lowSessionMembers,
          byType: membershipStats
        },
        coaches: {
          total: totalCoaches,
          active: activeCoaches
        },
        courses: {
          total: totalCourses,
          active: activeCourses
        },
        schedules: {
          today: todaySchedules,
          week: weekSchedules
        },
        bookings: {
          today: todayBookings,
          week: weekBookings
        },
        attendance: {
          today: todayAttendance,
          week: weekAttendance,
          todayRate: todaySchedules > 0 ? Math.round((todayAttendance / Math.max(1, todayBookings)) * 100) : 0,
          weekRate: weekSchedules > 0 ? Math.round((weekAttendance / Math.max(1, weekBookings)) * 100) : 0
        },
        revenue: {
          total: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
          month: monthRevenue.length > 0 ? monthRevenue[0].total : 0
        },
        reviews: {
          pendingBad: pendingReviews
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/course-attendance', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { startDate, endDate, courseType } = req.query;
    
    const match = { status: 'completed' };
    if (startDate && endDate) {
      match.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }
    
    const schedules = await Schedule.find(match)
      .populate('course', 'name type isPrivate')
      .sort({ date: -1 });
    
    const courseStats = {};
    
    schedules.forEach(schedule => {
      const courseId = schedule.course._id.toString();
      if (!courseStats[courseId]) {
        courseStats[courseId] = {
          courseId,
          courseName: schedule.course.name,
          courseType: schedule.course.type,
          isPrivate: schedule.course.isPrivate,
          totalSessions: 0,
          totalBooked: 0,
          totalAttended: 0,
          totalCapacity: 0,
          attendanceRates: []
        };
      }
      
      courseStats[courseId].totalSessions++;
      courseStats[courseId].totalBooked += schedule.bookedCount;
      courseStats[courseId].totalAttended += schedule.attendedCount;
      courseStats[courseId].totalCapacity += schedule.capacity;
      
      const attendanceRate = schedule.bookedCount > 0 
        ? Math.round((schedule.attendedCount / schedule.bookedCount) * 100) 
        : 0;
      courseStats[courseId].attendanceRates.push(attendanceRate);
    });
    
    const result = Object.values(courseStats).map(stat => {
      const avgAttendanceRate = stat.attendanceRates.length > 0
        ? Math.round(stat.attendanceRates.reduce((a, b) => a + b, 0) / stat.attendanceRates.length)
        : 0;
      const avgBookingRate = stat.totalCapacity > 0
        ? Math.round((stat.totalBooked / stat.totalCapacity) * 100)
        : 0;
      
      return {
        ...stat,
        avgAttendanceRate,
        avgBookingRate
      };
    });
    
    result.sort((a, b) => b.avgAttendanceRate - a.avgAttendanceRate);
    
    await Promise.all(result.map(async stat => {
      await Course.findByIdAndUpdate(stat.courseId, {
        avgAttendanceRate: stat.avgAttendanceRate,
        totalSessions: stat.totalSessions
      });
    }));
    
    res.json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
});

router.get('/coach-performance', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    const coaches = await User.find({ role: 'coach', status: 'active' });
    
    const result = [];
    
    for (const coach of coaches) {
      const match = { coach: coach._id, status: 'completed' };
      if (startDate && endDate) {
        match.date = {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        };
      }
      
      const schedules = await Schedule.find(match);
      const bookings = await Booking.find({ 
        coach: coach._id,
        status: 'attended',
        checkInTime: startDate && endDate ? {
          $gte: new Date(startDate),
          $lte: new Date(endDate)
        } : {}
      });
      
      const reviews = await Review.find({ coach: coach._id, isVerified: true });
      const avgRating = reviews.length > 0
        ? Math.round(reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length * 10) / 10
        : 5.0;
      
      const totalSessions = schedules.length;
      const totalBooked = schedules.reduce((sum, s) => sum + s.bookedCount, 0);
      const totalAttended = schedules.reduce((sum, s) => sum + s.attendedCount, 0);
      const avgAttendanceRate = totalBooked > 0
        ? Math.round((totalAttended / totalBooked) * 100)
        : 0;
      
      result.push({
        coachId: coach._id,
        coachName: coach.realName,
        avatar: coach.avatar,
        specialties: coach.coachProfile.specialties,
        priority: coach.coachProfile.priority,
        rating: avgRating,
        reviewCount: reviews.length,
        badReviewCount: coach.coachProfile.badReviewCount,
        totalSessions,
        totalBooked,
        totalAttended,
        avgAttendanceRate
      });
    }
    
    result.sort((a, b) => b.avgAttendanceRate - a.avgAttendanceRate);
    
    res.json({
      success: true,
      data: result
    });
  } catch (err) {
    next(err);
  }
});

router.get('/revenue-trend', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { type = 'month' } = req.query;
    
    let groupFormat;
    let dateFormat;
    if (type === 'day') {
      groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$paidAt' } };
      dateFormat = 'YYYY-MM-DD';
    } else if (type === 'week') {
      groupFormat = { $dateToString: { format: '%Y-%U', date: '$paidAt' } };
      dateFormat = 'YYYY-ww';
    } else {
      groupFormat = { $dateToString: { format: '%Y-%m', date: '$paidAt' } };
      dateFormat = 'YYYY-MM';
    }
    
    const revenueData = await MembershipOrder.aggregate([
      { $match: { status: 'paid', paidAt: { $exists: true } } },
      {
        $group: {
          _id: groupFormat,
          totalAmount: { $sum: '$amount' },
          membershipAmount: {
            $sum: { $cond: [{ $eq: ['$type', 'membership'] }, '$amount', 0] }
          },
          sessionAmount: {
            $sum: { $cond: [{ $eq: ['$type', 'session_package'] }, '$amount', 0] }
          },
          orderCount: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      success: true,
      data: revenueData
    });
  } catch (err) {
    next(err);
  }
});

router.get('/booking-trend', protect, authorize('admin'), async (req, res, next) => {
  try {
    const { type = 'day', days = 30 } = req.query;
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    let groupFormat;
    if (type === 'day') {
      groupFormat = { $dateToString: { format: '%Y-%m-%d', date: '$bookingTime' } };
    } else {
      groupFormat = { $dateToString: { format: '%Y-%m', date: '$bookingTime' } };
    }
    
    const bookingData = await Booking.aggregate([
      { $match: { bookingTime: { $gte: startDate } } },
      {
        $group: {
          _id: groupFormat,
          totalBookings: { $sum: 1 },
          cancelled: {
            $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] }
          },
          attended: {
            $sum: { $cond: [{ $eq: ['$status', 'attended'] }, 1, 0] }
          },
          absent: {
            $sum: { $cond: [{ $eq: ['$status', 'absent'] }, 1, 0] }
          }
        }
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      success: true,
      data: bookingData
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
