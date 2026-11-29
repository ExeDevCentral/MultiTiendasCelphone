'use client';

import React, { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { Product } from '../types/database';
import { PrecisionProductCard } from './PrecisionProductCard';
import { useStore } from '../context/StoreContext';
import { filterCatalogProducts } from '../lib/catalogUtils';
import { playSubtleClick } from '../utils/audioHaptics';

interface PrecisionProductListProps {
  products: Product[];
  onSelectProduct?: (product: Product) => void;
}

const COLLECTION_TABS = [
  { id: 'all', label: 'Todos' },
  { id: 'last_2_years', label: 'Flagships' },
  { id: 'vintage_classic', label: 'Archivo Vintage' },
  { id: 'recent_gen', label: 'Series & Ecosistema' },
] as const;

export const PrecisionProductList: React.FC<PrecisionProductListProps> = ({
  products = [],
  onSelectProduct,
}) => {
  const {
    generationFilter,
    setGenerationFilter,
    searchQuery: globalSearchQuery,
    setSearchQuery: setGlobalSearchQuery,
    activeStore,
  } = useStore();

  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [localSearchQuery, setLocalSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [showAllItems, setShowAllItems] = useState(false);

  const currentSearch = globalSearchQuery || localSearchQuery;

  const safeProducts = useMemo(() => {
    return (products || []).map((p) => ({
      ...p,
      specs: p.specs || {
        ram: '',
        almacenamiento: '',
        camara: '',
        bateria: '',
        procesador: '',
        pantalla: '',
      },
    }));
  }, [products]);

  const brands = useMemo(() => {
    const list = Array.from(new Set(safeProducts.map((p) => p.brand).filter(Boolean)));
    return ['all', ...list];
  }, [safeProducts]);

  const filteredProducts = useMemo(() => {
    return filterCatalogProducts(safeProducts, {
      generationCategory: generationFilter,
      brand: selectedBrand,
      storage: 'all',
      searchQuery: currentSearch,
      sortBy,
    });
  }, [safeProducts, generationFilter, selectedBrand, currentSearch, sortBy]);

  const handleSearchChange = (val: string) => {
    setLocalSearchQuery(val);
    setGlobalSearchQuery(val);
  };

  const hasActiveFilter =
    generationFilter !== 'all' || selectedBrand !== 'all' || Boolean(currentSearch.trim());

  // Separate #1 spotlight piece from the spacious 2-column editorial lookbook
  const spotlightProduct = filteredProducts[0] || null;
  const remainingProducts = filteredProducts.slice(1);
  const visibleLookbook =
    showAllItems || hasActiveFilter ? remainingProducts : remainingProducts.slice(0, 6);
  const hiddenCount = remainingProducts.length - visibleLookbook.length;

  return (
    <section
      id="catalog"
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24"
    >
      {/* Editorial Showroom Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8">
        <div className="space-y-2 max-w-2xl">
          <span className="text-xs font-mono text-[#9A7B4F] dark:text-[#C8AD84] uppercase tracking-[0.14em] block">
            {activeStore ? `Boutique · ${activeStore.name}` : 'Showroom & Archivo'}
          </span>
          <h2
            className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-zinc-900 dark:text-[#F6F4EF] leading-[1.06]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {activeStore ? activeStore.name : 'Colección seleccionada.'}
          </h2>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-[54ch]">
            Cada equipo incluye especificaciones normalizadas, comparador técnico en vivo e inspección 3D 360°.
          </p>
        </div>

        <p className="text-xs font-mono text-zinc-500 tabular-nums">
          {filteredProducts.length} de {safeProducts.length} piezas
        </p>
      </div>

      {/* Restrained Single-Row Navigation: 4 Hairline Tabs + Compact Search/Brand/Sort */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-zinc-200/80 dark:border-white/12 mb-10">
        <div
          role="tablist"
          aria-label="Filtrar por colección"
          className="flex items-center gap-6 overflow-x-auto scrollbar-none"
        >
          {COLLECTION_TABS.map((tab) => {
            const active = generationFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  playSubtleClick();
                  setGenerationFilter(tab.id);
                }}
                className={`relative pb-2.5 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-zinc-950 dark:text-[#F6F4EF] after:content-[""] after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-[#C8AD84]'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Compact Controls (replaces 14 noisy brand pills) */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-56 bg-white dark:bg-[#111319] border border-zinc-200 dark:border-white/12 rounded-full flex items-center px-3.5 py-2">
            <Search className="w-3.5 h-3.5 text-zinc-500 mr-2 shrink-0" aria-hidden="true" />
            <input
              type="text"
              aria-label="Buscar modelo, chip o marca"
              placeholder="Buscar modelo o chip..."
              value={currentSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="w-full bg-transparent text-zinc-900 dark:text-[#F6F4EF] placeholder-zinc-400 dark:placeholder-zinc-500 text-xs sm:text-sm focus:outline-none"
            />
            {currentSearch && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => handleSearchChange('')}
                className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            aria-label="Filtrar por marca"
            value={selectedBrand}
            onChange={(e) => {
              playSubtleClick();
              setSelectedBrand(e.target.value);
            }}
            className="bg-white dark:bg-[#111319] border border-zinc-200 dark:border-white/12 text-zinc-800 dark:text-zinc-200 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium focus:outline-none cursor-pointer"
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === 'all' ? 'Marca: Todas' : b}
              </option>
            ))}
          </select>

          <select
            aria-label="Ordenar catálogo"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
            className="bg-white dark:bg-[#111319] border border-zinc-200 dark:border-white/12 text-zinc-800 dark:text-zinc-200 rounded-full px-3.5 py-2 text-xs sm:text-sm font-medium focus:outline-none cursor-pointer"
          >
            <option value="featured">Destacados</option>
            <option value="price-asc">Precio: menor a mayor</option>
            <option value="price-desc">Precio: mayor a menor</option>
          </select>
        </div>
      </div>

      {/* Showroom Content */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 border-t border-b border-zinc-200/80 dark:border-white/12 space-y-3">
          <p
            className="text-xl font-semibold text-zinc-900 dark:text-[#F6F4EF]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Sin resultados para este filtro
          </p>
          <p className="text-sm text-zinc-500 max-w-md mx-auto">
            Probá limpiando la búsqueda o seleccionando otra colección.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedBrand('all');
              handleSearchChange('');
              setGenerationFilter('all');
            }}
            className="mt-3 px-6 py-2.5 rounded-full bg-zinc-950 dark:bg-[#F6F4EF] text-white dark:text-[#090A0D] text-sm font-semibold cursor-pointer"
          >
            Ver colección completa
          </button>
        </div>
      ) : (
        <div className="space-y-14 lg:space-y-20">
          {/* 1. Asymmetric Spotlight Piece */}
          {spotlightProduct && (
            <PrecisionProductCard
              product={spotlightProduct}
              variant="spotlight"
              onSelect={onSelectProduct}
            />
          )}

          {/* 2. Spacious 2-Column Editorial Lookbook (no "mil cuadritos") */}
          {visibleLookbook.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 lg:gap-x-14 gap-y-14 lg:gap-y-16">
              {visibleLookbook.map((product, idx) => (
                <PrecisionProductCard
                  key={product.id}
                  product={product}
                  variant="editorial"
                  indexLabel={String(idx + 2).padStart(2, '0')}
                  onSelect={onSelectProduct}
                />
              ))}
            </div>
          )}

          {/* Progressive Reveal Button when viewing curated default */}
          {hiddenCount > 0 && (
            <div className="pt-4 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  playSubtleClick();
                  setShowAllItems(true);
                }}
                className="min-h-[48px] px-7 py-3 rounded-full border border-zinc-300 dark:border-white/20 hover:border-[#C8AD84] text-zinc-800 dark:text-[#F6F4EF] text-sm font-medium transition-colors cursor-pointer"
              >
                Explorar {hiddenCount} piezas más del catálogo
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
