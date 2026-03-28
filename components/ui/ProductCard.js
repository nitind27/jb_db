'use client';
import Link from 'next/link';
import { HeartIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { useCart } from '@/lib/context/CartContext';
import { formatPrice } from '@/lib/utils';
import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function ProductCard({ product, wishlisted = false, onWishlistToggle }) {
  const { addToCart } = useCart();
  const [isWishlisted, setIsWishlisted] = useState(wishlisted);
  const [adding, setAdding] = useState(false);

  const images = typeof product.images === 'string' ? JSON.parse(product.images || '[]') : (product.images || []);
  const mainImage = images[0] || '/images/placeholder.jpg';
  const hoverImage = images[1] || mainImage;

  const handleWishlist = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product_id: product.id || product.product_id }),
    });
    if (res.ok) {
      const data = await res.json();
      setIsWishlisted(data.action === 'added');
      toast.success(data.message);
      onWishlistToggle?.();
    } else {
      toast.error('Please login first');
    }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    setAdding(true);
    await addToCart(product.id || product.product_id);
    setAdding(false);
  };

  const displayPrice = product.sale_price || product.price;
  const hasDiscount = product.sale_price && product.sale_price < product.price;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="product-card group relative bg-white rounded-2xl overflow-hidden border border-gray-100">

      <Link href={`/products/${product.slug || product.id}`}>
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img src={mainImage} alt={product.name}
            className="absolute inset-0 w-full h-full object-cover transition-opacity duration-500 group-hover:opacity-0" />
          <img src={hoverImage} alt={product.name}
            className="absolute inset-0 w-full h-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1">
            {hasDiscount && (
              <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full font-medium">
                -{Math.round((1 - product.sale_price / product.price) * 100)}%
              </span>
            )}
            {product.is_trending === 1 && (
              <span className="bg-[#C9A84C] text-white text-xs px-2 py-0.5 rounded-full font-medium">Trending</span>
            )}
          </div>

          {/* Actions overlay */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button onClick={handleWishlist}
              className="w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-[#C9A84C] hover:text-white transition-all">
              {isWishlisted ? <HeartSolid className="w-4 h-4 text-red-500" /> : <HeartIcon className="w-4 h-4" />}
            </button>
          </div>

          {/* Add to cart */}
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button onClick={handleAddToCart} disabled={adding || product.stock === 0}
              className="w-full py-3 btn-gold text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
              <ShoppingBagIcon className="w-4 h-4" />
              {product.stock === 0 ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
            </button>
          </div>
        </div>

        <div className="p-4">
          {product.category_name && (
            <p className="text-xs text-[#C9A84C] font-medium uppercase tracking-wider mb-1">{product.category_name}</p>
          )}
          <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 mb-2 group-hover:text-[#C9A84C] transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold text-[#C9A84C]">{formatPrice(displayPrice)}</span>
            {hasDiscount && (
              <span className="text-sm text-gray-400 line-through">{formatPrice(product.price)}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
