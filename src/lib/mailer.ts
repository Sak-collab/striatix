import { isDev, type Env } from '../env';

export interface Mail {
  to: string;
  subject: string;
  text: string;
  /** Optional designed version; `text` stays the fallback for clients that block HTML. */
  html?: string;
  /** Extra headers, e.g. List-Unsubscribe. */
  headers?: Record<string, string>;
}

export type Mailer = (env: Env, mail: Mail) => Promise<void>;

export class MailerNotConfigured extends Error {
  constructor(missing: string[]) {
    super(`Email is not configured: set ${missing.join(', ')}`);
    this.name = 'MailerNotConfigured';
  }
}

/** Mask an address for logs: "pe***@ex***.com". Never log a full address. */
export const maskEmail = (email: string) => {
  const [user = '', domain = ''] = email.split('@');
  const [host = '', ...rest] = domain.split('.');
  return `${user.slice(0, 2)}***@${host.slice(0, 2)}***.${rest.join('.')}`;
};

/**
 * Sends through Resend's HTTP API (https://resend.com/docs/api-reference/emails/send-email).
 * In development with no API key, the email is printed (masked recipient) instead of sent.
 */
export const resendMailer: Mailer = async (env, mail) => {
  const missing = (['EMAIL_PROVIDER_API_KEY', 'EMAIL_FROM'] as const).filter((k) => !env[k]);
  if (missing.length) {
    if (isDev(env)) {
      console.log(`[mailer:dev] to=${maskEmail(mail.to)} subject="${mail.subject}"\n${mail.text}`);
      return;
    }
    throw new MailerNotConfigured([...missing]);
  }
  const from = env.EMAIL_FROM_NAME ? `${env.EMAIL_FROM_NAME} <${env.EMAIL_FROM}>` : env.EMAIL_FROM!;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.EMAIL_PROVIDER_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: [mail.to],
      reply_to: env.EMAIL_REPLY_TO || undefined,
      subject: mail.subject,
      text: mail.text,
      html: mail.html,
      headers: mail.headers,
    }),
  });
  if (!res.ok) {
    // Resend error bodies don't contain the recipient; status + body is safe to log.
    throw new Error(`Resend responded ${res.status}: ${(await res.text()).slice(0, 300)}`);
  }
};

/* ───────── Templates. No health or benefit claims, per the compliance rule. ───────── */

const CONTACT = 'hello@striatix.com';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

