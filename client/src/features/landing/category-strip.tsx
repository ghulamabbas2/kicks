import { categories } from './data';
import { CategoryCard } from './category-card';

export function CategoryStrip(): React.JSX.Element {
  return (
    <section className="border-t border-border bg-secondary/50">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="mb-8 border-b border-border pb-4">
          <p className="font-mono text-xs tracking-widest text-concrete uppercase">By use</p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Shop by category
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard key={category.slug} category={category} />
          ))}
        </div>
      </div>
    </section>
  );
}
