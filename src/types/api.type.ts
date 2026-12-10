export interface ApiErrorPayload {
  message: string;
  status: number;
  details?: unknown;
}

export interface ConcertFilterParams {
  search?: string;
  genre?: string;
  hot?: boolean;
  status?: string;
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}
