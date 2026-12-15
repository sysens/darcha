'use client';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { type ReactNode, type SetStateAction, useEffect, useRef, useState } from 'react';
import { CONDITIONS, DEALS, type Listing, type Me, PROPERTY_TYPES } from '@shared';
import { href } from '@/i18n';
import { common } from '@/i18n/common';
import { sell } from '@/i18n/sell';
import { api, ApiFail, thumb } from '@/lib/api';
import { price, priceShort } from '@/lib/format';
import { Confirm } from '../account/confirm';
import { useLocale } from '../link';
import { useFacts } from '../listing-card';
import { useGeo, usePlace } from '../providers';
import { Button } from '../ui/button';
import { Checkbox, Choice, Input, Select, Textarea } from '../ui/field';
import { Skeleton } from '../ui/misc';
import { useToast } from '../ui/toast';
import { amenitiesOf, blank, type Form, fromListing, has, phoneDigits, toInput } from './form';
import { LimitDialog } from './limit-dialog';
import { PhoneInput, PriceInput } from './masked-input';
import { type Photo, PhotoUploader, uploaded } from './photo-uploader';

const PinMap = dynamic(() => import('../map/pin-map').then((m) => m.PinMap), { ssr: false, loading: () => <Skeleton className="h-80 rounded-frame" /> });

type Saved = { form: Partial<Form>; photos: string[] };
const store = {
  read(key: string): Saved | null { try { return JSON.parse(localStorage.getItem(key) ?? 'null'); } catch { return null; } },
  write(key: string, v: Saved | null) { try { if (v) localStorage.setItem(key, JSON.stringify(v)); else localStorage.removeItem(key); } catch { /* joy yo'q yoki taqiqlangan: forma baribir ishlaydi */ } },
};

const Section = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section id={`s-${id}`} aria-labelledby={`h-${id}`} className="grid scroll-mt-16 gap-5 border-t py-8 first:border-t-0 first:pt-0"><h2 id={`h-${id}`} className="text-2xl">{title}</h2>{children}</section>
);
/** To'ldirilgan qism — yongan deraza. */
const Pane = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 16 20" width="16" height="20" aria-hidden className="shrink-0"><rect width="16" height="20" rx="2" className={`transition-[fill] duration-200 ${on ? 'fill-lit-strong' : 'fill-line'}`} /><path d="M7.25 0h1.5v20h-1.5zM0 7h16v1.5H0z" className="fill-surface" /></svg>
);

