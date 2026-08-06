// Seeds the Product collection with a spread of catalog items across every category,
// enough to exercise the paginated listing (2 pages at the default limit of 12) and
// the sold-out variant state. Run with: npm run seed:products --workspace=@kicks/server
//
// Destructive: it clears the collection first, so it's a dev/reset tool, not a migration.
import { connectToDatabase, disconnectFromDatabase } from '../config/db.js';
import { Product, type ProductDocument } from '../models/product.js';

// A stock spread across US sizes 7–12; a couple of entries are sold out (stock 0) so the
// card's "available sizes" state is exercised.
function variants(soldOut: number[] = []): ProductDocument['variants'] {
  const sizes = [7, 8, 9, 10, 11, 12];
  return sizes.map((size) => ({
    size,
    stock: soldOut.includes(size) ? 0 : Math.floor(Math.random() * 8) + 3,
  }));
}

const img = (id: string): string =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=80`;

const products: ProductDocument[] = [
  // Running
  {
    name: 'Air Rift Runner',
    slug: 'air-rift-runner',
    price: 129,
    image: img('1542291026-7eec264c27ff'),
    swatch: 'from-zinc-200 to-zinc-400',
    styleCode: 'KX-142-GRY',
    colorway: 'Concrete / Bone',
    colorwayDots: ['#e6e2d6', '#8a867b', '#111114'],
    category: 'running',
    variants: variants([12]),
  },
  {
    name: 'Pace Tempo 5',
    slug: 'pace-tempo-5',
    price: 139,
    image: img('1595950653106-6c9ebd614d3a'),
    swatch: 'from-orange-200 to-rose-300',
    styleCode: 'KX-205-EMB',
    colorway: 'Ember / Rose',
    colorwayDots: ['#ffd7c2', '#ff521c', '#7a1f06'],
    category: 'running',
    variants: variants(),
  },
  {
    name: 'Featherlite Zoom',
    slug: 'featherlite-zoom',
    price: 149,
    image: img('1600185365483-26d7a4cc7519'),
    swatch: 'from-sky-200 to-indigo-300',
    styleCode: 'KX-118-SKY',
    colorway: 'Sky / Cobalt',
    colorwayDots: ['#cdd7ff', '#1b2fd4', '#0b1470'],
    category: 'running',
    variants: variants([7]),
  },
  {
    name: 'Marathon Flow',
    slug: 'marathon-flow',
    price: 119,
    image: img('1491553895911-0055eca6402d'),
    swatch: 'from-rose-200 to-orange-300',
    styleCode: 'KX-090-CRL',
    colorway: 'Coral / Slate',
    colorwayDots: ['#ffcabf', '#e8654a', '#2b2b2b'],
    category: 'running',
    variants: variants(),
  },

  // Lifestyle
  {
    name: 'Metro Knit Low',
    slug: 'metro-knit-low',
    price: 89,
    image: img('1549298916-b41d501d3772'),
    swatch: 'from-indigo-200 to-sky-300',
    styleCode: 'KX-058-COB',
    colorway: 'Sky / Cobalt',
    colorwayDots: ['#cdd7ff', '#1b2fd4', '#0b1470'],
    category: 'lifestyle',
    variants: variants(),
  },
  {
    name: 'Court Classic 77',
    slug: 'court-classic-77',
    price: 99,
    image: img('1600185365483-26d7a4cc7519'),
    swatch: 'from-orange-200 to-rose-300',
    styleCode: 'KX-077-ORG',
    colorway: 'Ember / Rose',
    colorwayDots: ['#ffd7c2', '#ff521c', '#7a1f06'],
    category: 'lifestyle',
    variants: variants([11, 12]),
  },
  {
    name: 'Boardwalk Canvas',
    slug: 'boardwalk-canvas',
    price: 79,
    image: img('1525966222134-fcfa99b8ae77'),
    swatch: 'from-stone-200 to-neutral-400',
    styleCode: 'KX-033-SND',
    colorway: 'Sand / Ink',
    colorwayDots: ['#efe6d5', '#b7a887', '#1c1c1c'],
    category: 'lifestyle',
    variants: variants(),
  },
  {
    name: 'Studio Suede Mid',
    slug: 'studio-suede-mid',
    price: 109,
    image: img('1560769629-975ec94e6a86'),
    swatch: 'from-amber-200 to-orange-300',
    styleCode: 'KX-061-TAN',
    colorway: 'Tan / Rust',
    colorwayDots: ['#f2d9b0', '#c67b3d', '#5a2f16'],
    category: 'lifestyle',
    variants: variants([7, 8]),
  },

  // Basketball
  {
    name: 'Rim Rocker High',
    slug: 'rim-rocker-high',
    price: 159,
    image: img('1552346154-21d32810aba3'),
    swatch: 'from-amber-200 to-yellow-400',
    styleCode: 'KX-301-GLD',
    colorway: 'Gold / Black',
    colorwayDots: ['#ffe9a8', '#e0a516', '#141414'],
    category: 'basketball',
    variants: variants(),
  },
  {
    name: 'Fastbreak Pro',
    slug: 'fastbreak-pro',
    price: 169,
    image: img('1514989940723-e8e51635b782'),
    swatch: 'from-red-200 to-rose-400',
    styleCode: 'KX-312-RED',
    colorway: 'Red / Bone',
    colorwayDots: ['#ffd0cc', '#e23b2e', '#20140f'],
    category: 'basketball',
    variants: variants([9]),
  },
  {
    name: 'Crossover Elite',
    slug: 'crossover-elite',
    price: 179,
    image: img('1600269452121-4f2416e55c28'),
    swatch: 'from-purple-200 to-indigo-400',
    styleCode: 'KX-320-PUR',
    colorway: 'Violet / Ink',
    colorwayDots: ['#e2d3ff', '#7a3fd4', '#160b2e'],
    category: 'basketball',
    variants: variants(),
  },
  {
    name: 'Dunk Zone 2K',
    slug: 'dunk-zone-2k',
    price: 149,
    image: img('1518002171953-a080ee817e1f'),
    swatch: 'from-emerald-200 to-teal-400',
    styleCode: 'KX-328-TEA',
    colorway: 'Teal / Lime',
    colorwayDots: ['#bff0e2', '#1fae8f', '#0c3d33'],
    category: 'basketball',
    variants: variants([12]),
  },

  // Trail
  {
    name: 'Trail Blaze GTX',
    slug: 'trail-blaze-gtx',
    price: 159,
    image: img('1608231387042-66d1773070a5'),
    swatch: 'from-emerald-200 to-teal-400',
    styleCode: 'KX-311-TEA',
    colorway: 'Moss / Teal',
    colorwayDots: ['#bfe6d8', '#2f9e86', '#0f3d35'],
    category: 'trail',
    variants: variants(),
  },
  {
    name: 'Summit Grip AT',
    slug: 'summit-grip-at',
    price: 169,
    image: img('1606107557195-0e29a4b5b4aa'),
    swatch: 'from-emerald-200 to-green-400',
    styleCode: 'KX-345-GRN',
    colorway: 'Pine / Ash',
    colorwayDots: ['#cfe8cf', '#3f8f4f', '#17301b'],
    category: 'trail',
    variants: variants([7, 12]),
  },
  {
    name: 'Ridge Runner Mid',
    slug: 'ridge-runner-mid',
    price: 149,
    image: img('1520639888713-7851133b1ed0'),
    swatch: 'from-lime-200 to-emerald-300',
    styleCode: 'KX-350-LIM',
    colorway: 'Lichen / Bark',
    colorwayDots: ['#e4f0c0', '#8faa4c', '#3a2e1c'],
    category: 'trail',
    variants: variants(),
  },
  {
    name: 'Canyon Trek Waterproof',
    slug: 'canyon-trek-waterproof',
    price: 189,
    image: img('1533681475382-3c8a55d0a4d5'),
    swatch: 'from-amber-200 to-yellow-400',
    styleCode: 'KX-360-CLY',
    colorway: 'Clay / Slate',
    colorwayDots: ['#f0dcb8', '#c08a4a', '#2b2b2b'],
    category: 'trail',
    variants: variants([10]),
  },
];

async function seed(): Promise<void> {
  await connectToDatabase();
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} products.`);
  await disconnectFromDatabase();
}

seed().catch((error: unknown) => {
  console.error('Failed to seed products:', error);
  process.exit(1);
});
