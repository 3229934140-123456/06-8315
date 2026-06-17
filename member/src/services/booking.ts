import type { Booking } from '@/types';
import { mockBookings, getUserBookings, getBookingsByStatus } from '@/data/bookings';

export const fetchUserBookings = async (status?: string): Promise<Booking[]> => {
  console.log('[BookingService] fetchUserBookings:', status);
  await new Promise(resolve => setTimeout(resolve, 300));
  if (status) {
    return getBookingsByStatus(status);
  }
  return getUserBookings();
};

export const createBooking = async (scheduleId: string): Promise<Booking> => {
  console.log('[BookingService] createBooking:', scheduleId);
  await new Promise(resolve => setTimeout(resolve, 500));
  const newBooking: Booking = {
    id: `booking-${Date.now()}`,
    schedule: mockBookings[0].schedule,
    status: 'confirmed',
    bookedAt: new Date().toISOString(),
    checkedIn: false
  };
  return newBooking;
};

export const cancelBooking = async (bookingId: string): Promise<boolean> => {
  console.log('[BookingService] cancelBooking:', bookingId);
  await new Promise(resolve => setTimeout(resolve, 300));
  return true;
};
