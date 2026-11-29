import React from 'react';
import dynamic from 'next/dynamic';
import '@/src/index.css';
import { StoreProvider } from '@/src/context/StoreContext';
import { CartProvider } from '@/src/context/CartContext';
import { AuthProvider } from '@/src/context/AuthContext';
import { ThemeProvider } from '@/src/context/ThemeContext';
import { SmoothScroll } from '@/src/components/SmoothScroll';
import { LuxuryToaster } from '@/src/components/LuxuryToaster';
import { CartDrawer } from '@/src/components/CartDrawer';
import { CheckoutModal } from '@/src/components/CheckoutModal';
import { ComparisonModal } from '@/src/components/ComparisonModal';
import { ComparisonDock } from '@/src/components/ComparisonDock';
import { OrderTrackerModal } from '@/src/components/OrderTrackerModal';
import { Global3DModal } from '@/src/components/Global3DModal';

const GoldParticles = dynamic(
  () => import('@/src/components/GoldParticles').then((m) => ({ default: m.GoldParticles })),
  { ssr: false }
);

const SITE_URL = 'https://multi-tiendas-celphone.vercel.app';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'CelStore™ — Boutique Multi-Tienda de Smartphones & Visor 3D',
    template: '%s | CelStore™',
  },
  description:
    'Plataforma multi-boutique de smartphones flagship en titanio, clásicos vintage restaurados y accesorios oficiales con visor 3D interactivo en tiempo real.',
  keywords: [
    'CelStore',
    'smartphones flagship',
    'iPhone 16 Pro Max',
    'Samsung Galaxy S25 Ultra',
    'celulares vintage',
    'multi-tienda celulares',
    'visor 3D smartphones',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'es_AR',
    url: SITE_URL,
    siteName: 'CelStore™ Atelier',
    title: 'CelStore™ — Boutique Multi-Tienda de Smartphones & Visor 3D',
    description:
      'Colección curada de smartphones de alta gama, chasis en titanio forjado, comparador técnico inteligente y visor 3D interactivo.',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=1200&auto=format&fit=crop&q=85',
        width: 1200,
        height: 630,
        alt: 'CelStore™ — Boutique Oficial de Smartphones & Flagships',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CelStore™ — Boutique Multi-Tienda de Smartphones & Visor 3D',
    description:
      'Flagships en titanio, clásicos vintage y accesorios oficiales con visor 3D interactivo y garantía oficial 24M.',
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=1200&auto=format&fit=crop&q=85',
    ],
  },
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'MobilePhoneStore',
  name: 'CelStore™ Multi-Boutique',
  url: SITE_URL,
  description:
    'Plataforma multi-boutique de smartphones flagship, dispositivos vintage coleccionables y accesorios oficiales con visor 3D interactivo.',
  image:
    'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=1200&auto=format&fit=crop&q=85',
  telephone: '+5493416874786',
  email: 'ventas@celstore.com',
  priceRange: '$$-$$$',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Av. Libertador 1450, Distrito Tecnológico',
    addressCountry: 'AR',
  },
  sameAs: ['https://multi-tiendas-celphone.vercel.app'],
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </head>
      <body className="bg-[#FFFFFF] text-[#1D1D1F] dark:bg-[#000000] dark:text-[#F5F5F7] antialiased selection:bg-[#0071E3] selection:text-white transition-colors duration-200">
        <a href="#main-content" className="skip-to-content">
          Saltar al contenido principal
        </a>
        <ThemeProvider>
          <StoreProvider>
            <CartProvider>
              <AuthProvider>
                <SmoothScroll>
                  <div className="min-h-screen flex flex-col overflow-x-hidden relative pb-24 md:pb-0">
                    <GoldParticles />
                    {children}
                    <ComparisonDock />
                    <CartDrawer />
                    <CheckoutModal />
                    <ComparisonModal />
                    <OrderTrackerModal />
                    <Global3DModal />
                    <LuxuryToaster />
                  </div>
                </SmoothScroll>
              </AuthProvider>
            </CartProvider>
          </StoreProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
