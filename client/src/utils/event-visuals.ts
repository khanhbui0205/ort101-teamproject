import type { EventCategory } from "../types/event";

const CATEGORY_COVERS: Record<EventCategory, string[]> = {
  Tech: [
    "/images/cat-tech.jpg",
    "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=900&q=80",
  ],
  Music: [
    "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=900&q=80",
  ],
  Sports: [
    "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=900&q=80",
  ],
  Volunteer: [
    "https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=80",
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=900&q=80",
  ],
  Academic: [
    "/images/cat-academic.jpg",
    "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80",
  ],
};

export function getEventCoverUrl(
  category: EventCategory,
  eventId: number,
  imageUrl?: string | null
): string {
  if (imageUrl && imageUrl.trim().length > 0) {
    return imageUrl.trim();
  }
  const pool = CATEGORY_COVERS[category] ?? CATEGORY_COVERS.Tech;
  return pool[Math.abs(eventId) % pool.length];
}

export function getCategoryBadgeClass(category: EventCategory): string {
  return `badge badge-${category.toLowerCase()}`;
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

