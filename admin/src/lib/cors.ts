import { NextResponse } from 'next/server';

const PUBLIC_ORIGINS = [
  'https://primary-oil.com',
  'https://www.primary-oil.com',
  'https://api.primary-oil.com',
];

function allowedOrigins(): string[] {
  const raw = (process.env.CORS_ALLOWED_ORIGIN || '').trim();
  if (!raw) return PUBLIC_ORIGINS;
  if (raw === '*') return ['*'];
  const list = raw.split(',').map((item) => item.trim()).filter(Boolean);
  return list.length > 0 ? list : PUBLIC_ORIGINS;
}

export function getCorsHeaders(request?: Request): Record<string, string> {
  const allowed = allowedOrigins();
  const origin = request?.headers.get('origin') || '';
  const allow = allowed.includes('*') ? '*' : allowed.includes(origin) ? origin : allowed[0];
  const headers: Record<string, string> = {
    'Access-Control-Allow-Origin': allow,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  };
  if (allow !== '*') headers.Vary = 'Origin';
  return headers;
}

export function corsJson(data: unknown, init?: { status?: number; request?: Request }) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: getCorsHeaders(init?.request),
  });
}
