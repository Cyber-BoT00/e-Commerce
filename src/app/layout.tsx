import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import BottomNav from '@/components/BottomNav';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import PageTransitionLoader from '@/components/PageTransitionLoader';
import { CartProvider } from '@/context/CartContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_STORE_NAME || 'SheFinds',
  description: 'Curated deals from Meesho, Amazon, and Flipkart',
  icons: {
    icon: '/logo.png',
    shortcut: '/logo.png',
    apple: '/logo.png',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#F8FAFC] text-[#0F2038] flex flex-col min-h-screen pb-16`}>
        <CartProvider>
          <PageTransitionLoader />
          <Navbar />
          <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-20 sm:pt-24 pb-8">
            {children}
          </main>
          <Footer />
          <BottomNav />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}