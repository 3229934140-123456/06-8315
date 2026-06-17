const schedule = require('node-schedule');
const moment = require('moment');
const Schedule = require('../models/Schedule');
const Booking = require('../models/Booking');
const User = require('../models/User');
const Notification = require('../models/Notification');

const sendNotification = async (userId, type, title, content, scheduleId = null, bookingId = null) => {
  try {
    await Notification.create({
      user: userId,
      type,
      title,
      content,
      schedule: scheduleId,
      booking: bookingId
    });
    console.log(`Notification sent to user ${userId}: ${title}`);
  } catch (err) {
    console.error('Failed to send notification:', err);
  }
};

const checkClassReminders = async () => {
  const now = new Date();
  const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
  
  try {
    const schedules = await Schedule.find({
      status: 'scheduled',
      reminderSent: false,
      date: {
        $gte: now,
        $lte: oneHourLater
      }
    }).populate('course coach');
    
    for (const schedule of schedules) {
      const scheduleDateTime = new Date(`${schedule.date.toISOString().split('T')[0]}T${schedule.startTime}`);
      const diffMinutes = (scheduleDateTime - now) / (1000 * 60);
      
      if (diffMinutes <= 60 && diffMinutes > 0) {
        const bookings = await Booking.find({
          schedule: schedule._id,
          status: 'booked'
        }).populate('member');
        
        for (const booking of bookings) {
          await sendNotification(
            booking.member._id,
            'booking_reminder',
            '课程即将开始提醒',
            `您预约的【${schedule.course.name}】将于${schedule.startTime}开始，请准时参加！`,
            schedule._id,
            booking._id
          );
        }
        
        await sendNotification(
          schedule.coach._id,
          'booking_reminder',
          '课程即将开始提醒',
          `您的【${schedule.course.name}】课程将于${schedule.startTime}开始，共有${schedule.bookedCount}人预约。`,
          schedule._id
        );
        
        schedule.reminderSent = true;
        await schedule.save();
      }
    }
  } catch (err) {
    console.error('Error checking class reminders:', err);
  }
};

const checkMembershipExpiry = async () => {
  const now = new Date();
  const sevenDaysLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  try {
    const members = await User.find({
      role: 'member',
      status: 'active',
      'memberProfile.membershipExpiryDate': {
        $gte: now,
        $lte: sevenDaysLater
      },
      'memberProfile.renewalReminderSent': false
    });
    
    for (const member of members) {
      const expiryDate = moment(member.memberProfile.membershipExpiryDate).format('YYYY-MM-DD');
      const daysLeft = Math.ceil((member.memberProfile.membershipExpiryDate - now) / (1000 * 60 * 60 * 24));
      
      await sendNotification(
        member._id,
        'membership_expiry',
        '会员到期提醒',
        `您的会员资格将于${expiryDate}到期，还剩${daysLeft}天，请及时续费！`,
        null,
        null
      );
      
      member.memberProfile.renewalReminderSent = true;
      await member.save();
    }
  } catch (err) {
    console.error('Error checking membership expiry:', err);
  }
};

const checkSessionLow = async () => {
  try {
    const members = await User.find({
      role: 'member',
      status: 'active',
      'memberProfile.remainingPrivateSessions': {
        $gt: 0,
        $lte: 5
      },
      'memberProfile.sessionReminderSent': false
    });
    
    for (const member of members) {
      await sendNotification(
        member._id,
        'session_low',
        '私教课课时不足提醒',
        `您的私教课剩余${member.memberProfile.remainingPrivateSessions}节，不足5节，请及时续购！`,
        null,
        null
      );
      
      member.memberProfile.sessionReminderSent = true;
      await member.save();
    }
  } catch (err) {
    console.error('Error checking session low:', err);
  }
};

const updateMembershipDays = async () => {
  try {
    const members = await User.find({
      role: 'member',
      status: 'active',
      'memberProfile.membershipExpiryDate': { $gte: new Date() }
    });
    
    for (const member of members) {
      const daysLeft = Math.ceil(
        (member.memberProfile.membershipExpiryDate - new Date()) / (1000 * 60 * 60 * 24)
      );
      member.memberProfile.remainingDays = Math.max(0, daysLeft);
      await member.save();
    }
  } catch (err) {
    console.error('Error updating membership days:', err);
  }
};

const autoMarkAbsent = async () => {
  try {
    const now = new Date();
    const thirtyMinutesAgo = new Date(now.getTime() - 30 * 60 * 1000);
    
    const schedules = await Schedule.find({
      status: 'scheduled',
      date: { $lte: now }
    });
    
    for (const schedule of schedules) {
      const scheduleDateTime = new Date(`${schedule.date.toISOString().split('T')[0]}T${schedule.startTime}`);
      if (scheduleDateTime <= thirtyMinutesAgo && schedule.status === 'scheduled') {
        schedule.status = 'completed';
        await schedule.save();
        
        const bookings = await Booking.find({
          schedule: schedule._id,
          status: 'booked'
        });
        
        for (const booking of bookings) {
          booking.status = 'absent';
          await booking.save();
        }
      }
    }
  } catch (err) {
    console.error('Error auto marking absent:', err);
  }
};

exports.init = () => {
  console.log('Scheduled tasks initialized');
  
  schedule.scheduleJob('*/5 * * * *', () => {
    console.log('Running class reminder check...');
    checkClassReminders();
  });
  
  schedule.scheduleJob('0 9 * * *', () => {
    console.log('Running membership expiry check...');
    checkMembershipExpiry();
    updateMembershipDays();
  });
  
  schedule.scheduleJob('0 10 * * *', () => {
    console.log('Running session low check...');
    checkSessionLow();
  });
  
  schedule.scheduleJob('*/30 * * * *', () => {
    console.log('Running auto mark absent...');
    autoMarkAbsent();
  });
};

exports.checkClassReminders = checkClassReminders;
exports.checkMembershipExpiry = checkMembershipExpiry;
exports.checkSessionLow = checkSessionLow;