/** Table layout and inline styles only: that is what Gmail, Outlook and Apple Mail all render. */
export function confirmationHtml(base: string, unsubscribeUrl: string, shareUrl: string): string {
  const b = esc(base), u = esc(unsubscribeUrl), r = esc(shareUrl);
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="dark"><title>You're on the Striatix waitlist</title></head>
<body style="margin:0;padding:0;background:#080C20">
<div style="display:none;max-height:0;overflow:hidden">Thanks for joining. One email when we launch, no more.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#080C20"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#0F1738;border-radius:20px;overflow:hidden">
<tr><td style="padding:26px 32px 0;font:600 13px/1 ${font};letter-spacing:.32em;color:#F4EFE6">STRIATIX</td></tr>
<tr><td style="padding:22px 0 0"><img src="${b}/email/welcome.jpg" width="600" alt="Striatix tubs in Mango and Watermelon" style="display:block;width:100%;height:auto;border:0"></td></tr>
<tr><td style="padding:30px 32px 6px;font:800 34px/1.1 ${font};letter-spacing:-.02em;color:#F4EFE6">You're on the list.<br><span style="color:#FFB43B">Thank you.</span></td></tr>
<tr><td style="padding:12px 32px 0;font:400 16px/1.6 ${font};color:#B9C0D4">Thanks for joining the Striatix waitlist. We'll email you the moment Striatix is available: one email, no more.</td></tr>
<tr><td style="padding:24px 32px 0"><table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding:9px 16px;border-radius:999px;background:#2A2113;font:600 13px/1 ${font};color:#FFB43B">&#9679;&nbsp; Mango</td><td width="10"></td>
<td style="padding:9px 16px;border-radius:999px;background:#2A1519;font:600 13px/1 ${font};color:#FF5A78">&#9679;&nbsp; Watermelon</td></tr></table></td></tr>
<tr><td style="padding:22px 32px 0;font:400 14px/1.6 ${font};color:#8E96B0">Seven actives, every dose printed on the label. 30 servings a tub, $1.67 a serving.</td></tr>
<tr><td style="padding:28px 32px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#1A2348;border-radius:14px"><tr><td style="padding:18px 20px;font:400 14px/1.6 ${font};color:#B9C0D4">
<span style="font:700 16px/1.4 ${font};color:#F4EFE6">Win a free tub on launch day</span><br>Share your link. Get 5 friends to join the waitlist through it and you're entered in our launch-day raffle for a free tub.<br>
<a href="${r}" style="font:600 15px/2 ${font};color:#FFB43B;word-break:break-all">${r}</a></td></tr></table></td></tr>
<tr><td style="padding:24px 32px 34px"><a href="${b}" style="display:inline-block;padding:14px 26px;border-radius:999px;background:#FFB43B;background-image:linear-gradient(90deg,#FFB43B,#FF8A1F 55%,#FF5A78);font:600 15px/1 ${font};color:#0B1440;text-decoration:none">See what's inside</a></td></tr>
</table>
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%"><tr><td style="padding:20px 32px;font:400 12px/1.6 ${font};color:#666F8C;text-align:center">
Striatix Supplements &middot; <a href="mailto:${CONTACT}" style="color:#8E96B0">${CONTACT}</a><br>
You got this because you joined the waitlist at striatix. <a href="${u}" style="color:#8E96B0">Unsubscribe</a></td></tr></table>
</td></tr></table></body></html>`;
}

export function confirmationEmail(to: string, unsubscribeUrl: string, shareUrl: string): Mail {
  return {
    to,
    subject: "You're on the Striatix waitlist",
    html: confirmationHtml(new URL(unsubscribeUrl).origin, unsubscribeUrl, shareUrl),
    text: [
      "You're on the list. Thank you.",
      '',
      "Thanks for joining the Striatix waitlist. We'll email you the moment Striatix is available — one email, no more.",
      '',
      'Two flavours: Mango and Watermelon.',
      '7-in-1 cognitive drink powder. 30 servings. Every dose printed on the label. $1.67 a serving.',
      '',
      "Win a free tub on launch day: get 5 friends to join the waitlist through your link and you're entered in our launch-day raffle.",
      shareUrl,
      '',
      '— Striatix Supplements',
      CONTACT,
      '',
      `Unsubscribe: ${unsubscribeUrl}`,
    ].join('\n'),
    headers: {
      'List-Unsubscribe': `<${unsubscribeUrl}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  };
}

export function rejoinEmail(to: string, url: string): Mail {
  return {
    to,
    subject: 'Rejoin the Striatix waitlist?',
    text: [
      'Someone (hopefully you) asked to put this address back on the Striatix waitlist.',
      '',
      `To rejoin, open: ${url}`,
      '',
      "If it wasn't you, ignore this email: you stay unsubscribed and won't hear from us again.",
      '',
      '— Striatix Supplements',
      CONTACT,
    ].join('\n'),
  };
}

export interface SignupRow {
  email: string;
  source: string | null;
  plan_interest: string | null;
  created_at: string;
}

export function formatWhen(iso: string, timeZone: string): string {
  try {
    const d = new Date(iso);
    const s = new Intl.DateTimeFormat('en-US', {
      timeZone,
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(d);
    return `${s} (${timeZone})`;
  } catch {
    return `${iso} (UTC)`;
  }
}

export function ownerNotification(to: string, rows: SignupRow[], total: number, timeZone: string): Mail {
  if (rows.length === 1) {
    const r = rows[0]!;
    return {
      to,
      subject: `New waitlist signup — ${r.plan_interest ?? 'no tier'}`,
      text: [
        `Email:   ${r.email}`,
        `Source:  ${r.source ?? 'section'}`,
        `Tier:    ${r.plan_interest ?? 'none'}`,
        `When:    ${formatWhen(r.created_at, timeZone)}`,
        `Total on list: ${total}`,
      ].join('\n'),
    };
  }
  return {
    to,
    subject: `${rows.length} new waitlist signups`,
    text: [
      `${rows.length} people joined the waitlist since the last update.`,
      '',
      ...rows.map((r) => `${formatWhen(r.created_at, timeZone)}  ${r.email}  tier=${r.plan_interest ?? 'none'}  source=${r.source ?? 'section'}`),
      '',
      `Total on list: ${total}`,
    ].join('\n'),
  };
}
