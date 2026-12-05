import { apiRequest } from '@/api/client';
import type { ListFilterParams } from '@/types/api.type';
import type { CreateItemInput, Item, UpdateItemInput } from '@/types/item.type';

const ITEMS_ENDPOINT = '/items';

export const itemApi = {
  async list(filters: ListFilterParams = {}, signal?: AbortSignal): Promise<Item[]> {
    const items = await apiRequest<Item[]>(ITEMS_ENDPOINT, {
      method: 'GET',
      params: {
        category: filters.category,
        status: filters.status,
      },
      signal,
    });

    // Client-side search fallback so it works consistently with json-server v1 and real REST APIs
    if (!filters.search?.trim()) {
      return items;
    }

    const query = filters.search.trim().toLowerCase();
    return items.filter(
      (item) =>
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query),
    );
  },

  async getById(id: string, signal?: AbortSignal): Promise<Item> {
    return apiRequest<Item>(`${ITEMS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: 'GET',
      signal,
    });
  },

  async create(input: CreateItemInput): Promise<Item> {
    const payload: Omit<Item, 'id'> = {
      ...input,
      createdAt: new Date().toISOString(),
    };

    return apiRequest<Item>(ITEMS_ENDPOINT, {
      method: 'POST',
      body: payload,
    });
  },

  async update(id: string, input: UpdateItemInput): Promise<Item> {
    return apiRequest<Item>(`${ITEMS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: input,
    });
  },

  async remove(id: string): Promise<void> {
    await apiRequest<void>(`${ITEMS_ENDPOINT}/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
