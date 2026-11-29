'use client';

import React from 'react';
import { ShoppingBag, MessageSquare, Box, Scale, Check, ArrowUpRight } from 'lucide-react';
import { Product } from '../types/database';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { normalizeSpecs } from '../lib/catalogUtils';
import { playCartSuccess, playSubtleClick, playSpatialOpen } from '../utils/audioHaptics';
import { showLuxuryNotification } from './LuxuryToaster';

interface PrecisionProductCardProps {
  product: Product;
  variant?: 'spotlight' | 'editorial';
  indexLabel?: string;
  onSelect?: (product: Product) => void;
}

/**
 * Architectural gallery product unit — replaces boxed SaaS card grids with
 * hairline obsidian/alabaster editorial rhythm, clean inline monospace specs,
 * and discreet studio actions.
 */
export const PrecisionProductCard: React.FC<PrecisionProductCardProps> = ({
  product,
  variant = 'editorial',
  indexLabel,
  onSelect,
}) => {
  const { addToCart, setIsCartOpen } = useCart();
  const { open3DModal, comparedProducts, toggleCompare } = useStore();

  const normalized = normalizeSpecs(product.specs as Record<string, string> | undefined);
  const isCompared = comparedProducts.some((p: Product) => p.id === product.id);
  const isAccessory = (product as Product & { type?: string }).type === 'accessory';
  const storageLabel = normalized.storage || '';
  const rawRam = normalized.ram || '';
  const ramLabel = (() => {
    if (!rawRam) return '';
    const match = rawRam.match(/(\d+(?:\.\d+)?)\s*(GB|MB|KB)/i);
    if (!match) return '';
    return `${match[1]} ${match[2].toUpperCase()} RAM`;
  })();
  const processorLabel = normalized.processor;
  const descriptionText =
    product.description || (product as Product & { tagline?: string }).tagline || '';

  const specSummaryParts = isAccessory
    ? ['Accesorio oficial', processorLabel].filter(Boolean)
    : [storageLabel, ramLabel, processorLabel].filter(Boolean);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    playCartSuccess();
    addToCart(product, {
      color: normalized.material || 'Titanio Natural',
      storage: storageLabel || 'Estándar',
      price: product.price,
    });
    showLuxuryNotification(
      'UNIDAD AÑADIDA AL CARRITO',
      `${product.name}${storageLabel ? ` · ${storageLabel}` : ''} — $${product.price} USD`
    );
    setIsCartOpen(true);
  };

  const handleWhatsAppInquiry = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSubtleClick();
    const phone = '5493416874786';
    const message = encodeURIComponent(
      `Hola, consulto por *${product.name}* ($${product.price} USD) en CelStore Atelier.`
    );
    window.open(`https://wa.me/${phone}?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  const handleOpen3D = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSpatialOpen();
    open3DModal(product);
  };

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSubtleClick();
    if (!isCompared && comparedProducts.length >= 3) {
      showLuxuryNotification(
        'LÍMITE DEL COMPARADOR (3/3)',
        'Quitá un modelo desde la barra inferior para sumar otro.'
      );
      return;
    }
    toggleCompare(product);
    showLuxuryNotification(
      isCompared ? 'REMOVIDO DEL COMPARADOR' : 'AÑADIDO AL COMPARADOR',
      product.name
    );
  };

  const primaryImage = product.images?.[0] || '/images/cinema/beat-1-establish.webp';

  // SPOTLIGHT: Full-width 12-col editorial gallery split (zero heavy card box)
  if (variant === 'spotlight') {
    return (
      <article
        onClick={() => onSelect && onSelect(product)}
        className="group relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center py-8 lg:py-12 border-t border-b border-zinc-200/80 dark:border-white/12 cursor-pointer"
      >
        {/* Studio Media Stage */}
        <div className="lg:col-span-7 relative aspect-[16/10] rounded-2xl overflow-hidden bg-[#0D0F14] flex items-center justify-center">
          <img
            src={primaryImage}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
            loading="lazy"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#090A0D]/70 via-transparent to-transparent pointer-events-none"
          />

          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleCompare}
              aria-pressed={isCompared}
              aria-label={isCompared ? `Quitar ${product.name} del comparador` : `Comparar ${product.name}`}
              className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-mono backdrop-blur-md border transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                isCompared
                  ? 'bg-[#C8AD84] border-[#C8AD84] text-[#090A0D]'
                  : 'bg-[#090A0D]/70 border-white/15 text-zinc-200 hover:border-white/40'
              }`}
            >
              {isCompared ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
              <span>{isCompared ? 'En comparador' : 'Comparar'}</span>
            </button>

            <button
              type="button"
              onClick={handleOpen3D}
              aria-label={`Ver ${product.name} en visor 3D`}
              className="min-h-[36px] px-3 py-1.5 rounded-full bg-[#090A0D]/70 hover:bg-[#F6F4EF] border border-white/15 text-zinc-200 hover:text-[#090A0D] text-xs font-mono backdrop-blur-md transition-colors cursor-pointer inline-flex items-center gap-1.5"
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D</span>
            </button>
          </div>
        </div>

        {/* Editorial Info Column */}
        <div className="lg:col-span-5 space-y-5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-[#9A7B4F] dark:text-[#C8AD84] uppercase tracking-[0.14em]">
              Destacado · {product.brand}
            </span>
            <span className="text-emerald-600 dark:text-emerald-400">En stock</span>
          </div>

          <div className="space-y-2.5">
            <h3
              className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-[#F6F4EF] group-hover:text-[#9A7B4F] dark:group-hover:text-[#C8AD84] transition-colors leading-[1.06]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {product.name}
            </h3>
            {descriptionText && (
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-[46ch]">
                {descriptionText}
              </p>
            )}
          </div>

          {specSummaryParts.length > 0 && (
            <div className="pt-4 border-t border-zinc-200/80 dark:border-white/12 flex flex-wrap gap-x-5 gap-y-2 text-xs font-mono text-zinc-600 dark:text-zinc-400">
              {specSummaryParts.map((part) => (
                <span key={part}>{part}</span>
              ))}
            </div>
          )}

          <div className="pt-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-500 block">
                Precio oficial
              </span>
              <span className="text-3xl font-semibold tracking-tight text-zinc-900 dark:text-[#F6F4EF] tabular-nums">
                ${(product.price || 0).toLocaleString('en-US')}
              </span>
              <span className="text-xs font-mono text-zinc-500 ml-1.5">USD</span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleAddToCart}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-zinc-950 hover:bg-zinc-800 dark:bg-[#F6F4EF] dark:hover:bg-white text-white dark:text-[#090A0D] font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Agregar al carrito</span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppInquiry}
                aria-label={`Consultar ${product.name} por WhatsApp`}
                className="min-h-[46px] w-[46px] rounded-full border border-zinc-300 dark:border-white/15 hover:border-emerald-500 text-zinc-600 dark:text-zinc-300 hover:text-emerald-500 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </article>
    );
  }

  // EDITORIAL LOOKBOOK ITEM: Borderless hairline architectural composition (2-col spacious grid)
  return (
    <article
      onClick={() => onSelect && onSelect(product)}
      className="group pt-6 border-t border-zinc-200/80 dark:border-white/12 flex flex-col justify-between gap-5 cursor-pointer"
    >
      {/* Top Meta Line */}
      <div className="flex items-center justify-between text-xs font-mono">
        <div className="flex items-center gap-2.5">
          {indexLabel && <span className="text-zinc-400 dark:text-zinc-500">{indexLabel}</span>}
          <span className="text-[#9A7B4F] dark:text-[#C8AD84] uppercase tracking-[0.12em]">
            {product.brand}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleCompare}
            aria-pressed={isCompared}
            aria-label={isCompared ? `Quitar ${product.name} del comparador` : `Comparar ${product.name}`}
            className={`px-2.5 py-1 rounded-full text-[11px] font-mono border transition-colors cursor-pointer inline-flex items-center gap-1 ${
              isCompared
                ? 'bg-[#C8AD84] border-[#C8AD84] text-[#090A0D]'
                : 'border-zinc-300/80 dark:border-white/12 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
            }`}
          >
            {isCompared ? <Check className="w-3 h-3" /> : <Scale className="w-3 h-3" />}
            <span>{isCompared ? 'Comparando' : 'Comparar'}</span>
          </button>

          <button
            type="button"
            onClick={handleOpen3D}
            aria-label={`Ver ${product.name} en visor 3D`}
            className="px-2.5 py-1 rounded-full text-[11px] font-mono border border-zinc-300/80 dark:border-white/12 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1"
          >
            <Box className="w-3 h-3" />
            <span>3D</span>
          </button>
        </div>
      </div>

      {/* Seamless Dark Studio Media Frame */}
      <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#0D0F14]">
        <img
          src={primaryImage}
          alt={product.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#090A0D]/45 via-transparent to-transparent pointer-events-none"
        />
      </div>

      {/* Clean Typographic Block */}
      <div className="space-y-2.5">
        <div className="flex items-start justify-between gap-4">
          <h3
            className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-900 dark:text-[#F6F4EF] group-hover:text-[#9A7B4F] dark:group-hover:text-[#C8AD84] transition-colors leading-snug"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {product.name}
          </h3>
          <ArrowUpRight
            className="w-4 h-4 text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-[#C8AD84] shrink-0 mt-1.5 transition-colors"
            aria-hidden="true"
          />
        </div>

        {descriptionText && (
          <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
            {descriptionText}
          </p>
        )}

        {specSummaryParts.length > 0 && (
          <p className="text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate pt-1">
            {specSummaryParts.join(' · ')}
          </p>
        )}
      </div>

      {/* Quiet Bottom Action Row */}
      <div className="pt-2 flex items-center justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          <span className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-[#F6F4EF] tabular-nums">
            ${(product.price || 0).toLocaleString('en-US')}
          </span>
          <span className="text-xs font-mono text-zinc-500">USD</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleWhatsAppInquiry}
            aria-label={`Consultar ${product.name} por WhatsApp`}
            className="min-h-[40px] w-[40px] rounded-full border border-zinc-300/80 dark:border-white/12 text-zinc-600 dark:text-zinc-300 hover:border-emerald-500 hover:text-emerald-500 inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleAddToCart}
            className="min-h-[40px] px-5 py-2 rounded-full bg-zinc-950 hover:bg-zinc-800 dark:bg-[#F6F4EF] dark:hover:bg-white text-white dark:text-[#090A0D] font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Comprar</span>
          </button>
        </div>
      </div>
    </article>
  );
};
