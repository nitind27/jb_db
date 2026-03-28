'use client';
import { useState, useEffect } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/ui/ProductCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Link from 'next/link';

export default function WishlistPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = () => {
    fetch('/api/wishlist').then(r => r.json()).then(d => setItems(d.items || [])).finally(() => setLoading(false));
  };

  useEffect(() => { fetchWishlist(); }, []);

  return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>
            My Wishlist {items.length > 0 && <span className="text-lg text-gray-400 font-normal">({items.length})</span>}
          </h1>

          {loading ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : items.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl">
              <p className="text-5xl mb-4">💝</p>
              <h2 className="text-xl font-semibold text-gray-700 mb-2">Your wishlist is empty</h2>
              <Link href="/products" className="btn-gold px-8 py-3 rounded-full font-semibold text-sm inline-block mt-4">Explore Collection</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {items.map(item => (
                <ProductCard key={item.id} product={{ ...item, id: item.product_id }} wishlisted={true} onWishlistToggle={fetchWishlist} />
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
