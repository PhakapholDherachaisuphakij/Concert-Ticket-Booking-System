export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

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
