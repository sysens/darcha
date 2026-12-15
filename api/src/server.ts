import { buildApp } from './app.ts';
import { createDb } from './db.ts';
import { env } from './env.ts';
import { startJobs } from './lib/jobs.ts';

const db = await createDb(env.databaseUrl);
const app = await buildApp(db, { logger: env.prod });
const stopJobs = startJobs(db);
await app.listen({ port: env.port, host: '0.0.0.0' });
console.log(`API: http://localhost:${env.port}`);

for (const sig of ['SIGINT', 'SIGTERM'] as const) process.once(sig, async () => {
  stopJobs();
  app.server.closeAllConnections(); // ochiq SSE ulanishlari to'xtashni ushlab turmasin
  await app.close();
  await db.close();
  process.exit(0);
});
