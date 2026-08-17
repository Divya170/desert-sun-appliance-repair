import { ApiError } from './types';

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
const API = `${API_BASE}/api`;

const TOKEN_KEY = 'dsr_admin_token';

export const tokenStore = {
  get: () => (typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY)),
  set: (t: string) => window.localStorage.setItem(TOKEN_KEY, t),
  clear: () => window.localStorage.removeItem(TOKEN_KEY),
};

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: any;
  auth?: boolean;
  /** Server components must opt out of caching for live data. */
  revalidate?: number;
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { body, auth, revalidate, headers, ...rest } = opts;
  const isForm = body instanceof FormData;

  const finalHeaders: Record<string, string> = {
    ...(isForm ? {} : body ? { 'Content-Type': 'application/json' } : {}),
    ...((headers as Record<string, string>) || {}),
  };

  if (auth) {
    const token = tokenStore.get();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }

  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: isForm ? body : body ? JSON.stringify(body) : undefined,
      ...(revalidate !== undefined ? { next: { revalidate } } : { cache: 'no-store' }),
    });
  } catch {
    throw new ApiError('We could not reach the server. Check your connection and try again.', 0);
  }

  if (res.status === 204) return undefined as T;

  const text = await res.text();
  let data: any = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }

  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined') tokenStore.clear();
    throw new ApiError(
      data?.message || 'Something went wrong. Please try again.',
      res.status,
      data?.errors,
    );
  }
  return data as T;
}

export const api = {
  get: <T>(p: string, o?: RequestOptions) => request<T>(p, { ...o, method: 'GET' }),
  post: <T>(p: string, body?: any, o?: RequestOptions) => request<T>(p, { ...o, method: 'POST', body }),
  patch: <T>(p: string, body?: any, o?: RequestOptions) => request<T>(p, { ...o, method: 'PATCH', body }),
  delete: <T>(p: string, o?: RequestOptions) => request<T>(p, { ...o, method: 'DELETE' }),
};

/** Resolve an uploaded photo path to an absolute URL. */
export const photoUrl = (url: string) => (url.startsWith('http') ? url : `${API_BASE}${url}`);
