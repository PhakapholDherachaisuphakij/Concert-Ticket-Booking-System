import {
  redirect,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router';
import { concertApi } from '@/api/concertApi';
import type { ConcertFilterParams } from '@/types/api.type';
import type {
  Concert,
  ConcertStatus,
  CreateConcertInput,
} from '@/types/concert.type';

export interface LandingLoaderData {
  hotConcerts: Concert[];
}

export interface ConcertsLoaderData {
  concerts: Concert[];
  filters: ConcertFilterParams;
}

export interface ConcertDetailLoaderData {
  concert: Concert;
}

export interface ConcertFormLoaderData {
  concert: Concert | null;
}

export interface ConcertFormActionData {
  error?: string;
}

export async function landingLoader({
  request,
}: LoaderFunctionArgs): Promise<LandingLoaderData> {
  const hotConcerts = await concertApi.list({ hot: true }, request.signal);
  return { hotConcerts };
}

export async function concertsLoader({
  request,
}: LoaderFunctionArgs): Promise<ConcertsLoaderData> {
  const url = new URL(request.url);
  const filters: ConcertFilterParams = {
    search: url.searchParams.get('search') ?? '',
    genre: url.searchParams.get('genre') ?? '',
    hot: url.searchParams.get('hot') === 'true',
  };

  const concerts = await concertApi.list(filters, request.signal);
  return { concerts, filters };
}

export async function adminConcertsLoader({
  request,
}: LoaderFunctionArgs): Promise<{ concerts: Concert[] }> {
  const concerts = await concertApi.list({}, request.signal);
  return { concerts };
}

export async function concertDetailLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<ConcertDetailLoaderData> {
  if (!params.id) {
    throw new Response('Concert ID is required', { status: 400 });
  }

  const concert = await concertApi.getById(params.id, request.signal);
  return { concert };
}

export async function concertFormLoader({
  params,
  request,
}: LoaderFunctionArgs): Promise<ConcertFormLoaderData> {
  if (!params.id) {
    return { concert: null };
  }

  const concert = await concertApi.getById(params.id, request.signal);
  return { concert };
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsedUrl = new URL(value);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch {
    return false;
  }
}

function parseConcertFormData(formData: FormData): {
  data?: CreateConcertInput;
  error?: string;
} {
  const title = String(formData.get('title') ?? '').trim();
  const artist = String(formData.get('artist') ?? '').trim();
  const venue = String(formData.get('venue') ?? '').trim();
  const date = String(formData.get('date') ?? '').trim();
  const genre = String(formData.get('genre') ?? '').trim();
  const imageUrl = String(formData.get('imageUrl') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const price = Number(formData.get('price'));
  const availableSeats = Number(formData.get('availableSeats'));
  const totalSeats = Number(formData.get('totalSeats'));
  const isHot = formData.get('isHot') === 'true';
  const status = String(formData.get('status') ?? 'active') as ConcertStatus;

  if (!title || !artist || !venue || !date || !genre || !imageUrl) {
    return { error: 'Please fill in all required concert fields.' };
  }
  if (!isValidHttpUrl(imageUrl)) {
    return { error: 'Image URL must start with http:// or https://.' };
  }
  if (Number.isNaN(price) || price < 0) {
    return { error: 'Price must be a non-negative number.' };
  }
  if (
    Number.isNaN(availableSeats) ||
    availableSeats < 0 ||
    !Number.isInteger(availableSeats)
  ) {
    return { error: 'Available seats must be a non-negative integer.' };
  }
  if (Number.isNaN(totalSeats) || totalSeats <= 0 || !Number.isInteger(totalSeats)) {
    return { error: 'Total seats must be a positive integer.' };
  }
  if (availableSeats > totalSeats) {
    return { error: 'Available seats cannot exceed total seats.' };
  }
  if (status !== 'active' && status !== 'inactive') {
    return { error: 'Invalid concert status.' };
  }

  return {
    data: {
      title,
      artist,
      venue,
      date: new Date(date).toISOString(),
      genre,
      price,
      availableSeats,
      totalSeats,
      isHot,
      status,
      imageUrl,
      description,
    },
  };
}

export async function concertFormAction({
  request,
  params,
}: ActionFunctionArgs): Promise<Response | ConcertFormActionData> {
  const formData = await request.formData();
  const parsed = parseConcertFormData(formData);

  if (parsed.error || !parsed.data) {
    return { error: parsed.error ?? 'Invalid concert submission.' };
  }

  if (params.id) {
    await concertApi.update(params.id, parsed.data);
  } else {
    await concertApi.create(parsed.data);
  }

  return redirect('/admin');
}

export async function adminConcertsAction({
  request,
}: ActionFunctionArgs): Promise<{ ok: boolean }> {
  const formData = await request.formData();
  const intent = String(formData.get('intent') ?? '');
  const id = String(formData.get('id') ?? '');

  if (intent === 'delete' && id) {
    await concertApi.remove(id);
    return { ok: true };
  }

  return { ok: false };
}