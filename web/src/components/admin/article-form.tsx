'use client';
import { Check, ExternalLink, ImageUp } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { type FormEvent, useDeferredValue, useEffect, useRef, useState } from 'react';
import { ARTICLE_CATEGORIES, LOCALES, type ArticleCategory, type Locale } from '@shared';
import { href } from '@/i18n';
import { admin } from '@/i18n/admin';
import { common } from '@/i18n/common';
import { api, thumb } from '@/lib/api';
import { Link, useLocale } from '../link';
import { Markdown } from '../markdown';
import { Button, buttonClass } from '../ui/button';
import { Checkbox, Choice, Input, Select, Textarea } from '../ui/field';
import { PageHead } from '../ui/misc';
import { useToast } from '../ui/toast';
import { type AdminArticle, slugify } from './logic';
import { refreshNews } from './refresh-news';
import { Confirm, LANGUAGES, useAct } from './shared';

type Draft = Pick<AdminArticle, 'slug' | 'category' | 'title' | 'summary' | 'body' | 'cover' | 'published'>;
const blank = { uz: '', ru: '', en: '' };
const empty: Draft = { slug: '', category: 'advice', title: blank, summary: blank, body: blank, cover: null, published: false };
const draftOf = ({ slug, category, title, summary, body, cover, published }: Draft): Draft => ({ slug, category, title, summary, body, cover, published });

