import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import HeroBanner from '@/components/home/HeroBanner';
import CategorySection from '@/components/home/CategorySection';
import FeaturedProducts from '@/components/home/FeaturedProducts';
import WhyUs from '@/components/home/WhyUs';
import NewsletterSection from '@/components/home/NewsletterSection';
import { query } from '@/lib/db/connection';

async function getCategories() {
  try {
    return await query(
      `SELECT c.*, COUNT(p.id) as product_count FROM categories c
       LEFT JOIN products p ON c.id = p.category_id AND p.is_active = 1
       WHERE c.is_active = 1 GROUP BY c.id ORDER BY c.sort_order ASC`
    );
  } catch { return []; }
}

export default async function HomePage() {
  const categories = await getCategories();

  return (
    <>
      <Navbar />
      <main>
        <HeroBanner />
        <CategorySection categories={categories} />
        <FeaturedProducts />
        <WhyUs />
        <NewsletterSection />
      </main>
      <Footer />
    </>
  );
}
