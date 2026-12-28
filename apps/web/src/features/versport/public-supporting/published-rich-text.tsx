import { createElement, type ReactNode } from 'react';
import { publicHttpsUrl } from './components';
import { NewsContent } from './news-content';

const allowed = new Set([
  'p',
  'br',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'ul',
  'ol',
  'li',
  'blockquote',
  'code',
  'pre',
]);
const discarded = new Set(['script', 'style', 'iframe', 'object', 'embed', 'template', 'noscript']);

function render(node: Node, depth: number, key: number): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE || depth >= 32) return null;
  const element = node as Element;
  const tag = element.localName;
  if (element.namespaceURI !== 'http://www.w3.org/1999/xhtml' || discarded.has(tag)) return null;
  const children = Array.from(element.childNodes, (child, index) =>
    render(child, depth + 1, index),
  );
  if (tag === 'br') return <br key={key} />;
  if (tag === 'a') {
    const href = publicHttpsUrl(element.getAttribute('href') ?? undefined);
    return href ? (
      <a key={key} href={href} referrerPolicy="no-referrer">
        {children}
      </a>
    ) : (
      <span key={key}>{children}</span>
    );
  }
  if (/^h[1-6]$/.test(tag))
    return (
      <p key={key}>
        <strong>{children}</strong>
      </p>
    );
  if (allowed.has(tag)) return createElement(tag, { key }, children);
  return createElement('span', { key }, children);
}

export function PublishedRichText({ body }: { body: string }) {
  if (typeof document === 'undefined' || !/<\/?[a-z][^>]*>/i.test(body)) {
    return <NewsContent body={body} httpsOnly />;
  }
  // A detached template is inert. Only allowlisted nodes are recreated as React elements.
  const template = document.createElement('template');
  template.innerHTML = body;
  return (
    <div className="space-y-3 leading-[1.85] text-foreground [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_a]:text-accent-foreground [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.9em]">
      {Array.from(template.content.childNodes, (node, index) => render(node, 0, index))}
    </div>
  );
}
