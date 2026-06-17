import request from '../utils/request';

export const login = (data) => request.post('/auth/login', data);

export const getProfile = () => request.get('/auth/me');

export const getOverview = () => request.get('/stats/overview');
export const getCourseAttendance = (params) => request.get('/stats/course-attendance', { params });
export const getCoachPerformance = (params) => request.get('/stats/coach-performance', { params });
export const getRevenueTrend = (params) => request.get('/stats/revenue-trend', { params });
export const getBookingTrend = (params) => request.get('/stats/booking-trend', { params });

export const getCourses = (params) => request.get('/courses', { params });
export const getCourse = (id) => request.get(`/courses/${id}`);
export const createCourse = (data) => request.post('/courses', data);
export const updateCourse = (id, data) => request.put(`/courses/${id}`, data);
export const deleteCourse = (id) => request.delete(`/courses/${id}`);

export const getSchedules = (params) => request.get('/schedules', { params });
export const getWeeklySchedules = (params) => request.get('/schedules/weekly', { params });
export const createSchedule = (data) => request.post('/schedules', data);
export const updateSchedule = (id, data) => request.put(`/schedules/${id}`, data);
export const deleteSchedule = (id) => request.delete(`/schedules/${id}`);

export const getBookings = (params) => request.get('/bookings', { params });
export const getScheduleBookings = (scheduleId) => request.get(`/bookings/schedule/${scheduleId}`);
export const createBooking = (data) => request.post('/bookings', data);
export const cancelBooking = (id) => request.put(`/bookings/${id}/cancel`);
export const checkInBooking = (id) => request.put(`/bookings/${id}/checkin`);

export const getMembers = (params) => request.get('/members', { params });
export const getMember = (id) => request.get(`/members/${id}`);
export const addMembership = (id, data) => request.post(`/members/${id}/membership`, data);

export const getCoaches = (params) => request.get('/coaches', { params });
export const getCoach = (id) => request.get(`/coaches/${id}`);
export const createCoach = (data) => request.post('/coaches', data);
export const updateCoach = (id, data) => request.put(`/coaches/${id}`, data);
export const adjustCoachPriority = (id, data) => request.put(`/coaches/${id}/adjust-priority`, data);
export const deleteCoach = (id) => request.delete(`/coaches/${id}`);

export const getReviews = (params) => request.get('/reviews', { params });
export const verifyReview = (id, data) => request.put(`/reviews/${id}/verify`, data);
export const replyReview = (id, data) => request.put(`/reviews/${id}/reply`, data);
export const deleteReview = (id) => request.delete(`/reviews/${id}`);

export const generateQRCode = (scheduleId) => request.get(`/qrcode/schedule/${scheduleId}`);
export const scanQRCode = (data) => request.post('/qrcode/scan', data);

export const getNotifications = (params) => request.get('/members/notifications', { params });
export const markNotificationRead = (id) => request.put(`/members/notifications/${id}/read`);
export const markAllNotificationsRead = () => request.put('/members/notifications/read-all');

export const getMemberOrders = (params) => request.get('/members/orders/my-orders', { params });
export const confirmPayment = (orderId, data) => request.put(`/members/order/${orderId}/confirm-payment`, data);
