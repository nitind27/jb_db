import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/lib/context/AuthContext';
import { CartProvider } from '@/lib/context/CartContext';
import { Toaster } from 'react-hot-toast';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' });

export const metadata = {
  title: { default: 'LuxeJewels - Premium Jewellery', template: '%s | LuxeJewels' },
  description: 'Discover our exquisite collection of premium jewellery — rings, necklaces, bracelets, and earrings crafted with perfection.',
  keywords: ['jewellery', 'luxury', 'rings', 'necklaces', 'bracelets', 'earrings'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans antialiased">
        <AuthProvider>
          <CartProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                style: { background: '#1A1A1A', color: '#fff', border: '1px solid #C9A84C' },
                success: { iconTheme: { primary: '#C9A84C', secondary: '#fff' } },
              }}
            />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
