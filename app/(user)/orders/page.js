'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { formatPrice } from '@/lib/utils';
import { motion } from 'framer-motion';
import Link from 'next/link';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

function OrdersContent() {
  const searchParams = useSearchParams();
  const success = searchParams.get('success');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/orders').then(r => r.json()).then(d => setOrders(d.orders || [])).finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {success && (
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-green-50 border border-green-200 rounded-2xl p-5 mb-8 flex items-center gap-4">
              <span className="text-3xl">🎉</span>
              <div>
                <p className="font-semibold text-green-800">Order Placed Successfully!</p>
                <p className="text-sm text-green-600">Order #{success} has been confirmed. We'll notify you when it ships.</p>
              </div>
            </motion.div>
          )}

          <h1 className="text-3xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>My Orders</h1>

          {loading ? (
            <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl">
              <p className="text-5xl mb-4">📦</p>
              <h2 className="text-xl font-semibold text-gray-700 mb-2">No orders yet</h2>
              <Link href="/products" className="btn-gold px-8 py-3 rounded-full font-semibold text-sm inline-block mt-4">Start Shopping</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order, i) => (
                <motion.div key={order.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white rounded-2xl p-5 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                    <div>
                      <p className="font-bold text-gray-900">#{order.order_number}</p>
                      <p className="text-xs text-gray-500">{new Date(order.created_at).toLocaleDateString('en-PK', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-3 py-1 rounded-full font-medium capitalize ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                        {order.status}
                      </span>
                      <span className="font-bold text-[#C9A84C]">{formatPrice(order.total)}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span>{order.item_count} item{order.item_count !== 1 ? 's' : ''} · {order.payment_method?.toUpperCase()}</span>
                    <Link href={`/orders/${order.id}`} className="text-[#C9A84C] font-medium hover:underline text-xs">View Details →</Link>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function OrdersPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingSpinner size="lg" /></div>}><OrdersContent /></Suspense>;
}