export function ListingForm({ me, listing }: { me: Pick<Me, 'id' | 'phone' | 'role'>; listing?: Listing }) {
  const locale = useLocale(), t = sell[locale], c = common[locale], geo = useGeo(), router = useRouter(), toast = useToast();
  const [form, setForm] = useState<Form>(() => (listing ? fromListing(listing) : blank(me)));
  const [photos, setPhotos] = useState<Photo[]>(() => (listing?.photos ?? []).map(uploaded));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<'draft' | 'send' | null>(null), [limit, setLimit] = useState(false);
  const [restored, setRestored] = useState(false), [clearing, setClearing] = useState(false), [oldPhone, setOldPhone] = useState<string>();
  const root = useRef<HTMLFormElement>(null), touched = useRef(false);
  const key = `darcha:post:${me.id}`, urls = photos.flatMap((p) => p.url ?? []);

  useEffect(() => {
    if (listing) { // aloqa raqami Listing'da yo'q; egasiga shu yo'l bilan ochiladi va qiziqish sifatida sanalmaydi
      api<{ phone: string }>(`/listings/${listing.id}/phone`, { method: 'POST' }).then(({ phone }) => {
        const d = phoneDigits(phone);
        setOldPhone(d); setForm((f) => ({ ...f, contactPhone: f.contactPhone ?? d }));
      }).catch(() => {}); // ochilmasa, raqam yuborilmaydi va o'zgarmay qoladi
      return;
    }
    const saved = store.read(key);
    if (!saved) return;
    setForm((f) => ({ ...f, ...saved.form })); setPhotos((saved.photos ?? []).map(uploaded)); setRestored(true);
  }, []);
  useEffect(() => { if (!listing && touched.current) store.write(key, { form, photos: urls }); }, [form, photos]);
  useEffect(() => {
    if (!Object.keys(errors).length) return;
    const el = root.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
    if (el) el.focus(); else toast.fail(new ApiFail(422, {}));
  }, [busy]); // errors emas: xato bittalab o'chganda fokus yozilayotgan maydondan ketib qolmasin

  const drop = (...names: string[]) => setErrors((e) => (names.some((k) => k in e) ? Object.fromEntries(Object.entries(e).filter(([k]) => !names.includes(k))) : e));
  const set = (patch: Partial<Form>) => { touched.current = true; setForm((f) => ({ ...f, ...patch })); drop(...Object.keys(patch)); };
  const changePhotos = (next: SetStateAction<Photo[]>) => { touched.current = true; setPhotos(next); drop('photos'); };
  function clear() {
    touched.current = false; store.write(key, null);
    setForm(blank(me)); setPhotos([]); setErrors({}); setRestored(false); setClearing(false);
  }

  const body = toInput(form, urls);
  if (listing && form.contactPhone === oldPhone) body.contactPhone = undefined; // tegilmagan raqam o'zgarish deb sanalmasin
  const [original] = useState(() => JSON.stringify(body));
  const draftable = !listing || listing.status === 'draft', same = !draftable && JSON.stringify(body) === original;
  const blocked = photos.some((p) => p.state === 'fail') ? t.photos.broken : photos.some((p) => p.state !== 'done') ? t.photos.uploading : same ? t.side.same : null;

  async function send(kind: 'draft' | 'send') {
    if (busy) return; // Enter ikki marta bosilsa, ikkita e'lon ochilmasin
    const draft = kind === 'draft';
    setBusy(kind); setErrors({});
    try {
      if (listing) await api(`/listings/${listing.id}`, { method: 'PATCH', body: draftable ? { ...body, draft } : body });
      else { await api<Listing>('/listings', { body: { ...body, draft } }); store.write(key, null); }
      toast.ok(draft ? t.toast.drafted : draftable || listing?.status === 'rejected' ? t.toast.sent : t.toast.saved);
      router.push(href(locale, '/account/listings')); // sahifa almashguncha tugma band turadi
      router.refresh();
    } catch (e) {
      setBusy(null);
      const fields = e instanceof ApiFail ? Object.keys(e.fields).map((k) => k.split('.')[0]!) : [];
      if (fields.length) setErrors(Object.fromEntries(fields.map((k) => [k, (t.err as Record<string, string>)[k] ?? (k === 'contactPhone' ? 'phone' : 'invalid')])));
      else if (e instanceof ApiFail && e.code === 'listing_limit') setLimit(true);
      else if (e instanceof ApiFail && e.status === 401 && !listing) router.push(`${href(locale, '/login')}?next=/post`); // yozilgani brauzerda turibdi
      else toast.fail(e);
    }
  }

  const region = geo.find((r) => String(r.id) === form.regionId), district = region?.districts.find((d) => String(d.id) === form.districtId), center = district ?? region;
  const comma = (n: number) => (locale === 'en' ? String(n) : String(n).replace('.', ','));
  const sotix = form.type === 'land' && body.area ? t.f.sotix(comma(Math.round(body.area) / 100)) : '';
  const suggestion = center ? [t.noun(form.type, body.rooms ?? 0), sotix || (body.area && `${comma(body.area)} m²`), center.name].filter(Boolean).join(', ') : '';
  const place = usePlace(Number(form.regionId), body.districtId), facts = useFacts({ type: form.type, rooms: body.rooms, area: body.area, floor: body.floor, floors: body.floors });
  const number = (name: 'rooms' | 'floor' | 'floors', label: string, min: number, max: number) => has(form.type, name)
    && <Input type="number" inputMode="numeric" min={min} max={max} label={label} value={form[name]} error={errors[name]} onChange={(e) => set({ [name]: e.target.value })} />;
  const checks = [
    { title: t.side.need, items: [
      { to: 'place', label: t.side.place, on: !!region }, { to: 'price', label: t.side.price, on: !!body.price },
      { to: 'photos', label: t.side.photo, on: urls.length > 0 }, { to: 'text', label: t.side.title, on: body.title.length >= 5 }] },
    { title: t.side.nice, items: [
      { to: 'place', label: t.side.pin, on: form.lat != null }, { to: 'facts', label: t.side.area, on: !!body.area },
      { to: 'photos', label: t.side.photos5, on: urls.length >= 5 }, { to: 'text', label: t.side.text, on: body.description.length >= 80 }] },
  ];

  return (
    <form ref={root} noValidate onSubmit={(e) => e.preventDefault()} className="@container [&_[aria-invalid]]:scroll-mt-28">
      {restored && <div role="status" className="mb-6 flex flex-wrap items-center justify-between gap-x-4 rounded-control bg-sunken py-1 pl-4 pr-1"><p className="py-2">{t.restored}</p><Button kind="ghost" onClick={() => setClearing(true)}>{t.clear}</Button></div>}
      <div className="grid gap-x-10 gap-y-8 @3xl:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="min-w-0">
          <Section id="deal" title={t.section.deal}>
            <Choice legend={t.f.deal} hideLegend name="deal" value={form.deal} onChange={(deal) => set({ deal })} options={DEALS.map((value) => ({ value, label: t.deal[value] }))} />
            <Choice legend={t.f.type} name="type" value={form.type} onChange={(type) => set({ type })} options={PROPERTY_TYPES.map((value) => ({ value, label: c.type[value] }))} />
          </Section>

          <Section id="place" title={t.section.place}>
            <div className="grid gap-4 @md:grid-cols-2">
              <Select required label={t.f.region} value={form.regionId} error={errors.regionId} onChange={(e) => set({ regionId: e.target.value, districtId: '', lat: null, lng: null })}>
                <option value="">{t.f.choose}</option>{geo.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </Select>
              <Select label={t.f.district} value={form.districtId} error={errors.districtId} disabled={!region} onChange={(e) => set({ districtId: e.target.value, lat: null, lng: null })}>
                <option value="">{t.f.choose}</option>{region?.districts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </Select>
            </div>
            <Input label={t.f.address} hint={t.f.addressHint} maxLength={200} value={form.address} error={errors.address} onChange={(e) => set({ address: e.target.value })} />
            <div className="grid gap-2" role="group" aria-labelledby="map-label">
              <p id="map-label" className="text-sm font-medium text-ink-2">{t.map.label}</p>
              {center ? (
                <>
                  <PinMap lat={form.lat ?? center.lat} lng={form.lng ?? center.lng} onPick={(lat, lng) => set({ lat, lng })} className="h-80 rounded-frame" />
                  <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-4"><p role="status" className="text-sm text-ink-2">{form.lat == null ? t.map.unset : t.map.set}</p>{form.lat != null && <Button kind="ghost" onClick={() => set({ lat: null, lng: null })}>{t.map.clear}</Button>}</div>
                </>
              ) : <p className="rounded-frame bg-sunken p-5 text-ink-2">{t.map.first}</p>}
            </div>
          </Section>

          <Section id="facts" title={t.section.facts}>
            <div className="grid grid-cols-2 gap-4 @xl:grid-cols-4">
              <Input label={t.f.area} suffix="m²" inputMode="decimal" autoComplete="off" value={form.area} error={errors.area} hint={sotix || undefined}
                onChange={(e) => { const v = e.target.value.replace(/[^\d.,]/g, ''); if (/^\d{0,7}([.,]\d{0,2})?$/.test(v)) set({ area: v }); }} />
              {number('rooms', t.f.rooms, 1, 50)}
              {number('floor', t.f.floor, -2, 100)}
              {number('floors', form.type === 'house' ? t.f.storeys : t.f.floors, 1, 100)}
            </div>
            {has(form.type, 'condition') && (
              <Select label={t.f.condition} value={form.condition} error={errors.condition} onChange={(e) => set({ condition: e.target.value })} className="@md:max-w-xs">
                <option value="">{t.f.noCondition}</option>{CONDITIONS.map((x) => <option key={x} value={x}>{c.condition[x]}</option>)}
              </Select>
            )}
            <fieldset>
              <legend className="mb-1 text-sm font-medium text-ink-2">{t.f.amenities}</legend>
              <div className="grid grid-cols-2 gap-x-4 @xl:grid-cols-3">{amenitiesOf(form.type).map((a) => <Checkbox key={a} label={c.amenity[a]} checked={form.amenities.includes(a)} onChange={(e) => set({ amenities: e.target.checked ? [...form.amenities, a] : form.amenities.filter((x) => x !== a) })} />)}</div>
            </fieldset>
          </Section>

          <Section id="price" title={t.section.price}>
            <div className="grid gap-4 @md:grid-cols-[minmax(0,1fr)_auto]">
              <PriceInput required label={t.f.price[form.deal]} value={form.price} error={errors.price} suffix={form.currency === 'usd' ? '$' : c.sum} onValue={(v) => set({ price: v })}
                hint={form.currency === 'uzs' && Number(form.price) >= 1e6 ? priceShort(Number(form.price), form.currency, locale) : undefined} />
              <Choice legend={t.f.currency} name="currency" value={form.currency} onChange={(currency) => set({ currency })} options={[{ value: 'usd', label: '$' }, { value: 'uzs', label: c.sum }]} />
            </div>
            <div>
              {form.deal === 'sale' && <Checkbox label={t.f.mortgage} checked={form.mortgage} onChange={(e) => set({ mortgage: e.target.checked })} />}
              <Checkbox label={t.f.byOwner} checked={form.byOwner} onChange={(e) => set({ byOwner: e.target.checked })} />
            </div>
          </Section>

          <Section id="photos" title={t.section.photos}><PhotoUploader photos={photos} onChange={changePhotos} error={errors.photos} /></Section>

          <Section id="text" title={t.section.text}>
            <div className="grid gap-2">
              <Input required label={t.f.title} maxLength={120} value={form.title} error={errors.title} onChange={(e) => set({ title: e.target.value })} />
              {suggestion && suggestion !== form.title && <div className="flex flex-wrap items-center gap-x-3 text-ink-2"><p><span className="text-ink-3">{t.f.suggestion}:</span> {suggestion}</p><Button kind="ghost" className="text-anor-ink" onClick={() => set({ title: suggestion })}>{t.f.use}</Button></div>}
            </div>
            <Textarea label={t.f.description} hint={t.f.descriptionHint} rows={8} maxLength={5000} value={form.description} error={errors.description} onChange={(e) => set({ description: e.target.value })} />
          </Section>

          <Section id="contact" title={t.section.contact}>
            <PhoneInput label={t.f.phone} hint={t.f.phoneHint} value={form.contactPhone ?? ''} error={errors.contactPhone} onValue={(v) => set({ contactPhone: v })} className="@md:max-w-xs" />
          </Section>
        </div>

        <aside>
          <div className="grid grid-cols-1 gap-5 rounded-frame border bg-surface p-5 @3xl:sticky @3xl:top-20 @3xl:max-h-[calc(100dvh-6rem)] @3xl:overflow-y-auto">
            <div>
              <h2 className="mb-3 font-sans text-sm font-medium tracking-normal text-ink-3">{t.side.preview}</h2>
              {/* Qidiruvdagi ro'yxat qatori kabi: surat chapda, narx va sarlavha yonida. */}
              <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-3">
                {urls[0] ? <img src={thumb(urls[0])} alt="" className="aspect-[4/3] w-full rounded-pane object-cover" /> : <span className="aspect-[4/3] rounded-pane bg-sunken" />}
                <div className="grid min-w-0 gap-0.5">
                  <p className={body.price ? 'font-display text-lg font-semibold tracking-tight wrap-anywhere' : 'text-ink-3'}>{body.price ? price(body.price, form.currency, locale, form.deal) : t.side.noPrice}</p>
                  <p className={`truncate ${body.title ? 'font-medium' : 'text-ink-3'}`}>{body.title || t.side.noTitle}</p>
                  {facts && <p className="text-sm text-ink-2">{facts}</p>}{place && <p className="line-clamp-2 text-sm text-ink-3">{place}</p>}
                </div>
              </div>
            </div>
            <div className="grid gap-4 @sm:@max-3xl:grid-cols-2">
              {checks.map((g) => (
                <div key={g.title}>
                  <h3 className="mb-1 font-sans text-sm font-medium tracking-normal text-ink-3">{g.title}</h3>
                  <ul>{g.items.map((x) => <li key={x.label}><a href={`#s-${x.to}`} className={`flex min-h-11 items-center gap-3 rounded-control hover:text-anor-ink pointer-fine:min-h-8 ${x.on ? 'text-ink' : 'text-ink-2'}`}><Pane on={x.on} />{x.label}<span className="sr-only">, {x.on ? t.side.done : t.side.todo}</span></a></li>)}</ul>
                </div>
              ))}
            </div>
            <div className="grid gap-2.5">
              {Object.keys(errors).length > 0 && <p role="alert" className="rounded-control bg-err-soft px-3 py-2 text-sm text-err">{t.err.summary}</p>}
              <Button busy={busy === 'send'} disabled={!!blocked || busy === 'draft'} aria-describedby="send-note" onClick={() => send('send')}>{draftable ? t.side.send : t.side.save}</Button>
              {draftable && <Button kind="secondary" busy={busy === 'draft'} disabled={!!blocked || busy === 'send'} onClick={() => send('draft')}>{t.side.draft}</Button>}
              <p id="send-note" role="status" className="text-sm text-ink-3">{blocked ?? (listing ? draftable && t.side.note : `${t.side.note} ${t.side.keep}`)}</p>
            </div>
          </div>
        </aside>
      </div>
      <LimitDialog open={limit} onClose={() => setLimit(false)} />
      <Confirm open={clearing} title={t.clear} action={t.clear} danger onConfirm={clear} onClose={() => setClearing(false)}><p>{t.clearText}</p></Confirm>
    </form>
  );
}
