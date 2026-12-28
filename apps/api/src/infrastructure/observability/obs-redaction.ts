/** The OBS Browser Source URL contains a bearer credential in its path. */
export function redactObsUrl(value: string): string {
  return value.replace(/(\/obs\/overlay\/)[^/?#\s]+/gi, '$1[REDACTED]');
}
