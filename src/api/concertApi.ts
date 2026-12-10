import { apiRequest, getNextNumericId } from '@/api/client';
import type { ConcertFilterParams } from '@/types/api.type';
import type { Concert, CreateConcertInput, UpdateConcertInput } from '@/types/concert.type';

const CONCERTS_ENDPOINT = '/concerts';

export const concertApi = {
  async list(filters: ConcertFilterParams = {}, signal?: AbortSignal): Promise<Concert[]> {
    const concerts = await apiRequest<Concert[]>(CONCERTS_ENDPOINT, {
      method: 'GET',
      params: {
        genre: filters.genre,
        status: filters.status,
      },
      signal,
    });

    return concerts.filter((concert) => {
      if (filters.hot && !concert.isHot) {
        return false;
      }

      if (filters.search?.trim()) {
        const query = filters.search.trim().toLowerCase();
        const matchesSearch =
          concert.title.toLowerCase().includes(query) ||
          concert.artist.toLowerCase().includes(query) ||
          concert.venue.toLowerCase().includes(query) ||
          concert.genre.toLowerCase().includes(query);
        if (!matchesSearch) {
          return false;
        }
      }

      return true;
    });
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
      body: payload,
    });
  },

  async update(id: string, input: UpdateConcertInput): Promise<Concert> {
    return apiRequest<Concert>(`${CONCERTS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: input,
    });
  },

  async remove(id: string): Promise<void> {
    await apiRequest<void>(`${CONCERTS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
