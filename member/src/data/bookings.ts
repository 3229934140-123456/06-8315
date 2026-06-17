import type { Booking } from '@/types';
import { getScheduleById } from './courses';

export const mockBookings: Booking[] = [
  {
    id: 'booking-1',
    schedule: getScheduleById('schedule-0-1')!,
    status: 'confirmed',
    bookedAt: '2025-01-15T10:30:00Z',
    checkedIn: false
  },
  {
    id: 'booking-2',
    schedule: getScheduleById('schedule-1-2')!,
    status: 'completed',
    bookedAt: '2025-01-14T09:00:00Z',
    checkedIn: true,
    checkedInAt: '2025-01-16T09:05:00Z'
  },
  {
    id: 'booking-3',
    schedule: getScheduleById('schedule-2-3')!,
    status: 'completed',
    bookedAt: '2025-01-13T14:00:00Z',
    checkedIn: true,
    checkedInAt: '2025-01-17T14:02:00Z'
  },
  {
    id: 'booking-4',
    schedule: getScheduleById('schedule-3-4')!,
    status: 'cancelled',
    bookedAt: '2025-01-12T16:00:00Z',
    checkedIn: false
  }
];

export const getBookingsByStatus = (status: string): Booking[] => {
  return mockBookings.filter(b => b.status === status);
};

export const getBookingById = (id: string): Booking | undefined => {
  return mockBookings.find(b => b.id === id);
};

export const getUserBookings = (): Booking[] => {
  return mockBookings;
};
