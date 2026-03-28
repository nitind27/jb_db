'use client';
import { useState, useEffect } from 'react';
import { formatPrice } from '@/lib/utils';
import { motion } from 'framer-motion';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Link from 'next/link';

const statusColors = {
  pending: 'bg-yellow-100 text-yellow-700',
  processing: 'bg-blue-100 text-blue-700',
  shipped: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
};

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/dashboard').then(r => r.json()).then(d => setData(d)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><LoadingSpinner size="lg" /></div>;

  const stats = [
    { label: 'Total Orders', value: data?.total_orders || 0, icon: '📦', color: 'from-blue-500 to-blue-600' },
    { label: 'Total Revenue', value: formatPrice(data?.total_revenue || 0), icon: '💰', color: 'from-[#C9A84C] to-[#A07830]' },
    { label: 'Total Users', value: data?.total_users || 0, icon: '👥', color: 'from-purple-500 to-purple-600' },
    { label: 'Active Products', value: data?.total_products || 0, icon: '💎', color: 'from-green-500 to-green-600' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`bg-gradient-to-br ${stat.color} rounded-2xl p-5 text-white`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-3xl">{stat.icon}</span>
            </div>
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-white/80 text-sm mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm text-[#C9A84C] hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {data?.recent_orders?.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No orders yet</p>}
            {data?.recent_orders?.map(order => (
              <div key={order.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-800">#{order.order_number}</p>
                  <p className="text-xs text-gray-500">{order.user_name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#C9A84C]">{formatPrice(order.total)}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-gray-900">Top Products</h2>
            <Link href="/admin/products" className="text-sm text-[#C9A84C] hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {data?.top_products?.length === 0 && <p className="text-gray-400 text-sm text-center py-8">No sales data yet</p>}
            {data?.top_products?.map((p, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 bg-amber-100 text-[#C9A84C] rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</span>
                  <p className="text-sm font-medium text-gray-800 line-clamp-1">{p.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">{p.sold} sold</p>
                  <p className="text-sm font-bold text-gray-800">{formatPrice(p.revenue)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-5">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Add Product', href: '/admin/products?action=add', icon: '➕' },
            { label: 'Add Category', href: '/admin/categories?action=add', icon: '🏷️' },
            { label: 'Manage Orders', href: '/admin/orders', icon: '📋' },
            { label: 'Add Banner', href: '/admin/banners?action=add', icon: '🖼️' },
          ].map(action => (
            <Link key={action.href} href={action.href}
              className="flex flex-col items-center gap-2 p-4 rounded-xl border border-gray-100 hover:border-[#C9A84C] hover:bg-amber-50 transition-all text-center">
              <span className="text-2xl">{action.icon}</span>
              <span className="text-sm font-medium text-gray-700">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
