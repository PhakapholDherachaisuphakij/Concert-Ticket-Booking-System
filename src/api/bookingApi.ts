import type { Booking, CreateBookingInput } from '@/types/booking.type';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export const bookingApi = {
  async getByUserId(userId: string, signal?: AbortSignal): Promise<Booking[]> {
    const response = await fetch(
      `${API_BASE_URL}/bookings?userId=${encodeURIComponent(userId)}`,
      { signal }
    );

    if (!response.ok) {
      throw new Error('ไม่สามารถโหลดข้อมูลตั๋วของฉันได้');
    }

    return response.json();
  },

  async create(input: CreateBookingInput): Promise<Booking> {
    const response = await fetch(`${API_BASE_URL}/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(input),
    });

    if (!response.ok) {
      throw new Error('ไม่สามารถบันทึกข้อมูลการสั่งซื้อได้');
    }

    return response.json();
  },
};