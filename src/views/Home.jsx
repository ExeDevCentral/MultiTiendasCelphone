'use client';

import React from 'react';
import { useStore } from '../context/StoreContext';
import { CinematicScrollHero } from '../components/CinematicScrollHero';
import { BoutiquesShowcase } from '../components/BoutiquesShowcase';
import { PrecisionProductList } from '../components/PrecisionProductList';
import { AtelierFaqSection } from '../components/AtelierFaqSection';
import { ATELIER_PILLARS } from '../data/cinematicContent';

export const Home = ({ onNavigate, onOpenDetail }) => {
  const { filteredProducts, products: allProducts } = useStore();

  const products = filteredProducts.length > 0 ? filteredProducts : allProducts;

  // Flagship Hero Product sourced from real catalog data
  const flagshipProduct =
    allProducts.find((p) => p.name.includes('iPhone 16 Pro') || p.featured) ||
    products[0] || {
      id: 'prod-iphone-16-pro-max',
      name: 'iPhone 16 Pro Max',
      brand: 'Apple',
      price: 1399,
      description: 'Chasis de titanio de Grado 5 forjado a alta presión, chip A18 Pro a 3 nm y cámara Fusion de 48 MP.',
      specs: {
        ram: '8 GB LPDDR5X',
        almacenamiento: '512 GB',
        camara: '48 MP Fusion + 48 MP Ultra Gran Angular + 12 MP Teleobjetivo 5x',
        bateria: '4685 mAh',
        procesador: 'Apple A18 Pro (3nm)',
        pantalla: '6.9" Super Retina XDR OLED 120Hz',
        material: 'Titanio Grado 5',
      },
      images: ['/images/cinema/beat-1-establish.jpg'],
      featured: true,
    };

  return (
    <div className="w-full bg-[#F8F7F4] dark:bg-[#090A0D] text-zinc-900 dark:text-[#F6F4EF] min-h-screen transition-colors">
      {/* 1. CINEMATIC 3-BEAT SCROLL-DRIVEN HERO */}
      <CinematicScrollHero
        flagshipProduct={flagshipProduct}
        onOpenDetail={onOpenDetail}
      />

      {/* 2. HAIRLINE ARCHITECTURAL ATELIER PILLARS (no equal SaaS box clutter) */}
      <section
        aria-label="Estándares de CelStore Atelier"
        className="w-full border-b border-zinc-200/80 dark:border-white/10 bg-[#F4F2EE] dark:bg-[#0D0F14] transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {ATELIER_PILLARS.map((pillar) => (
            <div key={pillar.code} className="pt-4 border-t border-zinc-300/80 dark:border-white/15 space-y-2">
              <span className="font-mono text-xs text-[#9A7B4F] dark:text-[#C8AD84] block">
                {pillar.code}
              </span>
              <h2
                className="text-base font-semibold tracking-tight text-zinc-900 dark:text-[#F6F4EF]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {pillar.title}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {pillar.detail}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. ASYMMETRIC MULTI-BOUTIQUE SHOWCASE */}
      <BoutiquesShowcase onNavigate={onNavigate} />

      {/* 4. FILTERABLE CATALOG GRID & SPEC COMPARATOR */}
      <PrecisionProductList
        products={products}
        onSelectProduct={onOpenDetail}
      />

      {/* 5. EDITABLE FAQ, TRANSPARENT INTEGRATIONS & WHATSAPP CONCIERGE */}
      <AtelierFaqSection />
    </div>
  );
};
