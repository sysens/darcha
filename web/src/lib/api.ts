import type { ApiError } from '@shared';

export class ApiFail extends Error {
  status: number; code: string; fields: Record<string, string>;
  constructor(status: number, e: Partial<ApiError>) {
    super(e.message ?? '');
    this.status = status; this.code = e.error ?? 'generic'; this.fields = e.fields ?? {};
  }
}

type Init = { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; signal?: AbortSignal; headers?: HeadersInit; cache?: RequestCache; next?: { revalidate: number } };

/** Umumiy so'rov. FormData o'z holicha, qolgani JSON. Xatoda ApiFail tashlaydi (tarmoq yo'q bo'lsa code = 'network'). */
export async function request<T>(url: string, { body, headers, ...init }: Init = {}): Promise<T> {
  const form = body instanceof FormData;
  let r: Response;
  try {
    r = await fetch(url, {
      ...init, method: init.method ?? (body === undefined ? 'GET' : 'POST'),
      headers: { ...(body !== undefined && !form && { 'content-type': 'application/json' }), ...(headers as Record<string, string>) },
      body: body === undefined ? undefined : form ? body : JSON.stringify(body),
    });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    throw new ApiFail(0, { error: 'network' });
  }
  const data = r.headers.get('content-type')?.includes('json') ? await r.json() : null;
  if (!r.ok) throw new ApiFail(r.status, data ?? {});
  return data as T;
}

/** Brauzerdan: `api<Me>('/me')`, `api('/me/favorites/5', { method: 'PUT' })`. */
export const api = <T = { ok: true }>(path: string, init?: Init) => request<T>(`/api${path}`, init);

export const thumb = (url: string) => url.replace(/\.webp$/, '_s.webp');
