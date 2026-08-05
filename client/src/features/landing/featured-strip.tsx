import { Link } from 'react-router';

import { featuredProducts } from './data';
import { ProductCard } from './product-card';

export function FeaturedStrip(): React.JSX.Element {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
      <div className="mb-8 flex items-end justify-between gap-4 border-b border-border pb-4">
        <div>
          <p className="font-mono text-xs tracking-widest text-concrete uppercase">
            {String(featuredProducts.length).padStart(2, '0')} in the lineup
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            This week&rsquo;s pairs
          </h2>
        </div>
        <Link
          to="/shop"
          className="shrink-0 font-mono text-sm tracking-wide text-ink underline-offset-4 hover:underline"
        >
          View all →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
        {featuredProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
