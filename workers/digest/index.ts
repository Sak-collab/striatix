// Optional cron worker: a sweep that retries owner notifications whose send failed
// (each signup already notifies immediately; see src/lib/notify.ts).
import type { Env } from '../../src/env';
import { resendMailer } from '../../src/lib/mailer';
import { notifyOwner } from '../../src/lib/notify';

export default {
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext) {
    ctx.waitUntil(
      notifyOwner(env, resendMailer, Date.now()).catch((err: Error) =>
        console.error(`[digest] failed: ${err.message}`),
      ),
    );
  },
} satisfies ExportedHandler<Env>;
