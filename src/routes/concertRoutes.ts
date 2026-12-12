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

export interface ConcertsLoaderData {
  concerts: Concert[];
  hotConcerts: Concert[];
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

export async function concertsLoader({
  request,
}: LoaderFunctionArgs): Promise<ConcertsLoaderData> {
  const url = new URL(request.url);
  const filters: ConcertFilterParams = {
    search: url.searchParams.get('search') ?? '',
    genre: url.searchParams.get('genre') ?? '',
    hot: url.searchParams.get('hot') === 'true',
  };

  const [concerts, allHotConcerts] = await Promise.all([
    concertApi.list(filters, request.signal),
    concertApi.list({ hot: true }, request.signal),
  ]);

  const hotConcerts = allHotConcerts.filter(
    (concert) => concert.isHot && Boolean(concert.imageUrl)
  );

  return { concerts, hotConcerts, filters };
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
    throw new Response('ไม่พบรหัสคอนเสิร์ต', { status: 400 });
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
    return { error: 'กรุณากรอกข้อมูลคอนเสิร์ตที่จำเป็นให้ครบถ้วน' };
  }
  if (!isValidHttpUrl(imageUrl)) {
    return { error: 'ลิงก์รูปภาพไม่ถูกต้อง (ต้องขึ้นต้นด้วย http:// หรือ https://)' };
  }
  if (Number.isNaN(price) || price < 0) {
    return { error: 'ราคาบัตรต้องเป็นตัวเลขที่ไม่ติดลบ' };
  }
  if (
    Number.isNaN(availableSeats) ||
    availableSeats < 0 ||
    !Number.isInteger(availableSeats)
  ) {
    return { error: 'จำนวนที่นั่งคงเหลือต้องเป็นจำนวนเต็มที่ไม่ติดลบ' };
  }
  if (Number.isNaN(totalSeats) || totalSeats <= 0 || !Number.isInteger(totalSeats)) {
    return { error: 'จำนวนที่นั่งทั้งหมดต้องเป็นจำนวนเต็มมากกว่า 0' };
  }
  if (availableSeats > totalSeats) {
    return { error: 'จำนวนที่นั่งคงเหลือต้องไม่เกินจำนวนที่นั่งทั้งหมด' };
  }
  if (status !== 'active' && status !== 'inactive') {
    return { error: 'สถานะคอนเสิร์ตไม่ถูกต้อง' };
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
    return { error: parsed.error ?? 'ข้อมูลแบบฟอร์มไม่ถูกต้อง' };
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