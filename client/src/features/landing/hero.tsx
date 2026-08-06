import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

import { dropTicker, formatPrice, heroDrop } from './data';

export function Hero(): React.JSX.Element {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8">
        {/* Left: the pitch */}
        <div className="kicks-rise">
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tracking-widest text-concrete uppercase">
            <span className="text-ink">Drop 07</span>
            <span aria-hidden="true">/</span>
            <span>Week of Aug 4</span>
            <span aria-hidden="true">/</span>
            <span>In stock now</span>
          </p>

          <h1 className="mt-5 font-display text-5xl leading-[0.9] font-extrabold tracking-tight text-balance text-ink sm:text-6xl lg:text-7xl">
            Kicks that
            <br />
            keep <span className="text-orange">up</span> with you
          </h1>

          <p className="mt-6 max-w-md text-lg text-pretty text-ink/70">
            Fresh drops and everyday classics, logged like the box label. Find the pair that fits
            your stride — then lace up.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild size="lg" className="rounded-none px-7 font-mono text-sm tracking-wide">
              <Link to="/shop">Shop the drop</Link>
            </Button>
            <Link
              to="/shop"
              className="font-mono text-sm tracking-wide text-ink underline-offset-4 hover:underline"
            >
              Browse all →
            </Link>
          </div>
        </div>

        {/* Right: the headline shoe on its shoebox-orange field */}
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-orange sm:aspect-[5/4] lg:aspect-[4/5]">
            <span
              aria-hidden="true"
              className="absolute top-4 left-4 font-display text-6xl leading-none font-black text-white/15 select-none sm:text-7xl"
            >
              07
            </span>
            <img
              src={heroDrop.image}
              alt={`${heroDrop.name} in ${heroDrop.colorway}`}
              className="absolute inset-0 h-full w-full -rotate-6 scale-110 object-contain p-8 drop-shadow-2xl"
            />
          </div>

          {/* Spec tag — the shoebox label */}
          <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-ink/15 pt-3 font-mono text-xs">
            <div className="flex items-center gap-2">
              <dt className="text-concrete">Style</dt>
              <dd className="text-ink">{heroDrop.styleCode}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-concrete">Sizes</dt>
              <dd className="text-ink">{heroDrop.sizes}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-concrete">Color</dt>
              <dd className="text-ink">{heroDrop.colorway}</dd>
            </div>
            <div className="flex items-center gap-2">
              <dt className="text-concrete">Price</dt>
              <dd className="text-ink">{formatPrice(heroDrop.price)}</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Kinetic drop marquee */}
      <div className="overflow-hidden border-t border-border bg-ink py-3 text-paper">
        <div className="kicks-marquee-track" aria-hidden="true">
          {[0, 1].map((copy) => (
            <ul
              key={copy}
              className="flex items-center gap-8 pr-8 font-mono text-sm tracking-widest uppercase"
            >
              {dropTicker.map((label) => (
                <li key={`${copy}-${label}`} className="flex items-center gap-8">
                  <span className="text-orange">◆</span>
                  <span>{label}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