export function ArticleForm({ article }: { article: AdminArticle | null }) {
  const locale = useLocale(), t = admin[locale].article, router = useRouter(), toast = useToast(), { busy, act } = useAct();
  const [saved, setSaved] = useState(article ? draftOf(article) : empty), [v, setV] = useState(saved);
  const [lang, setLang] = useState<Locale>('uz'), [ownSlug, setOwnSlug] = useState(!!article), [errors, setErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false), [deleting, setDeleting] = useState(false), form = useRef<HTMLFormElement>(null);
  const set = (patch: Partial<Draft>) => setV((x) => ({ ...x, ...patch }));
  const body = useDeferredValue(v.body[lang]);
  const full = (l: Locale) => [v.title, v.summary, v.body].every((x) => x[l].trim());
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);

  useEffect(() => {
    if (!dirty) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault(); // yozilgan matn bexosdan yo'qolmasin
    addEventListener('beforeunload', ask);
    return () => removeEventListener('beforeunload', ask);
  }, [dirty]);

  // Saqlash tugmasi doim ko'rinadi, xato maydon esa ekrandan tashqarida bo'lishi mumkin. `errors` faqat saqlashda o'zgaradi.
  useEffect(() => form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus(), [errors]);

  /** Maydon xato bo'lgan birinchi tilni ochadi, aks holda xato ko'rinmay qoladi. */
  function show(fields: Record<string, string>) {
    setErrors(fields);
    const bad = LOCALES.filter((l) => Object.keys(fields).some((k) => k.endsWith(`.${l}`)));
    if (bad.length && !bad.includes(lang)) setLang(bad[0]!);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy) return;
    const local: Record<string, string> = {};
    for (const k of ['title', 'summary', 'body'] as const) for (const l of LOCALES) if (!v[k][l].trim()) local[`${k}.${l}`] = 'required';
    if (!v.slug) local.slug = 'required';
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v.slug)) local.slug = t.slugBad;
    show(local);
    if (Object.keys(local).length) return;
    const fail = await act<AdminArticle>(article ? `/admin/articles/${article.id}` : '/admin/articles', { method: article ? 'PATCH' : 'POST', body: v }, t.saved, async (r) => {
      setSaved(v);
      await news();
      if (!article) router.replace(href(locale, `/admin/articles/${r.id}`));
    });
    if (fail) show(fail.code === 'slug_taken' ? { slug: t.slugTaken } : fail.fields);
  }
  const news = () => refreshNews().catch(() => {}); // maqola saqlanib bo'lgan: kesh tozalanmasa ham bu xato emas
  async function upload(file: File) {
    const data = new FormData();
    data.append('file', file);
    setUploading(true);
    try { set({ cover: (await api<{ url: string }>('/uploads', { body: data })).url }); } catch (e) { toast.fail(e); } finally { setUploading(false); }
  }
  const text = (k: 'title' | 'summary' | 'body') => ({
    lang, value: v[k][lang], error: v[k][lang].trim() && errors[`${k}.${lang}`] === 'required' ? undefined : errors[`${k}.${lang}`],
    onChange: (e: { target: { value: string } }) => {
      const value = { ...v[k], [lang]: e.target.value };
      set({ [k]: value, ...(k === 'title' && lang === 'uz' && !ownSlug && { slug: slugify(value.uz) }) });
    },
  });

  return (
    <>
      <PageHead title={article ? article.title[locale] : t.add}>
        {article && (
          <div className="flex flex-wrap gap-2">
            {article.published && <Link href={`/news/${article.slug}`} target="_blank" className={buttonClass({ kind: 'ghost' })}>{t.open}<ExternalLink size={20} strokeWidth={1.75} aria-hidden /></Link>}
            <Button kind="danger" onClick={() => setDeleting(true)}>{common[locale].action.delete}</Button>
          </div>
        )}
      </PageHead>
      <form ref={form} onSubmit={submit} noValidate className="grid grid-cols-[minmax(0,1fr)] gap-6">
        <div className="grid gap-1.5">
          <Choice legend={t.lang} name="lang" value={lang} onChange={setLang} options={LANGUAGES.map(({ value, label }) => ({ value, label: full(value) ? <span className="inline-flex items-center gap-1.5">{label}<Check size={20} strokeWidth={1.75} aria-hidden /><span className="sr-only">{t.filled}</span></span> : label }))} />
          <p className="text-sm text-ink-3">{t.languages}</p>
        </div>
        <Input label={t.title} maxLength={200} {...text('title')} />
        <Textarea label={t.summary} hint={t.summaryHint} maxLength={500} rows={2} {...text('summary')} />
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-x-8 gap-y-6 xl:grid-cols-2">
          <Textarea label={t.body} hint={t.bodyHint} rows={22} maxLength={50_000} {...text('body')} />
          <section aria-label={t.preview} className="grid content-start gap-1.5"><p className="text-sm font-medium text-ink-2">{t.preview}</p><div lang={lang} className="min-h-28 rounded-control bg-sunken p-4 md:p-6">{body.trim() ? <Markdown source={body} /> : <p className="text-ink-3">{t.previewEmpty}</p>}</div></section>
        </div>
        <div className="grid gap-6 border-t pt-6 md:grid-cols-2">
          <Select label={t.categoryLabel} value={v.category} onChange={(e) => set({ category: e.target.value as ArticleCategory })}>{ARTICLE_CATEGORIES.map((x) => <option key={x} value={x}>{t.category[x]}</option>)}</Select>
          <Input label={t.slug} hint={t.slugHint} error={errors.slug} value={v.slug} maxLength={120} spellCheck={false} autoCapitalize="none" autoComplete="off" onChange={(e) => { setOwnSlug(!!e.target.value); set({ slug: e.target.value }); }} />
          <fieldset className="grid justify-items-start gap-2">
            <legend className="mb-1.5 text-sm font-medium text-ink-2">{t.cover}</legend>
            {v.cover && <img src={thumb(v.cover)} alt="" className="aspect-[4/3] w-60 max-w-full rounded-pane object-cover" />}
            <div className="flex flex-wrap gap-2">
              <label aria-busy={uploading || undefined} className={buttonClass({ kind: 'outline', className: 'cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-anor-ink' })}>
                <ImageUp size={20} strokeWidth={1.75} aria-hidden />{uploading ? t.coverBusy : v.cover ? t.coverChange : t.coverAdd}
                <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void upload(f); }} />
              </label>
              {v.cover && <Button kind="ghost" onClick={() => set({ cover: null })}>{t.coverRemove}</Button>}
            </div>
          </fieldset>
        </div>
        <div className="sticky bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t bg-bg py-3 md:bottom-0">
          <Checkbox label={t.publish} checked={v.published} onChange={(e) => set({ published: e.target.checked })} />
          <Button type="submit" busy={busy} disabled={busy || uploading || !dirty}>{t.save}</Button>
        </div>
      </form>
      {article && <Confirm open={deleting} onClose={() => setDeleting(false)} title={t.deleteTitle} text={t.deleteText} action={common[locale].action.delete} busy={busy} onConfirm={() => void act(`/admin/articles/${article.id}`, { method: 'DELETE' }, t.deleted, async () => { await news(); router.replace(href(locale, '/admin/articles')); })} />}
    </>
  );
}
