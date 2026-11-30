import type { FeedItem as FeedItemType } from '../types/feed';

interface FeedItemProps {
  item: FeedItemType;
}

export function FeedItem({ item }: FeedItemProps) {
  return (
    <li style={{ marginBottom: '1.25rem' }}>
      <a href={item.link} target="_blank" rel="noreferrer">
        <h3 style={{ margin: 0 }}>{item.title}</h3>
      </a>
      <small>{item.pubDate}</small>
      <p>{item.description.replace(/<[^>]+>/g, '').slice(0, 180)}…</p>
    </li>
  );
}