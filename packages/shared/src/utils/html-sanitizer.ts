/**
 * Server-side HTML XSS Sanitizer for Rich-Text CMS fields (`news.content`, `sports.rules_content`).
 * Enforces a strict allowlist of safe formatting tags and attributes per NFR-03 & FR-02.1.
 */

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'h1',
  'h2',
  'h3',
  'h4',
  'blockquote',
  'a',
  'code',
  'pre',
  'hr',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
]);

const DANGEROUS_BLOCK_TAG_REGEX =
  /<\s*(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select|noscript)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;

const DANGEROUS_VOID_OR_UNCLOSED_REGEX =
  /<\s*\/?\s*(script|style|iframe|object|embed|svg|math|form|input|button|textarea|select|meta|link|base)\b[^>]*>/gi;

const HTML_COMMENT_REGEX = /<!--[\s\S]*?-->/g;
const GENERIC_TAG_REGEX = /<(\/?)([a-zA-Z0-9-]+)([^>]*)>/g;
const ATTRIBUTE_REGEX = /([a-zA-Z0-9:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function stripControlAndWhitespace(rawUrl: string): string {
  let result = '';
  for (let i = 0; i < rawUrl.length; i += 1) {
    const code = rawUrl.charCodeAt(i);
    if (code <= 32 || code === 127) {
      continue;
    }
    result += rawUrl[i];
  }
  return result.toLowerCase();
}

function isSafeHref(rawUrl: string): boolean {
  const normalized = stripControlAndWhitespace(rawUrl);
  return (
    normalized.startsWith('https://') ||
    normalized.startsWith('http://') ||
    normalized.startsWith('mailto:') ||
    normalized.startsWith('/') ||
    normalized.startsWith('#')
  );
}

function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Sanitizes rich-text HTML by stripping executable tags, event handlers, comments,
 * and unsafe URI schemes (`javascript:`, `data:`, `vbscript:`).
 */
export function sanitizeRichHtml(input: string): string {
  if (!input) return '';

  let sanitized = input
    .replace(HTML_COMMENT_REGEX, '')
    .replace(DANGEROUS_BLOCK_TAG_REGEX, '')
    .replace(DANGEROUS_VOID_OR_UNCLOSED_REGEX, '');

  sanitized = sanitized.replace(
    GENERIC_TAG_REGEX,
    (_fullMatch: string, closingSlash: string, rawTagName: string, rawAttrs: string) => {
      const tagName = rawTagName.toLowerCase();
      if (!ALLOWED_TAGS.has(tagName)) {
        return '';
      }

      if (closingSlash) {
        return `</${tagName}>`;
      }

      if (tagName === 'br' || tagName === 'hr') {
        return `<${tagName}>`;
      }

      if (tagName === 'a') {
        let safeHref: string | null = null;
        let match: RegExpExecArray | null;
        ATTRIBUTE_REGEX.lastIndex = 0;

        while ((match = ATTRIBUTE_REGEX.exec(rawAttrs)) !== null) {
          const attrName = (match[1] ?? '').toLowerCase();
          const attrVal = match[2] ?? match[3] ?? match[4] ?? '';
          if (attrName === 'href' && isSafeHref(attrVal)) {
            safeHref = attrVal.trim();
          }
        }

        if (!safeHref) {
          return '<a>';
        }
        return `<a href="${escapeAttribute(safeHref)}" rel="noopener noreferrer">`;
      }

      return `<${tagName}>`;
    },
  );

  return sanitized.trim();
}

/**
 * Strips all HTML tags and collapses whitespace into plain text.
 */
export function stripHtmlTags(input: string): string {
  if (!input) return '';
  return input
    .replace(DANGEROUS_BLOCK_TAG_REGEX, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
