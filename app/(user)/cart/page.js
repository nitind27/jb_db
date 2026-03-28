'use client';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/lib/context/CartContext';
import { formatPrice, getImageUrl } from '@/lib/utils';
import Link from 'next/link';
import { TrashIcon } from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';

export default function CartPage() {
  const { items, loading, removeFromCart, updateQuantity, cartTotal } = useCart();
  const shipping = cartTotal > 5000 ? 0 : 200;

  return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>
            Shopping Cart {items.length > 0 && <span className="text-lg text-gray-400 font-normal">({items.length} items)</span>}
          </h1>

          {items.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl">
              <p className="text-6xl mb-4">🛍️</p>
              <h2 className="text-xl font-semibold text-gray-700 mb-2">Your cart is empty</h2>
              <p className="text-gray-400 mb-8">Discover our beautiful jewellery collection</p>
              <Link href="/products" className="btn-gold px-8 py-3 rounded-full font-semibold text-sm inline-block">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Items */}
              <div className="lg:col-span-2 space-y-4">
                {items.map((item, i) => {
                  const images = typeof item.images === 'string' ? JSON.parse(item.images || '[]') : (item.images || []);
                  const img = images[0] || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200&q=80';
                  return (
                    <motion.div key={item.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-white rounded-2xl p-4 flex gap-4 items-center shadow-sm">
                      <Link href={`/products/${item.slug}`}>
                        <img src={img} alt={item.name} className="w-20 h-20 object-cover rounded-xl flex-shrink-0" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${item.slug}`}>
                          <h3 className="font-semibold text-gray-800 hover:text-[#C9A84C] transition-colors line-clamp-1">{item.name}</h3>
                        </Link>
                        <p className="text-[#C9A84C] font-bold mt-1">{formatPrice(item.sale_price || item.price)}</p>
                      </div>
                      <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                        <button onClick={() => updateQuantity(item.product_id, item.quantity - 1)} className="px-3 py-1.5 hover:bg-gray-50 text-sm">−</button>
                        <span className="px-3 py-1.5 text-sm font-medium">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.product_id, item.quantity + 1)} className="px-3 py-1.5 hover:bg-gray-50 text-sm">+</button>
                      </div>
                      <p className="font-bold text-gray-800 w-24 text-right">{formatPrice((item.sale_price || item.price) * item.quantity)}</p>
                      <button onClick={() => removeFromCart(item.product_id)} className="text-gray-400 hover:text-red-500 transition-colors p-1">
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>

              {/* Summary */}
              <div className="bg-white rounded-2xl p-6 shadow-sm h-fit sticky top-28">
                <h2 className="text-lg font-bold text-gray-900 mb-6">Order Summary</h2>
                <div className="space-y-3 text-sm mb-6">
                  <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span>
                  </div>
                  {shipping > 0 && <p className="text-xs text-gray-400">Add {formatPrice(5000 - cartTotal)} more for free shipping</p>}
                  <div className="border-t pt-3 flex justify-between font-bold text-base text-gray-900">
                    <span>Total</span><span className="text-[#C9A84C]">{formatPrice(cartTotal + shipping)}</span>
                  </div>
                </div>
                <Link href="/checkout" className="btn-gold w-full py-3.5 rounded-xl font-semibold text-sm text-center block">
                  Proceed to Checkout
                </Link>
                <Link href="/products" className="block text-center text-sm text-gray-500 hover:text-[#C9A84C] mt-4">
                  Continue Shopping
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
