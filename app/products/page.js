'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import ProductCard from '@/components/ui/ProductCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { AdjustmentsHorizontalIcon, XMarkIcon } from '@heroicons/react/24/outline';

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search') || '';
  const sort = searchParams.get('sort') || 'created_at_desc';
  const page = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    fetch('/api/categories').then(r => r.json()).then(d => setCategories(d.categories || []));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 12, sort });
    if (category) params.set('category', category);
    if (search) params.set('search', search);

    fetch(`/api/products?${params}`)
      .then(r => r.json())
      .then(d => { setProducts(d.products || []); setPagination(d.pagination || {}); })
      .finally(() => setLoading(false));
  }, [category, search, sort, page]);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value); else params.delete(key);
    params.delete('page');
    router.push(`/products?${params.toString()}`);
  };

  return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen">
        {/* Header */}
        <div className="bg-gray-50 py-10 border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h1 className="text-3xl font-bold text-gray-900" style={{ fontFamily: 'var(--font-playfair)' }}>
              {category ? categories.find(c => c.slug === category)?.name || 'Collection' : 'All Jewellery'}
            </h1>
            <p className="text-gray-500 mt-1">{pagination.total || 0} products found</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Filters bar */}
          <div className="flex flex-wrap gap-3 items-center mb-8">
            {/* Search */}
            <input type="text" placeholder="Search jewellery..." defaultValue={search}
              onKeyDown={e => e.key === 'Enter' && updateParam('search', e.target.value)}
              className="border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-[#C9A84C] w-48" />

            {/* Category filter */}
            <select value={category} onChange={e => updateParam('category', e.target.value)}
              className="border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-[#C9A84C] bg-white">
              <option value="">All Categories</option>
              {categories.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}
            </select>

            {/* Sort */}
            <select value={sort} onChange={e => updateParam('sort', e.target.value)}
              className="border border-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-[#C9A84C] bg-white">
              <option value="created_at_desc">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name A-Z</option>
            </select>

            {(category || search) && (
              <button onClick={() => router.push('/products')}
                className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700">
                <XMarkIcon className="w-4 h-4" /> Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-4xl mb-4">💎</p>
              <p className="text-gray-500">No products found. Try different filters.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {products.map(p => <ProductCard key={p.id} product={p} />)}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center gap-2 mt-12">
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                    <button key={p} onClick={() => updateParam('page', p)}
                      className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${p === page ? 'btn-gold' : 'border border-gray-200 hover:border-[#C9A84C] text-gray-600'}`}>
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function ProductsPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>}><ProductsContent /></Suspense>;
}
