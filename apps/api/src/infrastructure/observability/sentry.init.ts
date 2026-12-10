import * as Sentry from '@sentry/nestjs';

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
    beforeSend(event) {
      if (event.request?.headers) {
        delete event.request.headers.authorization;
        delete event.request.headers.cookie;
        delete event.request.headers['x-csrf-token'];
      }
      return event;
    },
  });

  sentryInitialized = true;
  return true;
}
