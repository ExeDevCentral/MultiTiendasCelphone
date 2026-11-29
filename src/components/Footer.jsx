'use client';

import React from 'react';
import { useStore } from '../context/StoreContext';
import { playSubtleClick } from '../utils/audioHaptics';

export const Footer = ({ onNavigate }) => {
  const { stores, setActiveStore, setGenerationFilter } = useStore();

  const handleStoreClick = (store) => {
    playSubtleClick();
    setActiveStore(store);
    onNavigate('store_catalog', { storeId: store.id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGenClick = (category) => {
    playSubtleClick();
    setGenerationFilter(category);
    onNavigate('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="w-full bg-[#090A0D] border-t border-white/10 text-zinc-400 select-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Col 1: Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-[#F6F4EF] text-[#090A0D] font-bold text-xs inline-flex items-center justify-center">
                C/
              </span>
              <span
                className="text-base font-semibold tracking-tight text-[#F6F4EF]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                CelStore™ Atelier
              </span>
            </div>
            <p className="text-xs leading-relaxed text-zinc-400 max-w-[30ch]">
              Plataforma multi-boutique de smartphones flagship en titanio, clásicos vintage restaurados y accesorios oficiales.
            </p>
          </div>

          {/* Col 2: Colecciones */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C8AD84]">
              Colecciones
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => handleGenClick('last_2_years')}
                  className="hover:text-[#F6F4EF] transition-colors cursor-pointer"
                >
                  Flagships (2024–2026)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleGenClick('recent_gen')}
                  className="hover:text-[#F6F4EF] transition-colors cursor-pointer"
                >
                  Series (2020–2023)
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleGenClick('vintage_classic')}
                  className="hover:text-[#F6F4EF] transition-colors cursor-pointer"
                >
                  Archivo Vintage
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    playSubtleClick();
                    onNavigate('accessories');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#F6F4EF] transition-colors cursor-pointer"
                >
                  Accesorios oficiales
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Boutiques */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C8AD84]">
              Boutiques
            </h3>
            <ul className="space-y-2 text-xs">
              {stores.map((store) => (
                <li key={store.id}>
                  <button
                    type="button"
                    onClick={() => handleStoreClick(store)}
                    className="hover:text-[#F6F4EF] transition-colors text-left cursor-pointer"
                  >
                    {store.name}
                  </button>
                </li>
              ))}
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => {
                    playSubtleClick();
                    onNavigate('store_selector');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[#C8AD84] hover:underline font-medium cursor-pointer"
                >
                  Ver todas las boutiques
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Consola */}
          <div className="space-y-3">
            <h3 className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C8AD84]">
              Operador
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    playSubtleClick();
                    onNavigate('admin_login');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-[#F6F4EF] hover:text-[#C8AD84] font-medium transition-colors cursor-pointer"
                >
                  Consola de administrador
                </button>
              </li>
              <li className="text-zinc-500 leading-relaxed">
                Gestión local de inventario y simulación de pedidos sin consumir cuotas cloud.
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 text-[11px] font-mono text-zinc-500">
          <p>© 2026 CelStore™ Atelier</p>
          <p>
            Desarrollado por{' '}
            <a
              href="https://exepaginasweb.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-300 hover:text-[#C8AD84] transition-colors"
            >
              exepaginasweb.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
};
