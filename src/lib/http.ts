import { isDev, type Env } from '../env';

const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

/** True if the browser origin may call the API. No wildcard: the listed production origins, plus localhost in dev only. */
export function originAllowed(env: Env, origin: string | null): boolean {
  if (!origin) return false;
  // Comma-separated, so the pages.dev address and the custom domain can both be allowed.
  if (env.ALLOWED_ORIGIN?.split(',').some((o) => o.trim() === origin)) return true;
  return isDev(env) && LOCALHOST.test(origin);
}

export function corsHeaders(env: Env, request: Request): Record<string, string> {
  const origin = request.headers.get('Origin');
  if (!originAllowed(env, origin)) return {};
  return {
    'Access-Control-Allow-Origin': origin!,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '600',
    Vary: 'Origin',
  };
}

export function json(body: unknown, status: number, extra: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...extra },
  });
}

export function html(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
