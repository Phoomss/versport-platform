import { sanitizeRichHtml } from '@versport/shared';
import { createElement, Fragment, useEffect, useState, type ReactNode } from 'react';

// This editor format has explicit text and formatting tokens. Raw HTML is
// ordinary React text, including markup pasted into older news records.
function inline(text: string, httpsOnly: boolean) {
  return text
    .split(/(\*\*[^*\r\n]+\*\*|\*[^*\r\n]+\*|\[[^\]\r\n]{1,200}\]\(https?:\/\/[^\s)]{1,512}\))/g)
    .map((part, index) => {
      if (index % 2 === 0) return part;
      if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
      if (part.startsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
      const boundary = part.indexOf('](');
      const href = part.slice(boundary + 2, -1);
      try {
        const url = new URL(href);
        if (
          (url.protocol === 'https:' || (!httpsOnly && url.protocol === 'http:')) &&
          (!httpsOnly || (!url.username && !url.password))
        ) {
          return (
            <a key={index} href={url.href}>
              {part.slice(1, boundary)}
            </a>
          );
        }
      } catch {
        return part;
      }
      return part;
    });
}

const richTags = new Set([
  'p',
  'br',
  'hr',
  'b',
  'strong',
  'i',
  'em',
  'u',
  's',
  'ul',
  'ol',
  'li',
  'blockquote',
  'pre',
  'code',
  'h1',
  'h2',
  'h3',
  'h4',
  'a',
]);

function renderRichNodes(nodes: NodeListOf<ChildNode>, httpsOnly: boolean): ReactNode[] {
  return Array.from(nodes, (node, key) => {
    if (node.nodeType === Node.TEXT_NODE)
      return <Fragment key={key}>{inline(node.textContent ?? '', httpsOnly)}</Fragment>;
    if (node.nodeType !== Node.ELEMENT_NODE) return null;
    const element = node as Element;
    const tag = element.localName;
    const children = renderRichNodes(node.childNodes, httpsOnly);
    if (!richTags.has(tag)) return <Fragment key={key}>{children}</Fragment>;
    if (tag === 'br' || tag === 'hr') return createElement(tag, { key });
    if (tag !== 'a') return createElement(tag, { key }, children);
    const href = element.getAttribute('href');
    const label = element.textContent;
    return href && (httpsOnly ? /^https:\/\//i.test(href) : /^https?:\/\//i.test(href)) ? (
      <a key={key} href={href}>
        {label}
      </a>
    ) : (
      <Fragment key={key}>{label}</Fragment>
    );
  });
}

export function NewsContent({
  body,
  serviceHtml = false,
  draft = false,
  httpsOnly = false,
}: {
  body: string;
  serviceHtml?: boolean;
  draft?: boolean;
  httpsOnly?: boolean;
}) {
  const [rich, setRich] = useState<{ source: string; nodes: ReactNode[] }>();
  useEffect(() => {
    if (!serviceHtml || !/<\/?[a-z]/i.test(body)) return;
    const template = document.createElement('template');
    template.innerHTML = draft ? sanitizeRichHtml(body) : body;
    setRich({ source: body, nodes: renderRichNodes(template.content.childNodes, httpsOnly) });
  }, [body, draft, serviceHtml, httpsOnly]);

  const contentClass =
    'space-y-3 [&_ul]:list-disc [&_ul]:ps-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_a]:text-accent-foreground [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-border [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-muted [&_pre]:p-3 [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[0.9em]';

  if (serviceHtml && rich?.source === body)
    return <div className={contentClass}>{rich.nodes}</div>;
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const line of body.split(/\r?\n/)) {
    const list = line.startsWith('- ');
    const previous = blocks.at(-1);
    if (previous?.list === list) previous.lines.push(list ? line.slice(2) : line);
    else blocks.push({ list, lines: [list ? line.slice(2) : line] });
  }
  return (
    <div className={contentClass}>
      {blocks.map(({ list, lines }, index) =>
        list ? (
          <ul key={index}>
            {lines.map((line, i) => (
              <li key={i}>{inline(line, httpsOnly)}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="whitespace-pre-wrap leading-[2.1]">
            {lines.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && '\n'}
                {inline(line, httpsOnly)}
              </Fragment>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
