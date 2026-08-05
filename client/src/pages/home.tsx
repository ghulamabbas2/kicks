import { CategoryStrip } from '@/features/landing/category-strip';
import { FeaturedStrip } from '@/features/landing/featured-strip';
import { Hero } from '@/features/landing/hero';

export function HomePage(): React.JSX.Element {
  return (
    <>
      <Hero />
      <FeaturedStrip />
      <CategoryStrip />
    </>
  );
}
