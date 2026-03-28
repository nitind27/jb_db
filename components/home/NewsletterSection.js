'use client';
import { useState } from 'react';
import toast from 'react-hot-toast';

export default function NewsletterSection() {
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success('Subscribed! Welcome to LuxeJewels.');
    setEmail('');
  };

  return (
    <section className="py-20 bg-gradient-to-r from-[#C9A84C] to-[#A07830]">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <h2 className="text-3xl font-bold text-white mb-3" style={{ fontFamily: 'var(--font-playfair)' }}>
          Join Our Exclusive Circle
        </h2>
        <p className="text-white/80 mb-8">Subscribe for early access to new collections and special offers.</p>
        <form onSubmit={handleSubmit} className="flex gap-3 max-w-md mx-auto">
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
            placeholder="Your email address"
            className="flex-1 px-4 py-3 rounded-full text-sm outline-none bg-white/20 text-white placeholder-white/60 border border-white/30 focus:bg-white/30" />
          <button type="submit"
            className="px-6 py-3 bg-white text-[#C9A84C] rounded-full font-semibold text-sm hover:bg-gray-100 transition-colors whitespace-nowrap">
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}
