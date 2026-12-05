export interface ApiErrorPayload {
  message: string;
  status: number;
  details?: unknown;
}

export interface ListFilterParams {
  search?: string;
  category?: string;
  status?: string;
}

export interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  params?: Record<string, string | number | boolean | undefined>;
}
