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
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

// Shared alternate-angle shots reused across products so the detail gallery has a
// thumbnail strip in dev. The product's own hero image always leads.
const GALLERY_EXTRAS = ['1600185365483-26d7a4cc7519', '1465453869711-7e174808ace9'];

function gallery(heroId: string): string[] {
  return [img(heroId), ...GALLERY_EXTRAS.map(img)];
}

const products: ProductDocument[] = [
  // Running
  {
    name: 'Air Rift Runner',
    slug: 'air-rift-runner',
    description:
      'A daily trainer built for the long haul. A breathable engineered-mesh upper sits over a responsive foam midsole, with a segmented outsole that flexes where your foot does. Concrete-grey through and through, bone accents at the heel.',
    price: 129,
    image: img('1542291026-7eec264c27ff'),
    images: gallery('1542291026-7eec264c27ff'),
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
    description:
      'The tempo-day specialist. A carbon-infused plate snaps you through toe-off while a lightweight ember-orange upper keeps things cool over the miles. Made for the run where you find out what you have left.',
    price: 139,
    image: img('1595950653106-6c9ebd614d3a'),
    images: gallery('1595950653106-6c9ebd614d3a'),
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
    description:
      'Our lightest ride yet. Zoned mesh strips grams without giving up structure, and a low-profile foam unit keeps you close to the road. Sky blue with a cobalt heel clip.',
    price: 149,
    image: img('1600185365483-26d7a4cc7519'),
    images: gallery('1600185365483-26d7a4cc7519'),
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
    description:
      'Cushioned for distance, tuned for rhythm. A tall, soft midsole soaks up the pounding while a rocker geometry keeps you rolling forward mile after mile. Coral upper, slate cage.',
    price: 119,
    image: img('1491553895911-0055eca6402d'),
    images: gallery('1491553895911-0055eca6402d'),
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
    description:
      'An everyday low-top that reads as clean as it feels. A one-piece knit upper wraps the foot like a sock over a cupsole with just enough bounce for all-day city miles.',
    price: 89,
    image: img('1549298916-b41d501d3772'),
    images: gallery('1549298916-b41d501d3772'),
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
    description:
      'A tennis silhouette pulled straight from the archive. Full-grain leather, a low stitched foxing, and a vintage-cream sole. Wears in, never out.',
    price: 99,
    image: img('1600185365483-26d7a4cc7519'),
    images: gallery('1600185365483-26d7a4cc7519'),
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
    description:
      'A summer staple. Washed cotton canvas over a vulcanized rubber sole, built to be worn barefoot and beat up. Sand upper, ink laces.',
    price: 79,
    image: img('1525966222134-fcfa99b8ae77'),
    images: gallery('1525966222134-fcfa99b8ae77'),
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
    description:
      'A mid-top with a soft touch. Brushed suede panels, a padded collar, and a gum-tan sole that warms up the whole look. Rust accents at the eyestay.',
    price: 109,
    image: img('1560769629-975ec94e6a86'),
    images: gallery('1560769629-975ec94e6a86'),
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
    description:
      'A high-top for players who live above the rim. A locked-in ankle collar, a full-length cushioned unit, and a herringbone outsole that bites the hardwood. Gold on black.',
    price: 159,
    image: img('1552346154-21d32810aba3'),
    images: gallery('1552346154-21d32810aba3'),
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
    description:
      'Built for the transition game. Low and light with a wide base for hard cuts, and a TPU shank that holds up under quick change of direction. Red upper, bone midsole.',
    price: 169,
    image: img('1514989940723-e8e51635b782'),
    images: gallery('1514989940723-e8e51635b782'),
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
    description:
      'A guard shoe tuned for the handle. Responsive forefoot cushioning, a containment cage for lateral moves, and a grippy outsole that lets you stop on a dime. Violet fading to ink.',
    price: 179,
    image: img('1600269452121-4f2416e55c28'),
    images: gallery('1600269452121-4f2416e55c28'),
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
    description:
      'Bold from the tip-off. A chunky retro sole, a padded tongue, and a teal-and-lime block that stands out on any court. As much a statement as a shoe.',
    price: 149,
    image: img('1518002171953-a080ee817e1f'),
    images: gallery('1518002171953-a080ee817e1f'),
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
    description:
      'A waterproof trail runner for the days the sky opens up. A sealed membrane keeps the wet out while an aggressive lugged outsole digs into mud and loose rock. Moss green, teal laces.',
    price: 159,
    image: img('1608231387042-66d1773070a5'),
    images: gallery('1608231387042-66d1773070a5'),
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
    description:
      'An all-terrain shoe with a rock plate underfoot to blunt the sharp stuff. A reinforced toe cap and sticky rubber compound keep you sure over scree and slab. Pine upper, ash cage.',
    price: 169,
    image: img('1606107557195-0e29a4b5b4aa'),
    images: gallery('1606107557195-0e29a4b5b4aa'),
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
    description:
      'A mid-cut hiker that moves like a trainer. Ankle support for the descents, a cushioned ride for the miles between, and a lichen-green upper that disappears into the treeline.',
    price: 149,
    image: img('1520639888713-7851133b1ed0'),
    images: gallery('1520639888713-7851133b1ed0'),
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
    description:
      'The pack-mile workhorse. A waterproof shell, a supportive midsole for loaded days, and a deep-lug outsole that holds a line on the steep stuff. Clay upper, slate detailing.',
    price: 189,
    image: img('1533681475382-3c8a55d0a4d5'),
    images: gallery('1533681475382-3c8a55d0a4d5'),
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
