// Placeholder landing-page data.
//
// SEAM: this is temporary static data so the landing page can render before the
// products API exists. Replace `featuredProducts` with a fetch of the public
// `GET /api/products` endpoint (see docs/api.md) once it is built, and move the
// shared shapes into `@kicks/shared`. The component contracts below are kept
// intentionally small so that swap is mechanical.

export type Product = {
  id: string;
  name: string;
  /** Price in whole currency units (USD). */
  price: number;
  /** Product image URL. */
  image: string;
  /** Tailwind gradient classes shown behind the image (loading / fallback). */
  swatch: string;
  /** Sneaker style code, printed on the box label (e.g. "KX-142-ORG"). */
  styleCode: string;
  /** Human-readable colorway name (e.g. "Ember / Bone"). */
  colorway: string;
  /** Hex dots shown as the colorway swatch, ordered light → dark. */
  colorwayDots: [string, string, string];
};

export type Category = {
  slug: string;
  name: string;
  /** Category image URL. */
  image: string;
  /** Tailwind gradient classes shown behind the image (loading / fallback). */
  swatch: string;
};

// Image URLs point at the Unsplash CDN (auto-formatted, cropped). Swap alongside
// the data itself once products come from the API.
export const featuredProducts: Product[] = [
  {
    id: '1',
    name: 'Air Rift Runner',
    price: 129,
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    swatch: 'from-zinc-200 to-zinc-400',
    styleCode: 'KX-142-GRY',
    colorway: 'Concrete / Bone',
    colorwayDots: ['#e6e2d6', '#8a867b', '#111114'],
  },
  {
    id: '2',
    name: 'Court Classic 77',
    price: 99,
    image:
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?auto=format&fit=crop&w=600&q=80',
    swatch: 'from-orange-200 to-rose-300',
    styleCode: 'KX-077-ORG',
    colorway: 'Ember / Rose',
    colorwayDots: ['#ffd7c2', '#ff521c', '#7a1f06'],
  },
  {
    id: '3',
    name: 'Trail Blaze GTX',
    price: 159,
    image:
      'https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=600&q=80',
    swatch: 'from-emerald-200 to-teal-400',
    styleCode: 'KX-311-TEA',
    colorway: 'Moss / Teal',
    colorwayDots: ['#bfe6d8', '#2f9e86', '#0f3d35'],
  },
  {
    id: '4',
    name: 'Metro Knit Low',
    price: 89,
    image:
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80',
    swatch: 'from-sky-200 to-indigo-300',
    styleCode: 'KX-058-COB',
    colorway: 'Sky / Cobalt',
    colorwayDots: ['#cdd7ff', '#1b2fd4', '#0b1470'],
  },
];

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

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
  }).format(price);
}
