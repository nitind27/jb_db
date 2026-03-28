'use client';
import { motion } from 'framer-motion';

const features = [
  { icon: '💎', title: 'Certified Authentic', desc: 'Every piece comes with a certificate of authenticity and quality guarantee.' },
  { icon: '🚚', title: 'Free Shipping', desc: 'Complimentary shipping on all orders above PKR 5,000 across Pakistan.' },
  { icon: '↩️', title: 'Easy Returns', desc: '30-day hassle-free return policy. Your satisfaction is our priority.' },
  { icon: '🔒', title: 'Secure Payment', desc: 'Your transactions are protected with bank-level encryption.' },
];

export default function WhyUs() {
  return (
    <section className="py-20 bg-[#1A1A1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-12">
          <p className="text-[#C9A84C] text-sm font-medium uppercase tracking-[0.3em] mb-2">Why Choose Us</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white" style={{ fontFamily: 'var(--font-playfair)' }}>
            The LuxeJewels Promise
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <motion.div key={f.title}
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="text-center p-6 rounded-2xl border border-[#C9A84C]/20 hover:border-[#C9A84C]/60 transition-all group">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="text-white font-semibold mb-2 group-hover:text-[#C9A84C] transition-colors">{f.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
