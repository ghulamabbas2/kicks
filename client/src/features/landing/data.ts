// Static landing-page chrome.
//
// Products now come from the API (`GET /api/products`, see FeaturedStrip); the
// PublicProduct shape lives in `@kicks/shared`. What remains here is fixed editorial
// content that isn't backed by the catalog: the category taxonomy, the hero drop, and
// the drop ticker.

export type Category = {
  slug: string;
  name: string;
  /** Category image URL. */
  image: string;
  /** Tailwind gradient classes shown behind the image (loading / fallback). */
  swatch: string;
};

// Image URLs point at the Unsplash CDN (auto-formatted, cropped).
export const categories: Category[] = [
  {
    slug: 'running',
    name: 'Running',
    image:
      'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=600&q=80',
    swatch: 'from-rose-200 to-orange-300',
  },
  {
    slug: 'lifestyle',
    name: 'Lifestyle',
    image:
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=600&q=80',
    swatch: 'from-indigo-200 to-sky-300',
  },
  {
    slug: 'basketball',
    name: 'Basketball',
    image:
      'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&q=80',
    swatch: 'from-amber-200 to-yellow-400',
  },
  {
    slug: 'trail',
    name: 'Trail',
    image:
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=600&q=80',
    swatch: 'from-emerald-200 to-green-400',
  },
];

// The single shoe the hero leads with — the week's headline drop.
export const heroDrop = {
  name: 'Air Rift Runner',
  styleCode: 'KX-142-ORG',
  price: 129,
  colorway: 'Ember / Bone',
  sizes: 'US 4 – 14',
  image:
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1200&q=80',
} as const;

// Names scrolled across the drop marquee under the hero.
export const dropTicker: string[] = [
  'Air Rift Runner',
  'Court Classic 77',
  'Trail Blaze GTX',
  'Metro Knit Low',
  'Deadstock Fridays',
  'New This Week',
];

// Re-exported so existing landing imports keep working; the implementation now lives
// in a shared client util (also used by the catalog).
export { formatPrice } from '@/lib/format';
