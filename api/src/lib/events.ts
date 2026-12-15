import { EventEmitter } from 'node:events';
import type { NotificationType } from '../../../shared/types.ts';
import type { Q } from '../db.ts';

// shortcut: hodisalar bitta API nusxasi ichida tarqaladi; API bir nechta nusxada ishlasa, Postgres LISTEN/NOTIFY ga o'tkazing.
const bus = new EventEmitter().setMaxListeners(0);
export type UserEvent = 'message' | 'notification';

export const emit = (userId: number, event: UserEvent, data: unknown) => bus.emit(`u${userId}`, event, data);
export function subscribe(userId: number, fn: (event: UserEvent, data: unknown) => void) {
  bus.on(`u${userId}`, fn);
  return () => void bus.off(`u${userId}`, fn);
}

export async function notify(q: Q, userId: number, type: NotificationType, data: Record<string, unknown> = {}) {
  const { rows: [r] } = await q.query(
    'insert into notifications(user_id, type, data) values ($1,$2,$3) returning id, created_at', [userId, type, JSON.stringify(data)]);
  emit(userId, 'notification', { id: r!.id, type, data, readAt: null, createdAt: r!.created_at });
}
