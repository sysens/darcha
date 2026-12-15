import { blocks, type Inline, inline } from './content/md';
import { Link } from './link';

const Text = ({ nodes }: { nodes: Inline[] }) => nodes.map((n, i) => {
  if (typeof n === 'string') return n;
  const inner = <Text nodes={n.c} />;
  if (n.t === 'strong') return <strong key={i}>{inner}</strong>;
  if (n.t === 'em') return <em key={i}>{inner}</em>;
  return n.href.startsWith('/') ? <Link key={i} href={n.href}>{inner}</Link> : <a key={i} href={n.href} rel="noopener nofollow">{inner}</a>;
});

/** Maqola va shartlar matni. Faqat h2, h3, p, ul, ol, strong, em va xavfsiz havolalar; HTML matn bo'lib ko'rinadi. */
export function Markdown({ source }: { source: string }) {
  return (
    <div className="prose-darcha wrap-break-word">
      {blocks(source).map((b, i) => {
        if ('items' in b) { const List = b.t; return <List key={i}>{b.items.map((x, j) => <li key={j}><Text nodes={inline(x)} /></li>)}</List>; }
        const Tag = b.t;
        return <Tag key={i}><Text nodes={inline(b.text)} /></Tag>;
      })}
    </div>
  );
}
