import { Link } from 'react-router';

import { cn } from '@/lib/utils';

import { type Category } from './data';

type CategoryCardProps = {
  category: Category;
};

export function CategoryCard({ category }: CategoryCardProps): React.JSX.Element {
  return (
    <Link
      to={`/shop?category=${category.slug}`}
      className="group relative flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
    >
      <div
        className={cn('absolute inset-0 bg-gradient-to-br', category.swatch)}
        aria-hidden="true"
      />
      <img
        src={category.image}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent"
        aria-hidden="true"
      />
      <div className="relative flex items-end justify-between gap-2 p-4">
        <span className="font-display text-2xl font-extrabold tracking-tight text-paper sm:text-3xl">
          {category.name}
        </span>
        <span className="font-mono text-xs tracking-widest text-orange uppercase opacity-0 transition-opacity group-hover:opacity-100">
          Shop →
        </span>
      </div>
    </Link>
  );
}
