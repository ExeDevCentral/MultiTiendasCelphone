'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { playSubtleClick } from '../utils/audioHaptics';

interface BoutiquesShowcaseProps {
  onNavigate?: (view: string, params?: Record<string, string>) => void;
}

/**
 * Asymmetric editorial showcase of the 3 real curated boutiques in data/stores.json.
 * Replaces generic equal 3-column card rows with deliberate architectural hierarchy.
 */
export const BoutiquesShowcase: React.FC<BoutiquesShowcaseProps> = ({ onNavigate }) => {
  const { stores, setActiveStore } = useStore();

  if (!stores || stores.length === 0) return null;

  const [primaryStore, ...secondaryStores] = stores;

  const handleOpenStore = (store: any) => {
    playSubtleClick();
    setActiveStore(store);
    if (onNavigate) {
      onNavigate('store_catalog', { storeId: store.id });
    }
  };

  const handleSpotlightMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--fx-x', `${(e.clientX - rect.left).toFixed(1)}px`);
    el.style.setProperty('--fx-y', `${(e.clientY - rect.top).toFixed(1)}px`);
    el.style.setProperty('--fx-active', '1');
  };

  const handleSpotlightLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty('--fx-active', '0');
  };

  return (
    <section
      aria-labelledby="boutiques-showcase-heading"
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 border-b border-zinc-200/80 dark:border-white/10"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 lg:mb-12">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs font-mono text-[#9A7B4F] dark:text-[#C8AD84] tracking-[0.14em] uppercase">
            Ecosistema Multi-Boutique
          </p>
          <h2
            id="boutiques-showcase-heading"
            className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-[#F6F4EF] leading-[1.08]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Tres curadurías distintas bajo un mismo estándar técnico.
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            playSubtleClick();
            onNavigate?.('store_selector');
          }}
          className="self-start md:self-auto inline-flex items-center gap-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white transition-colors cursor-pointer"
        >
          <span>Ver directorio completo</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Asymmetric Architectural Grid: Featured Primary Boutique (7 cols) + 2 Stacked Secondary Boutiques (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        {primaryStore && (
          <button
            type="button"
            onClick={() => handleOpenStore(primaryStore)}
            onPointerMove={handleSpotlightMove}
            onPointerLeave={handleSpotlightLeave}
            className="fx-spotlight fx-hairline group lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] rounded-3xl overflow-hidden text-left bg-[#101218] border border-zinc-200/80 dark:border-white/12 p-7 sm:p-10 flex flex-col justify-between cursor-pointer transition-colors hover:border-[#C8AD84]/60"
          >
            <img
              src="/images/cinema/beat-1-establish.webp"
              alt={primaryStore.name}
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-[66%_50%] opacity-65 group-hover:scale-[1.03] transition-transform duration-500 ease-out"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#090A0D] via-[#090A0D]/70 to-[#090A0D]/20"
            />

            <div className="relative z-10 flex items-center justify-between gap-4">
              <span className="font-mono text-xs text-[#C8AD84] tracking-wider uppercase">
                01 · {primaryStore.specialty}
              </span>
              <span className="w-10 h-10 rounded-full bg-white/10 group-hover:bg-[#F6F4EF] text-white group-hover:text-[#090A0D] flex items-center justify-center transition-colors">
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>

            <div className="relative z-10 space-y-2.5 max-w-lg pt-16">
              <h3
                className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#F6F4EF]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {primaryStore.name}
              </h3>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {primaryStore.description}
              </p>
              <p className="text-xs font-mono text-zinc-400 pt-1">{primaryStore.address}</p>
            </div>
          </button>
        )}

        <div className="lg:col-span-5 flex flex-col gap-5 lg:gap-6">
          {secondaryStores.map((store: any, idx: number) => {
            const bgPhoto =
              idx === 0
                ? '/images/cinema/editorial-vintage-vault.webp'
                : '/images/cinema/editorial-samsung-ultra.webp';
            return (
              <button
                key={store.id}
                type="button"
                onClick={() => handleOpenStore(store)}
                onPointerMove={handleSpotlightMove}
                onPointerLeave={handleSpotlightLeave}
                className="fx-spotlight fx-hairline group relative overflow-hidden flex-1 min-h-[200px] rounded-3xl text-left bg-[#101218] border border-zinc-200/80 dark:border-white/12 hover:border-[#C8AD84]/60 p-6 sm:p-7 flex flex-col justify-between transition-colors cursor-pointer"
              >
                <img
                  src={bgPhoto}
                  alt={store.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-55 group-hover:scale-[1.03] transition-all duration-700 ease-out"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#090A0D] via-[#090A0D]/80 to-[#090A0D]/35"
                />

                <div className="relative z-10 flex items-start justify-between gap-4">
                  <span className="font-mono text-xs text-[#C8AD84] tracking-wider uppercase">
                    0{idx + 2} · {store.specialty}
                  </span>
                  <ArrowUpRight
                    className="w-4 h-4 text-zinc-300 group-hover:text-[#F6F4EF] transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <div className="relative z-10 space-y-2 mt-6">
                  <h3
                    className="text-xl sm:text-2xl font-semibold tracking-tight text-[#F6F4EF]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {store.name}
                  </h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">
                    {store.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
