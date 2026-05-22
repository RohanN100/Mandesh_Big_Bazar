import Hero from '../components/Hero';
import Benefits from '../components/Benefits';
import Categories from '../components/Categories';
import FeaturedProducts from '../components/FeaturedProducts';

export default function Home() {
  return (
    <div className="space-y-0">
      <Hero />
      <Benefits />
      <div className="bg-white">
        <Categories />
      </div>
      <FeaturedProducts />
    </div>
  );
}
