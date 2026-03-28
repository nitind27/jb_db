'use client';
import { useState } from 'react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useAuth } from '@/lib/context/AuthContext';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: user?.name || '', phone: user?.phone || '' }
  });

  if (!user) return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Please login to view your profile</p>
          <Link href="/login" className="btn-gold px-8 py-3 rounded-full font-semibold text-sm inline-block">Login</Link>
        </div>
      </main>
      <Footer />
    </>
  );

  const onSubmit = async (data) => {
    setLoading(true);
    const res = await fetch('/api/users/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    setLoading(false);
    if (res.ok) {
      toast.success('Profile updated!');
      setUser(prev => ({ ...prev, name: data.name }));
    } else toast.error(result.error || 'Update failed');
  };

  return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>My Profile</h1>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-sm overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-[#C9A84C] to-[#A07830] p-8 text-center">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 text-3xl font-bold text-white">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-white font-bold text-xl">{user.name}</h2>
              <p className="text-white/80 text-sm">{user.email}</p>
              <span className="inline-block mt-2 bg-white/20 text-white text-xs px-3 py-1 rounded-full capitalize">{user.role}</span>
            </div>

            <div className="p-6">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                  <input type="text" {...register('name', { required: 'Name is required' })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Phone Number</label>
                  <input type="tel" {...register('phone')} placeholder="+92 300 0000000"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Email (read-only)</label>
                  <input type="email" value={user.email} disabled
                    className="w-full border border-gray-100 rounded-xl px-4 py-3 text-sm bg-gray-50 text-gray-400" />
                </div>

                <div className="border-t pt-5">
                  <h3 className="font-semibold text-gray-800 mb-4">Change Password</h3>
                  <div className="space-y-4">
                    <input type="password" {...register('current_password')} placeholder="Current password"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" />
                    <input type="password" {...register('new_password')} placeholder="New password (min 6 chars)"
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" />
                  </div>
                </div>

                <button type="submit" disabled={loading}
                  className="w-full btn-gold py-3.5 rounded-xl font-semibold text-sm disabled:opacity-60">
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-4 mt-6">
            <Link href="/orders" className="bg-white rounded-2xl p-5 shadow-sm text-center hover:shadow-md transition-shadow">
              <p className="text-3xl mb-2">📦</p>
              <p className="font-semibold text-gray-800 text-sm">My Orders</p>
            </Link>
            <Link href="/wishlist" className="bg-white rounded-2xl p-5 shadow-sm text-center hover:shadow-md transition-shadow">
              <p className="text-3xl mb-2">💝</p>
              <p className="font-semibold text-gray-800 text-sm">Wishlist</p>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
