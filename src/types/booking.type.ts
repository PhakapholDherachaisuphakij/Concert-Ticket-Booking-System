export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

/**
 * Booking model linking a User and a Concert.
 * Ready for the Booking & Landing Page feature implementation.
 */
export interface Booking {
  id: string;
  userId: string;
  concertId: string;
  seatCount: number;
  totalPrice: number;
  status: BookingStatus;
  bookedAt: string;
}

export interface CreateBookingInput {
  userId: string;
  concertId: string;
  seatCount: number;
  totalPrice: number;
}
