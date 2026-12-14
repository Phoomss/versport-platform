import { NextRequest, NextResponse } from 'next/server';
import { apiTransportMode, internalApiOrigin } from '../../../../../transport-config.mjs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const FORWARDED_REQUEST_HEADERS = [
  'accept',
  'accept-language',
  'authorization',
  'content-type',
  'cookie',
  'idempotency-key',
  'origin',
  'user-agent',
  'x-csrf-token',
  'x-forwarded-for',
  'x-request-id',
] as const;

const FORWARDED_RESPONSE_HEADERS = [
  'cache-control',
  'content-type',
  'pragma',
  'retry-after',
  'vary',
  'x-request-id',
] as const;

function resolveUpstreamOrigin(): string | null {
  try {
    if (
      apiTransportMode(process.env.NEXT_PUBLIC_VERSPORT_TRANSPORT, process.env.NODE_ENV) !== 'real'
    ) {
      return null;
    }
    const configured = process.env.VERSPORT_API_INTERNAL_ORIGIN;
    if (!configured) return null;
    return internalApiOrigin(configured, process.env.NODE_ENV);
  } catch {
    return null;
  }
}

function validateSegments(segments: string[]): string | null {
  if (segments.length === 0) return null;
  for (const segment of segments) {
    if (
      !segment ||
      segment === '.' ||
      segment === '..' ||
      segment.includes('/') ||
      segment.includes('\\') ||
      /[\r\n\0]/.test(segment)
    ) {
      return null;
    }
  }
  return segments.map((segment) => encodeURIComponent(segment)).join('/');
}

async function proxyToApi(
  request: NextRequest,
  context: { params: { path: string[] } },
): Promise<NextResponse> {
  const origin = resolveUpstreamOrigin();
  if (!origin) {
    return new NextResponse(null, { status: 404 });
  }

  const encodedPath = validateSegments(context.params.path ?? []);
  if (!encodedPath) {
    return new NextResponse(null, { status: 400 });
  }

  const targetUrl = `${origin}/api/v1/${encodedPath}${request.nextUrl.search}`;
  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value !== null) {
      headers.set(name, value);
    }
  }

  const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
  const body = hasBody ? await request.arrayBuffer() : undefined;

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body: body && body.byteLength > 0 ? body : undefined,
      cache: 'no-store',
      redirect: 'manual',
    });
  } catch {
    return NextResponse.json(
      {
        error: {
          code: 'SERVICE_UNAVAILABLE',
          message: 'Upstream API service is unavailable',
          details: [],
          request_id: request.headers.get('x-request-id') ?? 'proxy-error',
          timestamp: new Date().toISOString(),
        },
      },
      { status: 502, headers: { 'Cache-Control': 'private, no-store' } },
    );
  }

  const responseHeaders = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value !== null) {
      responseHeaders.set(name, value);
    }
  }

  const getSetCookie = (upstream.headers as Headers & { getSetCookie?: () => string[] })
    .getSetCookie;
  const setCookies = typeof getSetCookie === 'function' ? getSetCookie.call(upstream.headers) : [];
  if (setCookies.length > 0) {
    for (const cookie of setCookies) {
      responseHeaders.append('set-cookie', cookie);
    }
  } else {
    const singleCookie = upstream.headers.get('set-cookie');
    if (singleCookie) {
      responseHeaders.append('set-cookie', singleCookie);
    }
  }

  if (
    request.method === 'HEAD' ||
    upstream.status === 204 ||
    upstream.status === 205 ||
    upstream.status === 304
  ) {
    return new NextResponse(null, { status: upstream.status, headers: responseHeaders });
  }

  const responseBody = await upstream.arrayBuffer();
  return new NextResponse(responseBody, { status: upstream.status, headers: responseHeaders });
}

export const GET = proxyToApi;
export const HEAD = proxyToApi;
export const POST = proxyToApi;
export const PUT = proxyToApi;
export const PATCH = proxyToApi;
export const DELETE = proxyToApi;
