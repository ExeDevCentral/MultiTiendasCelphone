'use client';

import React, { useEffect, useMemo } from 'react';
import { X, Scale, Trash2, ShoppingBag, Sparkles, Trophy, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { useCart } from '../context/CartContext';
import { normalizeSpecs, compareDevices } from '../lib/catalogUtils';
import { playSubtleClick, playCartSuccess } from '../utils/audioHaptics';
import { showLuxuryNotification } from './LuxuryToaster';

export const ComparisonModal = () => {
  const { comparedProducts, removeCompare, clearCompare, isCompareOpen, setIsCompareOpen } = useStore();
  const { addToCart } = useCart();

  useEffect(() => {
    if (!isCompareOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsCompareOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCompareOpen, setIsCompareOpen]);

  const winners = useMemo(() => compareDevices(comparedProducts), [comparedProducts]);

  if (!isCompareOpen || comparedProducts.length === 0) return null;

  const handleClose = () => {
    playSubtleClick();
    setIsCompareOpen(false);
  };

  const handleClear = () => {
    playSubtleClick();
    clearCompare();
    showLuxuryNotification('Comparador Vaciado', 'Se removieron los modelos de la comparativa.');
  };

  const handleRemoveOne = (id, name) => {
    playSubtleClick();
    removeCompare(id);
    showLuxuryNotification('Modelo Removido', name);
  };

  const handleAddToCart = (phone) => {
    playCartSuccess();
    addToCart(phone);
    showLuxuryNotification('Añadido a la Bolsa', `${phone.name} • $${phone.price} USD`);
    setIsCompareOpen(false);
  };

  const gridColsClass =
    comparedProducts.length === 1
      ? 'grid-cols-1 max-w-md mx-auto'
      : comparedProducts.length === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-3';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="comparison-modal-title"
      className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-xl transition-opacity"
        aria-hidden="true"
      />

      <div className="relative w-full max-w-5xl bg-white dark:bg-[#0D0E12] border border-zinc-200 dark:border-white/15 rounded-3xl p-6 sm:p-8 shadow-2xl text-zinc-900 dark:text-white z-10 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-zinc-200/80 dark:border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/50 text-[#0071E3] dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/60">
              <Scale className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <span className="text-[10px] font-mono tracking-widest uppercase text-[#0071E3] dark:text-blue-400 font-bold block">
                CELSTORE // ANÁLISIS TÉCNICO
              </span>
              <h3
                id="comparison-modal-title"
                className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-white"
                style={{ fontFamily: "'Space Grotesk', -apple-system, sans-serif" }}
              >
                Comparativa Cara a Cara ({comparedProducts.length}/3)
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleClear}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Limpiar</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Cerrar comparador"
              className="p-2 rounded-full bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/20 text-zinc-600 dark:text-zinc-300 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Comparison Grid */}
        <div
          className={`grid ${gridColsClass} gap-6 pt-6 divide-y md:divide-y-0 md:divide-x divide-zinc-200/80 dark:divide-white/10`}
        >
          {comparedProducts.map((phone) => {
            const specs = normalizeSpecs(phone.specs);
            const isBestPrice = winners.bestPriceId === phone.id;
            const isBestBattery = winners.bestBatteryId === phone.id;
            const isBestRam = winners.bestRamId === phone.id;
            const isBestStorage = winners.bestStorageId === phone.id;
            const isBestCamera = winners.bestCameraId === phone.id;
            const isBestRating = winners.bestRatingId === phone.id;

            const rows = [
              { label: 'Pantalla', value: specs.screen || 'N/D', winner: false },
              { label: 'Procesador', value: specs.processor || 'N/D', winner: false },
              { label: 'RAM', value: specs.ram || 'N/D', winner: isBestRam, badge: 'Más RAM' },
              { label: 'Almacenamiento', value: specs.storage || 'N/D', winner: isBestStorage, badge: 'Mayor cap.' },
              { label: 'Batería', value: specs.battery || 'N/D', winner: isBestBattery, badge: 'Mayor mAh' },
              { label: 'Cámara', value: specs.camera || 'N/D', winner: isBestCamera, badge: 'Mayor MP' },
              { label: 'Sistema', value: specs.os || 'N/D', winner: false },
            ];

            return (
              <div
                key={phone.id}
                className="pt-6 md:pt-0 md:px-5 first:pl-0 last:pr-0 flex flex-col justify-between"
              >
                <div>
                  {/* Image Stage */}
                  <div className="relative h-44 rounded-2xl bg-zinc-50 dark:bg-black/60 p-4 flex items-center justify-center mb-4 border border-zinc-200/80 dark:border-white/10">
                    <img
                      src={phone.images?.[0]}
                      alt={phone.name}
                      className="max-h-full object-contain filter drop-shadow-xl"
                    />
                    {isBestPrice && (
                      <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wider shadow-sm">
                        <Trophy className="w-3 h-3" aria-hidden="true" />
                        Mejor precio
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveOne(phone.id, phone.name)}
                      aria-label={`Quitar ${phone.name} de la comparativa`}
                      className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 dark:bg-black/70 hover:bg-zinc-200 dark:hover:bg-white/20 text-zinc-600 dark:text-zinc-300 border border-zinc-200/80 dark:border-white/10 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Identity & Price */}
                  <div className="text-center mb-4">
                    <div className="flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#0071E3] dark:text-blue-400 mb-1">
                      <span>{phone.brand}</span>
                      {phone.modelYear && (
                        <>
                          <span className="text-zinc-400">•</span>
                          <span className="text-zinc-500 dark:text-zinc-400">{phone.modelYear}</span>
                        </>
                      )}
                      {phone.rating && (
                        <>
                          <span className="text-zinc-400">•</span>
                          <span
                            className={`inline-flex items-center gap-0.5 tabular-nums ${
                              isBestRating
                                ? 'text-amber-500 font-extrabold'
                                : 'text-zinc-500 dark:text-zinc-400'
                            }`}
                          >
                            <Star className="w-3 h-3 fill-amber-500 text-amber-500" aria-hidden="true" />
                            {phone.rating}
                          </span>
                        </>
                      )}
                    </div>
                    <h4
                      className="text-lg font-bold tracking-tight text-zinc-900 dark:text-white mb-1"
                      style={{ fontFamily: "'Space Grotesk', -apple-system, sans-serif" }}
                    >
                      {phone.name}
                    </h4>
                    <div
                      className={`text-xl font-bold tabular-nums ${
                        isBestPrice
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-zinc-900 dark:text-white'
                      }`}
                    >
                      ${(phone.price || 0).toLocaleString('en-US')} USD
                    </div>
                  </div>

                  {/* Primary Value Summary */}
                  {(phone.solutions?.[0]?.description || phone.tagline || phone.description) && (
                    <div className="p-3.5 rounded-2xl bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200/80 dark:border-white/10 mb-5">
                      <h5 className="text-[10px] font-bold text-[#0071E3] dark:text-blue-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        Perfil Destacado
                      </h5>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                        {phone.solutions?.[0]?.description || phone.tagline || phone.description}
                      </p>
                    </div>
                  )}

                  {/* Normalized Spec Matrix */}
                  <dl className="space-y-2.5 text-xs">
                    {rows.map((row) => (
                      <div
                        key={row.label}
                        className={`rounded-xl px-3 py-2 border transition-colors ${
                          row.winner
                            ? 'bg-blue-50/80 dark:bg-blue-950/35 border-blue-200 dark:border-blue-800/60'
                            : 'bg-transparent border-zinc-200/70 dark:border-white/[0.07]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <dt className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                            {row.label}
                          </dt>
                          {row.winner && row.badge && (
                            <span className="px-2 py-0.5 rounded-full bg-[#0071E3] text-white text-[9px] font-bold uppercase tracking-wider">
                              {row.badge}
                            </span>
                          )}
                        </div>
                        <dd className="text-zinc-900 dark:text-zinc-100 font-medium leading-snug">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {/* Buy CTA */}
                <div className="pt-6 mt-6 border-t border-zinc-200/80 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => handleAddToCart(phone)}
                    className="w-full py-3 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md cursor-pointer tabular-nums"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>Añadir por ${(phone.price || 0).toLocaleString('en-US')} USD</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
