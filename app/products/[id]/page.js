'use client';
import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/lib/context/CartContext';
import { formatPrice, getImageUrl } from '@/lib/utils';
import { ShoppingBagIcon, HeartIcon, StarIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid, StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { motion } from 'framer-motion';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetch(`/api/products/${id}`)
      .then(r => r.json())
      .then(d => { setProduct(d.product); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <><Navbar /><div className="pt-[104px] min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div><Footer /></>;
  if (!product) return <><Navbar /><div className="pt-[104px] min-h-screen flex items-center justify-center"><p className="text-gray-500">Product not found</p></div><Footer /></>;

  const images = typeof product.images === 'string' ? JSON.parse(product.images || '[]') : (product.images || []);
  const mainImage = images[selectedImage] || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80';
  const hasDiscount = product.sale_price && product.sale_price < product.price;

  const handleAddToCart = async () => {
    setAdding(true);
    await addToCart(product.id, quantity);
    setAdding(false);
  };

  const handleWishlist = async () => {
    const res = await fetch('/api/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: product.id }),
    });
    if (res.ok) {
      const data = await res.json();
      setWishlisted(data.action === 'added');
      toast.success(data.message);
    } else toast.error('Please login first');
  };

  return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Images */}
            <div>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="aspect-square rounded-2xl overflow-hidden bg-gray-50 mb-4">
                <img src={mainImage} alt={product.name} className="w-full h-full object-cover" />
              </motion.div>
              {images.length > 1 && (
                <div className="flex gap-3 overflow-x-auto pb-2">
                  {images.map((img, i) => (
                    <button key={i} onClick={() => setSelectedImage(i)}
                      className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${i === selectedImage ? 'border-[#C9A84C]' : 'border-transparent'}`}>
                      <img src={img} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="py-4">
              {product.category_name && (
                <p className="text-[#C9A84C] text-sm font-medium uppercase tracking-wider mb-2">{product.category_name}</p>
              )}
              <h1 className="text-3xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'var(--font-playfair)' }}>
                {product.name}
              </h1>

              {/* Rating */}
              {product.avg_rating && (
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex">
                    {[1,2,3,4,5].map(s => (
                      <StarSolid key={s} className={`w-4 h-4 ${s <= Math.round(product.avg_rating) ? 'text-[#C9A84C]' : 'text-gray-200'}`} />
                    ))}
                  </div>
                  <span className="text-sm text-gray-500">({product.review_count} reviews)</span>
                </div>
              )}

              {/* Price */}
              <div className="flex items-center gap-3 mb-6">
                <span className="text-3xl font-bold text-[#C9A84C]">{formatPrice(product.sale_price || product.price)}</span>
                {hasDiscount && <span className="text-xl text-gray-400 line-through">{formatPrice(product.price)}</span>}
                {hasDiscount && <span className="bg-red-100 text-red-600 text-sm px-2 py-0.5 rounded-full font-medium">
                  {Math.round((1 - product.sale_price / product.price) * 100)}% OFF
                </span>}
              </div>

              <p className="text-gray-600 leading-relaxed mb-6">{product.short_description || product.description}</p>

              {/* Details */}
              <div className="grid grid-cols-2 gap-3 mb-6 text-sm">
                {product.material && <div className="bg-gray-50 rounded-xl p-3"><span className="text-gray-500">Material:</span> <span className="font-medium">{product.material}</span></div>}
                {product.weight && <div className="bg-gray-50 rounded-xl p-3"><span className="text-gray-500">Weight:</span> <span className="font-medium">{product.weight}</span></div>}
                {product.sku && <div className="bg-gray-50 rounded-xl p-3"><span className="text-gray-500">SKU:</span> <span className="font-medium">{product.sku}</span></div>}
                <div className="bg-gray-50 rounded-xl p-3">
                  <span className="text-gray-500">Stock:</span>
                  <span className={`font-medium ml-1 ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                  </span>
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm font-medium text-gray-700">Quantity:</span>
                <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                  <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-4 py-2 hover:bg-gray-50 text-lg">−</button>
                  <span className="px-4 py-2 font-medium min-w-[3rem] text-center">{quantity}</span>
                  <button onClick={() => setQuantity(q => Math.min(product.stock, q + 1))} className="px-4 py-2 hover:bg-gray-50 text-lg">+</button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button onClick={handleAddToCart} disabled={adding || product.stock === 0}
                  className="flex-1 btn-gold py-4 rounded-full font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
                  <ShoppingBagIcon className="w-5 h-5" />
                  {product.stock === 0 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
                </button>
                <button onClick={handleWishlist}
                  className="w-14 h-14 border-2 border-gray-200 rounded-full flex items-center justify-center hover:border-[#C9A84C] transition-all">
                  {wishlisted ? <HeartSolid className="w-6 h-6 text-red-500" /> : <HeartIcon className="w-6 h-6 text-gray-500" />}
                </button>
              </div>
            </div>
          </div>

          {/* Description */}
          {product.description && (
            <div className="mt-16 border-t pt-12">
              <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: 'var(--font-playfair)' }}>Product Description</h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">{product.description}</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
