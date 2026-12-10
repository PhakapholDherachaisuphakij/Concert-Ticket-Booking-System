import { apiRequest, getNextNumericId } from '@/api/client';
import type { Booking, CreateBookingInput } from '@/types/booking.type';

const BOOKINGS_ENDPOINT = '/bookings';

/**
 * Modular Booking API ready for the Booking feature.
 */
export const bookingApi = {
  async listByUser(userId: string, signal?: AbortSignal): Promise<Booking[]> {
    return apiRequest<Booking[]>(BOOKINGS_ENDPOINT, {
      method: 'GET',
      params: { userId },
      signal,
    });
  },

  async create(input: CreateBookingInput): Promise<Booking> {
    const existing = await apiRequest<Booking[]>(BOOKINGS_ENDPOINT, { method: 'GET' });
    const payload: Booking = {
      id: getNextNumericId(existing),
      ...input,
      status: 'confirmed',
      bookedAt: new Date().toISOString(),
    };

    return apiRequest<Booking>(BOOKINGS_ENDPOINT, {
      method: 'POST',
      body: payload,
    });
  },
};
