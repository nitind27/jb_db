'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';

const defaultCategories = [
  { name: 'Rings', slug: 'rings', image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&q=80', icon: '💍' },
  { name: 'Necklaces', slug: 'necklaces', image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=400&q=80', icon: '📿' },
  { name: 'Bracelets', slug: 'bracelets', image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=400&q=80', icon: '⌚' },
  { name: 'Earrings', slug: 'earrings', image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400&q=80', icon: '✨' },
  { name: 'Sets', slug: 'sets', image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400&q=80', icon: '👑' },
];

export default function CategorySection({ categories = [] }) {
  const cats = categories.length ? categories : defaultCategories;

  return (
    <section className="py-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-12">
          <p className="text-[#C9A84C] text-sm font-medium uppercase tracking-[0.3em] mb-2">Browse By</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-playfair)' }}>
            Our Collections
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {cats.map((cat, i) => (
            <motion.div key={cat.slug}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
              <Link href={`/products?category=${cat.slug}`}
                className="group block relative rounded-2xl overflow-hidden aspect-[3/4] bg-gray-200">
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
                  style={{ backgroundImage: `url(${cat.image})` }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
                  <p className="text-2xl mb-1">{cat.icon}</p>
                  <h3 className="text-white font-semibold text-sm">{cat.name}</h3>
                  {cat.product_count !== undefined && (
                    <p className="text-[#C9A84C] text-xs mt-0.5">{cat.product_count} items</p>
                  )}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
