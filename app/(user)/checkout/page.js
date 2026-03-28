'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { useCart } from '@/lib/context/CartContext';
import { useAuth } from '@/lib/context/AuthContext';
import { formatPrice } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function CheckoutPage() {
  const { items, cartTotal, fetchCart } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { name: user?.name || '', phone: '', address: '', city: '', state: '', postal_code: '' }
  });

  const shipping = cartTotal > 5000 ? 0 : 200;
  const finalTotal = cartTotal + shipping - couponDiscount;

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponCode, order_total: cartTotal }),
    });
    const data = await res.json();
    setCouponLoading(false);
    if (res.ok) {
      setCouponDiscount(data.discount);
      setCouponApplied(data.coupon);
      toast.success(data.message);
    } else {
      toast.error(data.error);
      setCouponDiscount(0);
      setCouponApplied(null);
    }
  };

  if (!user) return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500 mb-4">Please login to checkout</p>
          <Link href="/login" className="btn-gold px-8 py-3 rounded-full font-semibold text-sm inline-block">Login</Link>
        </div>
      </main>
      <Footer />
    </>
  );

  const onSubmit = async (data) => {
    if (!items.length) { toast.error('Your cart is empty'); return; }
    setLoading(true);
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: items.map(i => {
          const imgs = typeof i.images === 'string' ? JSON.parse(i.images || '[]') : (i.images || []);
          return {
            product_id: i.product_id,
            name: i.name,
            price: i.price,
            sale_price: i.sale_price ?? null,
            quantity: i.quantity,
            image: imgs[0] ?? null,
          };
        }),
        shipping_address: data,
        payment_method: paymentMethod,
        coupon_code: couponApplied?.code ?? null,
        discount: couponDiscount,
      }),
    });
    const result = await res.json();
    setLoading(false);
    if (res.ok) {
      toast.success('Order placed successfully!');
      fetchCart();
      router.push(`/orders?success=${result.order_number}`);
    } else toast.error(result.error || 'Failed to place order');
  };

  return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-8" style={{ fontFamily: 'var(--font-playfair)' }}>Checkout</h1>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Shipping Form */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900 mb-5">Shipping Address</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { name: 'name', label: 'Full Name', placeholder: 'Your full name', col: 2 },
                      { name: 'phone', label: 'Phone Number', placeholder: '+92 300 0000000', col: 1 },
                      { name: 'address', label: 'Street Address', placeholder: 'House/Street/Area', col: 2 },
                      { name: 'city', label: 'City', placeholder: 'Lahore', col: 1 },
                      { name: 'state', label: 'Province', placeholder: 'Punjab', col: 1 },
                      { name: 'postal_code', label: 'Postal Code', placeholder: '54000', col: 1 },
                    ].map(field => (
                      <div key={field.name} className={field.col === 2 ? 'sm:col-span-2' : ''}>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">{field.label}</label>
                        <input type="text" placeholder={field.placeholder}
                          {...register(field.name, { required: `${field.label} is required` })}
                          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A84C]" />
                        {errors[field.name] && <p className="text-red-500 text-xs mt-1">{errors[field.name].message}</p>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payment */}
                <div className="bg-white rounded-2xl p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900 mb-5">Payment Method</h2>
                  <div className="space-y-3">
                    {[['cod', '💵', 'Cash on Delivery', 'Pay when your order arrives'],
                      ['bank', '🏦', 'Bank Transfer', 'Transfer to our bank account']].map(([val, icon, label, desc]) => (
                      <label key={val} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === val ? 'border-[#C9A84C] bg-amber-50' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="radio" value={val} checked={paymentMethod === val} onChange={() => setPaymentMethod(val)} className="accent-[#C9A84C]" />
                        <span className="text-2xl">{icon}</span>
                        <div>
                          <p className="font-medium text-gray-800 text-sm">{label}</p>
                          <p className="text-xs text-gray-500">{desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Order Summary */}
              <div className="bg-white rounded-2xl p-6 shadow-sm h-fit sticky top-28">
                <h2 className="text-lg font-bold text-gray-900 mb-5">Order Summary</h2>
                <div className="space-y-3 mb-5 max-h-60 overflow-y-auto">
                  {items.map(item => {
                    const imgs = typeof item.images === 'string' ? JSON.parse(item.images || '[]') : [];
                    return (
                      <div key={item.id} className="flex gap-3 items-center">
                        <img src={imgs[0] || 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=100&q=80'} alt={item.name} className="w-12 h-12 object-cover rounded-lg" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium text-gray-700 line-clamp-1">{item.name}</p>
                          <p className="text-xs text-gray-500">x{item.quantity}</p>
                        </div>
                        <p className="text-xs font-bold text-gray-800">{formatPrice((item.sale_price || item.price) * item.quantity)}</p>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(cartTotal)}</span></div>
                  <div className="flex justify-between text-gray-600"><span>Shipping</span><span className={shipping === 0 ? 'text-green-600' : ''}>{shipping === 0 ? 'FREE' : formatPrice(shipping)}</span></div>
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-green-600 font-medium">
                      <span>Coupon ({couponApplied?.code})</span>
                      <span>-{formatPrice(couponDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-base pt-2 border-t"><span>Total</span><span className="text-[#C9A84C]">{formatPrice(finalTotal)}</span></div>
                </div>

                {/* Coupon input */}
                <div className="mt-4">
                  {couponApplied ? (
                    <div className="flex items-center justify-between bg-green-50 border border-green-200 rounded-xl px-3 py-2.5">
                      <span className="text-sm text-green-700 font-medium">🎉 {couponApplied.code} applied</span>
                      <button onClick={() => { setCouponApplied(null); setCouponDiscount(0); setCouponCode(''); }}
                        className="text-xs text-red-500 hover:underline">Remove</button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input type="text" value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
                        placeholder="Coupon code"
                        onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                        className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#C9A84C] font-mono" />
                      <button onClick={applyCoupon} disabled={couponLoading}
                        className="px-3 py-2 bg-gray-800 text-white rounded-xl text-xs font-semibold hover:bg-gray-700 disabled:opacity-60 whitespace-nowrap">
                        {couponLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                  )}
                </div>
                <button type="submit" disabled={loading}
                  className="w-full btn-gold py-3.5 rounded-xl font-semibold text-sm mt-6 disabled:opacity-60">
                  {loading ? 'Placing Order...' : 'Place Order'}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </>
  );
}
