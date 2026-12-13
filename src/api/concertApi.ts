import { apiRequest, getNextNumericId } from '@/api/client';
import type { Concert, CreateConcertInput, UpdateConcertInput } from '@/types/concert.type';

const CONCERTS_ENDPOINT = '/concerts';

export const concertApi = {
  list(signal?: AbortSignal, genre = '') {
    const query = genre ? `?${new URLSearchParams({ genre })}` : '';
    return apiRequest<Concert[]>(`${CONCERTS_ENDPOINT}${query}`, { signal });
  },

  async getById(id: string, signal?: AbortSignal): Promise<Concert> {
    return apiRequest<Concert>(`${CONCERTS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: 'GET',
      signal,
    });
  },

  async create(input: CreateConcertInput): Promise<Concert> {
    const existing = await apiRequest<Concert[]>(CONCERTS_ENDPOINT, { method: 'GET' });
    const payload: Concert = {
      id: getNextNumericId(existing),
      ...input,
      createdAt: new Date().toISOString(),
    };

    return apiRequest<Concert>(CONCERTS_ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async update(id: string, input: UpdateConcertInput): Promise<Concert> {
    return apiRequest<Concert>(`${CONCERTS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    });
  },

  async remove(id: string): Promise<void> {
    await apiRequest<void>(`${CONCERTS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
