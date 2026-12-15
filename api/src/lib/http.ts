import type { FastifyRequest } from 'fastify';
import { z } from 'zod';

export class HttpError extends Error {
  status: number; code: string; fields?: Record<string, string>;
  constructor(status: number, code: string, message: string, fields?: Record<string, string>) {
    super(message);
    this.status = status; this.code = code; this.fields = fields;
  }
}
export const notFound = (what = 'Sahifa') => new HttpError(404, 'not_found', `${what} topilmadi`);
export const forbidden = () => new HttpError(403, 'forbidden', "Bu amal uchun ruxsat yo'q");
export const conflict = (code: string, message: string) => new HttpError(409, code, message);

/** Tashqi kirish chegarasi: body/query/params shu yerdan o'tadi. */
export function parse<T extends z.ZodType>(schema: T, data: unknown): z.infer<T> {
  const r = schema.safeParse(data ?? {});
  const fields: Record<string, string> = {};
  // Postgres NUL belgisini, jsonb esa juftsiz surrogatni ham qabul qilmaydi: 500 o'rniga shu yerda to'xtaydi.
  JSON.stringify(data, (k, v) => {
    if (typeof v === 'string' && (v.includes('\0') || !v.isWellFormed())) fields[k] = 'chars';
    return v;
  });
  if (r.success && !Object.keys(fields).length) return r.data;
  for (const i of r.error?.issues ?? []) fields[i.path.join('.') || '_'] ??= i.message;
  throw new HttpError(422, 'invalid', "Ma'lumotlarni tekshiring", fields);
}

export const idParam = (req: FastifyRequest, name = 'id'): number =>
  (parse(z.object({ [name]: z.coerce.number().int().positive().max(Number.MAX_SAFE_INTEGER) }), req.params) as Record<string, number>)[name]!;

export const pageQuery = z.object({
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
});

/** "90 123 45 67", "998901234567", "+998 (90) 123-45-67" → "+998901234567" */
export const phoneSchema = z.string().transform((v, ctx) => {
  const d = v.replace(/\D/g, '');
  const n = d.length === 9 ? `998${d}` : d;
  if (!/^998\d{9}$/.test(n)) { ctx.addIssue({ code: 'custom', message: 'phone' }); return z.NEVER; }
  return `+${n}`;
});

export const photoSchema = z.string().regex(/^\/uploads\/[a-z0-9/-]+\.webp$/, 'photo');
export const text = (max: number, min = 0) => z.string().trim().min(min, 'required').max(max, 'too_long');
export const l10n = (r: Record<string, any>, p = 'name') => ({ uz: r[`${p}_uz`], ru: r[`${p}_ru`], en: r[`${p}_en`] });
