import type { Route } from '../app.ts';
import { adminRoutes } from './admin.ts';
import { authRoutes } from './auth.ts';
import { contentRoutes } from './content.ts';
import { geoRoutes } from './geo.ts';
import { listingRoutes } from './listings.ts';
import { moneyRoutes } from './money.ts';
import { socialRoutes } from './social.ts';

export const routes: Route[] = [geoRoutes, authRoutes, listingRoutes, socialRoutes, moneyRoutes, contentRoutes, adminRoutes];
