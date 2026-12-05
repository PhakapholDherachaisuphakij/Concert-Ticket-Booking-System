import {
  redirect,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router';
import { itemApi } from '@/api/itemApi';
import type { ListFilterParams } from '@/types/api.type';
import type { CreateItemInput, Item, ItemStatus } from '@/types/item.type';

export interface ItemsLoaderData {
  items: Item[];
  filters: ListFilterParams;
}

export interface ItemDetailLoaderData {
  item: Item;
}

export interface ItemFormLoaderData {
  item: Item | null;
}

export interface ItemFormActionData {
  error?: string;
}

export async function itemsLoader({
  request,
}: LoaderFunctionArgs): Promise<ItemsLoaderData> {
  const url = new URL(request.url);
  const filters: ListFilterParams = {
    search: url.searchParams.get('search') ?? '',
    category: url.searchParams.get('category') ?? '',
    status: url.searchParams.get('status') ?? '',
  };

  const items = await itemApi.list(filters, request.signal);
  return { items, filters };
}

export async function adminItemsLoader({
  request,
}: LoaderFunctionArgs): Promise<{ items: Item[] }> {
  const items = await itemApi.list({}, request.signal);
  return { items };
}

export async function itemDetailLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<ItemDetailLoaderData> {
  if (!params.id) {
    throw new Response('Item ID is required', { status: 400 });
  }

  const item = await itemApi.getById(params.id, request.signal);
  return { item };
}

export async function itemFormLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<ItemFormLoaderData> {
  if (!params.id) {
    return { item: null };
  }

  const item = await itemApi.getById(params.id, request.signal);
  return { item };
}

function parseItemFormData(formData: FormData): {
  data?: CreateItemInput;
  error?: string;
} {
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const category = String(formData.get('category') ?? '').trim();
  const price = Number(formData.get('price'));
  const stock = Number(formData.get('stock'));
  const status = String(formData.get('status') ?? 'active') as ItemStatus;

  if (!title) {
    return { error: 'Title is required.' };
  }
  if (!category) {
    return { error: 'Category is required.' };
  }
  if (Number.isNaN(price) || price < 0) {
    return { error: 'Price must be a non-negative number.' };
  }
  if (Number.isNaN(stock) || stock < 0 || !Number.isInteger(stock)) {
    return { error: 'Stock must be a non-negative integer.' };
  }
  if (status !== 'active' && status !== 'inactive') {
    return { error: 'Invalid item status.' };
  }

  return {
    data: {
      title,
      description,
      category,
      price,
      stock,
      status,
    },
  };
}

export async function itemFormAction({
  request,
  params,
}: ActionFunctionArgs): Promise<Response | ItemFormActionData> {
  const formData = await request.formData();
  const parsed = parseItemFormData(formData);

  if (parsed.error || !parsed.data) {
    return { error: parsed.error ?? 'Invalid form submission.' };
  }

  if (params.id) {
    await itemApi.update(params.id, parsed.data);
  } else {
    await itemApi.create(parsed.data);
  }

  return redirect('/admin');
}

export async function adminItemsAction({
  request,
}: ActionFunctionArgs): Promise<{ ok: boolean }> {
  const formData = await request.formData();
  const intent = String(formData.get('intent') ?? '');
  const id = String(formData.get('id') ?? '');

  if (intent === 'delete' && id) {
    await itemApi.remove(id);
    return { ok: true };
  }

  return { ok: false };
}
