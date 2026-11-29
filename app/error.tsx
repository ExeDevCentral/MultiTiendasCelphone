'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('[CelStore Error Boundary]', error);
  }, [error]);

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen flex items-center justify-center px-6 py-16 bg-[#FBFBFD] dark:bg-black text-zinc-900 dark:text-[#F5F5F7] outline-none"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#121316] border border-zinc-200/90 dark:border-white/15 p-8 sm:p-10 shadow-xl text-center space-y-6">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <AlertTriangle className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            CELSTORE // RECUPERACIÓN DE SISTEMA
          </span>
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-white"
            style={{ fontFamily: "'Space Grotesk', -apple-system, sans-serif" }}
          >
            Interrupción momentánea en el Atelier
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Ocurrió un error inesperado al cargar esta vista. Tu carrito y boutiques siguen intactos.
          </p>
          {error?.digest && (
            <p className="text-[11px] font-mono text-zinc-400 dark:text-zinc-500 pt-1">
              Ref: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="btn-apple-primary w-full sm:w-auto"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Reintentar ahora</span>
          </button>

          <Link
            href="/"
            className="btn-apple-secondary w-full sm:w-auto"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Volver al Catálogo</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
