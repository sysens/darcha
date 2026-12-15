import type { District, Region } from '../../../shared/types.ts';
import type { Route } from '../app.ts';
import { l10n } from '../lib/http.ts';
import { usdRate } from '../lib/rate.ts';

export const geoRoutes: Route = (app, db) => {
  app.get('/api/geo', async (_req, reply): Promise<Region[]> => {
    const [regions, districts] = await Promise.all([
      db.query('select * from regions order by id'),
      db.query('select * from districts order by region_id, name_uz'),
    ]);
    reply.header('cache-control', 'public, max-age=3600');
    const ds = districts.rows.map((d): District => ({ id: d.id, regionId: d.region_id, slug: d.slug, name: l10n(d), lat: d.lat, lng: d.lng }));
    return regions.rows.map((r) => ({ id: r.id, slug: r.slug, name: l10n(r), lat: r.lat, lng: r.lng, districts: ds.filter((d) => d.regionId === r.id) }));
  });

  app.get('/api/rate', async () => ({ usd: await usdRate(db) }));
};
