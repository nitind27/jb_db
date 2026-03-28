'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const defaultSlides = [
  {
    id: 1,
    title: 'Timeless Elegance',
    subtitle: 'Discover our exclusive diamond collection',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1400&q=80',
    link: '/products?category=rings',
    button_text: 'Shop Rings',
  },
  {
    id: 2,
    title: 'Pure Gold Necklaces',
    subtitle: 'Handcrafted with 22K gold for the modern woman',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1400&q=80',
    link: '/products?category=necklaces',
    button_text: 'Explore Now',
  },
  {
    id: 3,
    title: 'Bridal Collections',
    subtitle: 'Make your special day unforgettable',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=1400&q=80',
    link: '/products',
    button_text: 'View Collection',
  },
];

export default function HeroBanner() {
  const [slides, setSlides] = useState(defaultSlides);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    fetch('/api/banners').then(r => r.json()).then(d => {
      if (d.banners?.length) setSlides(d.banners);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrent(c => (c + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const prev = () => setCurrent(c => (c - 1 + slides.length) % slides.length);
  const next = () => setCurrent(c => (c + 1) % slides.length);

  return (
    <div className="relative h-[85vh] min-h-[500px] overflow-hidden bg-[#1A1A1A]">
      <AnimatePresence mode="wait">
        <motion.div key={current}
          initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0">
          <div className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${slides[current].image})` }} />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <AnimatePresence mode="wait">
            <motion.div key={current}
              initial={{ opacity: 0, x: -40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="max-w-xl">
              <p className="text-[#C9A84C] text-sm font-medium uppercase tracking-[0.3em] mb-4">
                Premium Collection
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight"
                style={{ fontFamily: 'var(--font-playfair)' }}>
                {slides[current].title}
              </h1>
              <p className="text-gray-300 text-lg mb-8">{slides[current].subtitle}</p>
              <div className="flex gap-4">
                <Link href={slides[current].link || '/products'}
                  className="btn-gold px-8 py-3 rounded-full font-semibold text-sm inline-block">
                  {slides[current].button_text || 'Shop Now'}
                </Link>
                <Link href="/products"
                  className="px-8 py-3 rounded-full font-semibold text-sm border border-white/50 text-white hover:bg-white/10 transition-all inline-block">
                  View All
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/20 hover:bg-[#C9A84C] rounded-full flex items-center justify-center text-white transition-all backdrop-blur-sm">
        <ChevronLeftIcon className="w-5 h-5" />
      </button>
      <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 bg-white/20 hover:bg-[#C9A84C] rounded-full flex items-center justify-center text-white transition-all backdrop-blur-sm">
        <ChevronRightIcon className="w-5 h-5" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
        {slides.map((_, i) => (
          <button key={i} onClick={() => setCurrent(i)}
            className={`transition-all duration-300 rounded-full ${i === current ? 'w-8 h-2 bg-[#C9A84C]' : 'w-2 h-2 bg-white/50'}`} />
        ))}
      </div>
    </div>
  );
}
