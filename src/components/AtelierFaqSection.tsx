'use client';

import React, { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { ATELIER_FAQ, WHATSAPP_CONCIERGE_URL } from '../data/cinematicContent';

/**
 * Editable FAQ + honest integration status & direct WhatsApp concierge band.
 * Content lives in src/data/cinematicContent.ts cleanly separated from UI logic.
 */
export const AtelierFaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string | null>(ATELIER_FAQ[0].id);

  return (
    <section
      aria-labelledby="atelier-faq-heading"
      className="w-full border-t border-zinc-200/80 dark:border-white/10 bg-[#F4F2EE] dark:bg-[#0D0F14] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        {/* Left column: Concierge & Transparent Integration Status */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-3">
            <p className="text-xs font-mono text-[#9A7B4F] dark:text-[#C8AD84] tracking-[0.14em] uppercase">
              Atención & Transparencia
            </p>
            <h2
              id="atelier-faq-heading"
              className="text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-900 dark:text-[#F6F4EF] leading-[1.08]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Consultá stock real o coordiná tu entrega directamente.
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-[48ch]">
              Nuestro canal de WhatsApp Business conecta directo con ventas para verificar disponibilidad por color, capacidad y modalidad de envío.
            </p>
          </div>

          <div className="pt-1">
            <a
              href={WHATSAPP_CONCIERGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-zinc-950 hover:bg-zinc-800 dark:bg-[#F6F4EF] dark:hover:bg-white text-white dark:text-[#090A0D] font-semibold text-sm transition-colors"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Escribir por WhatsApp Business</span>
            </a>
          </div>

          <div className="pt-5 border-t border-zinc-300/70 dark:border-white/12 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
            <p className="font-mono uppercase tracking-wider text-zinc-800 dark:text-zinc-200">
              Estado de integraciones
            </p>
            <p>
              <strong className="text-zinc-900 dark:text-zinc-100">Conectado:</strong> WhatsApp Business (+54 9 341 687-4786), carrito local persistente, comparador técnico y visor 3D.
            </p>
            <p>
              <strong className="text-zinc-900 dark:text-zinc-100">Modo entorno local/demo:</strong> El checkout online y la sincronización en la nube operan en modo simulación cuando no hay credenciales productivas de Mercado Pago o Supabase configuradas.
            </p>
          </div>
        </div>

        {/* Right column: Accessible Accordion FAQ */}
        <div className="lg:col-span-7 divide-y divide-zinc-300/70 dark:divide-white/12 border-t border-b border-zinc-300/70 dark:border-white/12">
          {ATELIER_FAQ.map((item) => {
            const expanded = openId === item.id;
            const panelId = `${item.id}-panel`;
            const buttonId = `${item.id}-button`;

            return (
              <div key={item.id} className="py-5">
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={panelId}
                    onClick={() => setOpenId(expanded ? null : item.id)}
                    className="w-full min-h-[44px] flex items-center justify-between gap-4 text-left text-base sm:text-lg font-medium text-zinc-900 dark:text-[#F6F4EF] hover:text-[#0071E3] dark:hover:text-[#C8AD84] transition-colors cursor-pointer"
                  >
                    <span>{item.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`w-5 h-5 shrink-0 text-zinc-500 transition-transform duration-200 ${
                        expanded ? 'rotate-180 text-[#9A7B4F] dark:text-[#C8AD84]' : ''
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!expanded}
                  className="pt-3 pr-8 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-[62ch]"
                >
                  {item.answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
