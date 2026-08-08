import { Link } from 'react-router';

import { Button } from '@/components/ui/button';

const boxSpec: ReadonlyArray<{ label: string; value: string }> = [
  { label: 'Est.', value: '2026' },
  { label: 'Based', value: 'Everywhere' },
  { label: 'Ships', value: 'Worldwide' },
  { label: 'Drops', value: 'Weekly' },
];

const creed: ReadonlyArray<{ no: string; title: string; body: string }> = [
  {
    no: '01',
    title: 'The pair over the pitch',
    body: 'No hype tax, no manufactured scarcity. We stock shoes that hold up on real pavement and price them like we expect you to wear them out.',
  },
  {
    no: '02',
    title: 'Logged like the box',
    body: 'Every drop is catalogued the way a shoebox is labelled — style code, colorway, sizes, price. What you see on the label is what lands on your feet.',
  },
  {
    no: '03',
    title: 'Built to keep up',
    body: 'Fresh drops next to everyday classics. We chase the pair that fits your stride, not the one that trends for a weekend and cracks by winter.',
  },
];

export function AboutPage(): React.JSX.Element {
  return (
    <>
      {/* Hero — the About page framed as a shoebox lid */}
      <section className="border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8">
          <div className="kicks-rise">
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs tracking-widest text-concrete uppercase">
              <span className="text-ink">About</span>
              <span aria-hidden="true">/</span>
              <span>The label behind the drops</span>
            </p>

            <h1 className="mt-5 font-display text-5xl leading-[0.9] font-extrabold tracking-tight text-balance text-ink sm:text-6xl lg:text-7xl">
              We sell shoes,
              <br />
              not <span className="text-orange">hype</span>
            </h1>

            <p className="mt-6 max-w-md text-lg text-pretty text-ink/70">
              Kicks started with one frustration — great sneakers buried under markups and marketing.
              So we built a shop that reads like the box label: honest specs, fair prices, and pairs
              made to log real miles.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="rounded-none px-7 font-mono text-sm tracking-wide">
                <Link to="/shop">Shop the drop</Link>
              </Button>
              <Link
                to="/"
                className="font-mono text-sm tracking-wide text-ink underline-offset-4 hover:underline"
              >
                Back home →
              </Link>
            </div>
          </div>

          {/* Right: the shoebox label as the brand's own spec tag */}
          <div className="relative">
            <div className="relative aspect-[5/4] overflow-hidden rounded-md bg-orange">
              <span
                aria-hidden="true"
                className="absolute top-4 left-4 font-display text-6xl leading-none font-black text-white/15 select-none sm:text-7xl"
              >
                KX
              </span>
              <div className="absolute inset-0 grid place-items-center p-8">
                <p className="text-center font-display text-4xl leading-[0.95] font-black text-white sm:text-5xl">
                  Lace up.
                  <br />
                  Keep up.
                </p>
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-ink/15 pt-3 font-mono text-xs sm:grid-cols-4">
              {boxSpec.map((spec) => (
                <div key={spec.label} className="flex items-center gap-2">
                  <dt className="text-concrete">{spec.label}</dt>
                  <dd className="text-ink">{spec.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Creed — numbered because these are the three things we actually stand on */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:py-20">
        <h2 className="font-mono text-xs tracking-widest text-concrete uppercase">What we stand on</h2>
        <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-border bg-border sm:grid-cols-3">
          {creed.map((item) => (
            <article key={item.no} className="flex flex-col bg-paper p-6">
              <span
                aria-hidden="true"
                className="font-display text-3xl font-black text-orange"
              >
                {item.no}
              </span>
              <h3 className="mt-4 font-display text-xl font-bold text-ink">{item.title}</h3>
              <p className="mt-2 text-sm text-pretty text-ink/70">{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Closing call — quiet, on the dark box-ink field */}
      <section className="border-t border-border bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-14 sm:flex-row sm:items-center sm:justify-between sm:py-16">
          <p className="font-display text-3xl font-black tracking-tight text-balance sm:text-4xl">
            Find the pair that fits your stride.
          </p>
          <Button
            asChild
            size="lg"
            className="rounded-none bg-orange px-7 font-mono text-sm tracking-wide text-paper hover:bg-orange/90"
          >
            <Link to="/shop">Browse the shop</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
