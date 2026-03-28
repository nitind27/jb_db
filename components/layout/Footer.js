import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-[#1A1A1A] text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <h3 className="text-2xl font-bold mb-4" style={{ fontFamily: 'var(--font-playfair)' }}>
              <span className="gold-text">Luxe</span><span className="text-white">Jewels</span>
            </h3>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              Crafting timeless jewellery pieces that celebrate life's most precious moments since 2010.
            </p>
            <div className="flex gap-3">
              {['Facebook', 'Instagram', 'Pinterest'].map(s => (
                <a key={s} href="#" className="w-9 h-9 rounded-full border border-[#C9A84C]/30 flex items-center justify-center text-[#C9A84C] hover:bg-[#C9A84C] hover:text-white transition-all text-xs font-bold">
                  {s[0]}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Collections</h4>
            <ul className="space-y-2">
              {[['Rings', '/products?category=rings'], ['Necklaces', '/products?category=necklaces'],
                ['Bracelets', '/products?category=bracelets'], ['Earrings', '/products?category=earrings'],
                ['New Arrivals', '/products?sort=created_at_desc']].map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-gray-400 hover:text-[#C9A84C] transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Customer Care</h4>
            <ul className="space-y-2">
              {[['My Account', '/profile'], ['Order History', '/orders'], ['Wishlist', '/wishlist'],
                ['Track Order', '/orders'], ['Returns', '#']].map(([label, href]) => (
                <li key={label}>
                  <Link href={href} className="text-sm text-gray-400 hover:text-[#C9A84C] transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-wider">Contact Us</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li>📍 123 Jewellery Street, Lahore, Pakistan</li>
              <li>📞 +92 300 1234567</li>
              <li>✉️ info@luxejewels.com</li>
              <li>🕐 Mon–Sat: 10am – 8pm</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800 py-6">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} LuxeJewels. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-[#C9A84C]">Privacy Policy</a>
            <a href="#" className="hover:text-[#C9A84C]">Terms of Service</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
