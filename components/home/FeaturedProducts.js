'use client';
import { useState, useEffect } from 'react';
import ProductCard from '@/components/ui/ProductCard';
import { motion } from 'framer-motion';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('featured');

  useEffect(() => {
    setLoading(true);
    const param = tab === 'featured' ? 'featured=1' : 'trending=1';
    fetch(`/api/products?${param}&limit=8`)
      .then(r => r.json())
      .then(d => setProducts(d.products || []))
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <section className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-10">
          <p className="text-[#C9A84C] text-sm font-medium uppercase tracking-[0.3em] mb-2">Handpicked For You</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6" style={{ fontFamily: 'var(--font-playfair)' }}>
            Our Finest Pieces
          </h2>
          <div className="flex justify-center gap-2">
            {[['featured', 'Featured'], ['trending', 'Trending']].map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${tab === key ? 'btn-gold' : 'border border-gray-300 text-gray-600 hover:border-[#C9A84C] hover:text-[#C9A84C]'}`}>
                {label}
              </button>
            ))}
          </div>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
        ) : products.length === 0 ? (
          <p className="text-center text-gray-400 py-20">No products found. Add some from the admin panel.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </section>
  );
}
