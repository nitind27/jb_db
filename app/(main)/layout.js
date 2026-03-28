import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

export default function MainLayout({ children }) {
  return (
    <>
      <Navbar />
      <main className="pt-[104px] min-h-screen">{children}</main>
      <Footer />
    </>
  );
}
