import * as Sentry from '@sentry/nestjs';
import { redactObsUrl } from './obs-redaction';

let sentryInitialized = false;

/**
 * Optional Sentry Error Tracking Bootstrap (NFR-11, DEC-TECH-006).
 * Activates only when `SENTRY_DSN` is configured and strips sensitive headers before transmission.
 */
export function initSentryIfConfigured(): boolean {
  const dsn = process.env.SENTRY_DSN?.trim();
  if (!dsn || sentryInitialized) {
    return false;
  }

  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV ?? 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    beforeSend: sanitizeEvent,
    beforeSendTransaction: sanitizeEvent,
    beforeBreadcrumb(crumb) {
      if (typeof crumb.data?.url === 'string') crumb.data.url = redactObsUrl(crumb.data.url);
      return crumb;
    },
  });

  sentryInitialized = true;
  return true;
}

function sanitizeEvent<T extends Sentry.Event>(event: T): T {
  if (event.request?.url) event.request.url = redactObsUrl(event.request.url);
  if (event.transaction) event.transaction = redactObsUrl(event.transaction);
  if (event.request?.headers) {
    delete event.request.headers.authorization;
    delete event.request.headers.cookie;
    delete event.request.headers['x-csrf-token'];
    if (event.request.headers.referer) {
      event.request.headers.referer = redactObsUrl(event.request.headers.referer);
    }
  }
  for (const span of event.spans ?? []) {
    if (span.description) span.description = redactObsUrl(span.description);
    for (const [key, value] of Object.entries(span.data ?? {})) {
      if (span.data && typeof value === 'string') span.data[key] = redactObsUrl(value);
    }
  }
  return event;
}
