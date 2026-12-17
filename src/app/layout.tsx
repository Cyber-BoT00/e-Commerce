import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/Navbar';
import CartDrawer from '@/components/CartDrawer';
import PageTransitionLoader from '@/components/PageTransitionLoader';
import PageBackground from '@/components/PageBackground';
import { CartProvider } from '@/context/CartContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_STORE_NAME || 'ResellStore',
  description: 'Curated deals from Meesho, Amazon, and Flipkart',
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
      <body className={inter.className}>
        <CartProvider>
          <PageBackground />
          <PageTransitionLoader />
          <div className="relative z-10">
            <Navbar />
            <main className="max-w-6xl mx-auto px-2.5 sm:px-4 pb-12 sm:pb-16">
              {children}
            </main>
          </div>
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}