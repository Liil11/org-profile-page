import type { FeedItem as FeedItemType } from '../types/feed';
import { FeedItem } from './feedItem';

interface FeedListProps {
  items: FeedItemType[];
}

export function FeedList({ items }: FeedListProps) {
  if (items.length === 0) return <p>No items found.</p>;

  return (
    <ul style={{ listStyle: 'none', padding: 0 }}>
      {items.map((item) => (
        <FeedItem key={item.link} item={item} />
      ))}
    </ul>
  );
}