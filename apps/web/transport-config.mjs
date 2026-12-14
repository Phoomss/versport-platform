/** @param {string | undefined} configured @param {string | undefined} environment */
export function apiTransportMode(configured, environment) {
  if (configured === undefined) return environment === 'production' ? 'disabled' : 'mock';
  if (configured === 'real') return 'real';
  if (configured === 'mock' && environment !== 'production') return 'mock';
  throw new Error('Invalid NEXT_PUBLIC_VERSPORT_TRANSPORT');
}

/** @param {string | undefined} configured @param {string | undefined} environment */
export function internalApiOrigin(configured, environment) {
  // Match the checked-in Compose upstream and the documented local API listener.
  if (configured === 'http://api:4000') return configured;
  if (
    environment !== 'production' &&
    (configured === 'http://localhost:4000' || configured === 'http://127.0.0.1:4000')
  ) {
    return configured;
  }
  throw new Error('Invalid VERSPORT_API_INTERNAL_ORIGIN');
}
