import { Fragment } from 'react';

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

export function NewsContent({ body, httpsOnly = false }: { body: string; httpsOnly?: boolean }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const line of body.split(/\r?\n/)) {
    const list = line.startsWith('- ');
    const previous = blocks.at(-1);
    if (previous?.list === list) previous.lines.push(list ? line.slice(2) : line);
    else blocks.push({ list, lines: [list ? line.slice(2) : line] });
  }
  return (
    <div className="vs-news-content">
      {blocks.map(({ list, lines }, index) =>
        list ? (
          <ul key={index}>
            {lines.map((line, i) => (
              <li key={i}>{inline(line, httpsOnly)}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className="vs-preserve vs-news-body">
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
