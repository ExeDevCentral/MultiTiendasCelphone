'use client';

import React from 'react';
import { Scale, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { playSubtleClick } from '../utils/audioHaptics';

export const ComparisonDock = () => {
  const {
    comparedProducts,
    removeCompare,
    clearCompare,
    isCompareOpen,
    setIsCompareOpen,
  } = useStore();

  if (comparedProducts.length === 0 || isCompareOpen) return null;

  return (
    <aside
      aria-label="Barra de comparación de smartphones"
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-xl"
    >
      <div className="rounded-2xl bg-white/95 dark:bg-[#111216]/95 backdrop-blur-2xl border border-zinc-200 dark:border-white/15 shadow-[0_18px_50px_rgba(0,0,0,0.22)] dark:shadow-[0_18px_50px_rgba(0,0,0,0.75)] px-3.5 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/60 flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" aria-hidden="true" />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto">
            {comparedProducts.map((phone) => (
              <div
                key={phone.id}
                className="flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full bg-zinc-100 dark:bg-white/10 border border-zinc-200/80 dark:border-white/10 shrink-0"
              >
                {phone.images?.[0] && (
                  <img
                    src={phone.images[0]}
                    alt={phone.name}
                    className="w-5 h-5 rounded-full object-cover bg-white dark:bg-black"
                  />
                )}
                <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 max-w-[92px] truncate">
                  {phone.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    playSubtleClick();
                    removeCompare(phone.id);
                  }}
                  className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                  aria-label={`Quitar ${phone.name} del comparador`}
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              playSubtleClick();
              clearCompare();
            }}
            className="hidden sm:inline-flex text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-white px-2 py-1.5 cursor-pointer"
          >
            Limpiar
          </button>

          <button
            type="button"
            onClick={() => {
              playSubtleClick();
              setIsCompareOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer tabular-nums"
          >
            <span>Comparar ({comparedProducts.length}/3)</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </aside>
  );
};
