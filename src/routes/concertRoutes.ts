import {
  data,
  redirect,
  type ActionFunctionArgs,
  type LoaderFunctionArgs,
} from 'react-router';
import { concertApi } from '@/api/concertApi';
import type {
  CreateConcertInput,
} from '@/types/concert.type';

export async function landingLoader({
  request,
}: LoaderFunctionArgs) {
  const concerts = await concertApi.list(request.signal);
  return { hotConcerts: concerts.filter((concert) => concert.isHot) };
}

export async function concertsLoader({ request }: LoaderFunctionArgs) {
  const params = new URL(request.url).searchParams;
  const search = params.get('search') ?? '';
  const genre = params.get('genre') ?? '';
  const hotOnly = params.get('hot') === 'true';
  const query = search.trim().toLowerCase();
  const concerts = await concertApi.list(request.signal, genre);

  const filtered = concerts.filter((concert) => {
    if (hotOnly && !concert.isHot) return false;
    return [concert.title, concert.artist, concert.venue, concert.genre].some((value) =>
      value.toLowerCase().includes(query),
    );
  });

  return { concerts: filtered, search, genre, hotOnly };
}

export async function concertDetailLoader({
  params,
  request,
}: LoaderFunctionArgs) {
  if (!params.id) {
    throw new Response('Concert ID is required', { status: 400 });
  }

  const concert = await concertApi.getById(params.id, request.signal);
  return { concert };
}

export async function concertFormLoader({
  params,
  request,
}: LoaderFunctionArgs) {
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

export async function concertFormAction({ request, params }: ActionFunctionArgs) {
  const form = await request.formData();
  const title = String(form.get('title') ?? '').trim();
  const artist = String(form.get('artist') ?? '').trim();
  const venue = String(form.get('venue') ?? '').trim();
  const date = String(form.get('date') ?? '');
  const genre = String(form.get('genre') ?? '').trim();
  const imageUrl = String(form.get('imageUrl') ?? '').trim();
  const description = String(form.get('description') ?? '').trim();
  const price = Number(form.get('price') || NaN);
  const availableSeats = Number(form.get('availableSeats') || NaN);
  const totalSeats = Number(form.get('totalSeats') || NaN);
  const isHot = form.get('isHot') === 'true';
  const status = form.get('status');
  const concertDate = new Date(date);

  const errors: Partial<Record<keyof CreateConcertInput, string>> = {};
  if (!title) errors.title = 'Concert title is required.';
  if (!artist) errors.artist = 'Artist is required.';
  if (!venue) errors.venue = 'Venue is required.';
  if (Number.isNaN(concertDate.getTime()) || concertDate.toISOString().slice(0, 10) !== date) {
    errors.date = 'Enter a valid date.';
  }
  if (!genre) errors.genre = 'Genre is required.';
  if (!isValidHttpUrl(imageUrl)) errors.imageUrl = 'Enter an HTTP or HTTPS image URL.';
  if (!Number.isFinite(price) || price < 0) errors.price = 'Price must be a non-negative number.';
  if (!Number.isInteger(totalSeats) || totalSeats <= 0) {
    errors.totalSeats = 'Total seats must be a positive integer.';
  }
  if (!Number.isInteger(availableSeats) || availableSeats < 0) {
    errors.availableSeats = 'Available seats must be a non-negative integer.';
  } else if (availableSeats > totalSeats) {
    errors.availableSeats = 'Available seats cannot exceed total seats.';
  }

  if (status !== 'active' && status !== 'inactive') {
    errors.status = 'Invalid concert status.';
    return data({ errors }, { status: 400 });
  }
  if (Object.keys(errors).length > 0) return data({ errors }, { status: 400 });

  const concert = {
    title,
    artist,
    venue,
    date: concertDate.toISOString(),
    genre,
    price,
    availableSeats,
    totalSeats,
    isHot,
    status,
    imageUrl,
    description,
  } satisfies CreateConcertInput;

  if (params.id) {
    await concertApi.update(params.id, concert);
  } else {
    await concertApi.create(concert);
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
