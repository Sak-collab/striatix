import type { Env } from '../env';
import { ownerNotification, type Mailer, type SignupRow } from './mailer';

/**
 * Emails the owner about every signup not yet covered by a notification, as one message
 * (one row gives the single-signup email; several give a digest).
 *
 * Runs on every signup, and from the optional cron worker as a sweep. Rows are claimed
 * atomically (one UPDATE ... RETURNING), so two concurrent calls never report the same
 * signup, and nothing is left waiting on a cron that may not be running. If the send
 * fails, the claim is released and the next call retries those rows.
 */
export async function notifyOwner(env: Env, mailer: Mailer, nowMs: number): Promise<number> {
  const db = env.DB;
  const to = env.NOTIFY_TO;
  if (!to) return 0;

  const claim = new Date(nowMs).toISOString();
  const claimed = await db
    .prepare(
      `UPDATE waitlist SET notified_at = ?1
       WHERE id IN (SELECT id FROM waitlist WHERE notified_at IS NULL ORDER BY id LIMIT 500)
       RETURNING id, email, source, plan_interest, created_at`,
    )
    .bind(claim)
    .all<SignupRow & { id: number }>();
  const rows = claimed.results.sort((a, b) => a.id - b.id);
  if (rows.length === 0) return 0;

  try {
    const total = await db.prepare('SELECT COUNT(*) AS n FROM waitlist WHERE unsubscribed = 0').first<{ n: number }>();
    await mailer(env, ownerNotification(to, rows, total?.n ?? rows.length, env.NOTIFY_TIMEZONE || 'UTC'));
  } catch (err) {
    // Range + claim value instead of an IN list: D1 caps a query at 100 bound parameters.
    await db
      .prepare('UPDATE waitlist SET notified_at = NULL WHERE notified_at = ?1 AND id BETWEEN ?2 AND ?3')
      .bind(claim, rows[0]!.id, rows[rows.length - 1]!.id)
      .run();
    throw err;
  }
  return rows.length;
}
