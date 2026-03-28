'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/context/AuthContext';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    const { ok, data: res } = await login(data.email, data.password);
    setLoading(false);
    if (ok) {
      toast.success('Welcome back!');
      router.push(res.user?.role === 'admin' ? '/admin/dashboard' : '/');
    } else {
      toast.error(res.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left - Image */}
      <div className="hidden lg:flex lg:w-1/2 relative bg-[#1A1A1A]">
        <div className="absolute inset-0 bg-cover bg-center opacity-60"
          style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80)' }} />
        <div className="relative z-10 flex flex-col justify-center px-16">
          <Link href="/" className="text-3xl font-bold mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>
            <span className="gold-text">Luxe</span><span className="text-white">Jewels</span>
          </Link>
          <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'var(--font-playfair)' }}>
            Welcome Back
          </h2>
          <p className="text-gray-300">Sign in to access your exclusive jewellery collection and orders.</p>
        </div>
      </div>

      {/* Right - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 bg-white">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="lg:hidden mb-8">
            <Link href="/" className="text-2xl font-bold" style={{ fontFamily: 'var(--font-playfair)' }}>
              <span className="gold-text">Luxe</span><span className="text-[#1A1A1A]">Jewels</span>
            </Link>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'var(--font-playfair)' }}>Sign In</h1>
          <p className="text-gray-500 mb-8">Don't have an account? <Link href="/register" className="text-[#C9A84C] font-medium hover:underline">Register</Link></p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email Address</label>
              <input type="email" placeholder="you@example.com"
                {...register('email', { required: 'Email is required' })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C]" />
              {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input type="password" placeholder="••••••••"
                {...register('password', { required: 'Password is required' })}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C] focus:ring-1 focus:ring-[#C9A84C]" />
              {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
            </div>

            <div className="flex justify-end">
              <Link href="/forgot-password" className="text-sm text-[#C9A84C] hover:underline">Forgot password?</Link>
            </div>

            <button type="submit" disabled={loading}
              className="w-full btn-gold py-3.5 rounded-xl font-semibold text-sm disabled:opacity-60">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-700">
            <strong>Demo Admin:</strong> admin@luxejewels.com / Admin@123
          </div>
        </motion.div>
      </div>
    </div>
  );
}
