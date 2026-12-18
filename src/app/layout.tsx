import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import OfflineBanner from '@/components/OfflineBanner';
import BottomNav from '@/components/BottomNav';
import Footer from '@/components/Footer';
import SupportWidget from '@/components/SupportWidget';
import ScrollToTop from '@/components/ScrollToTop';
import CompareBar from '@/components/CompareBar';
import CartDrawer from '@/components/CartDrawer';
import ToastProvider from '@/components/ToastProvider';
import PageTransitionLoader from '@/components/PageTransitionLoader';
import { CartProvider } from '@/context/CartContext';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['600', '700', '800'],
  variable: '--font-playfair',
});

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
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="font-sans bg-[#F8FAFC] text-[#0F2038] flex flex-col min-h-screen pb-16 md:pb-0">
        <CartProvider>
          <PageTransitionLoader />
          <Navbar />
          <OfflineBanner />
          <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 pt-20 sm:pt-24 pb-8">
            {children}
          </main>
          <Footer />
          <CompareBar />
          <SupportWidget />
          <ScrollToTop />
          <Suspense fallback={null}>
            <BottomNav />
          </Suspense>
          <CartDrawer />
          <ToastProvider />
        </CartProvider>
      </body>
    </html>
  );
}