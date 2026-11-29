import React from 'react';
import Link from 'next/link';
import { Compass, Home, Store } from 'lucide-react';

export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="min-h-screen flex items-center justify-center px-6 py-16 bg-[#FBFBFD] dark:bg-black text-zinc-900 dark:text-[#F5F5F7] outline-none"
    >
      <div className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#121316] border border-zinc-200/90 dark:border-white/15 p-8 sm:p-10 shadow-xl text-center space-y-6">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-zinc-100 dark:bg-white/10 border border-zinc-200 dark:border-white/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
          <Compass className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
            ERROR 404 // CELSTORE PRECISION
          </span>
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-white"
            style={{ fontFamily: "'Space Grotesk', -apple-system, sans-serif" }}
          >
            Dispositivo o ruta no encontrada
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            La pieza que buscás fue retirada del archivo o el enlace ya no existe. Explorá nuestras boutiques oficiales o el catálogo flagship.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link href="/" className="btn-apple-primary w-full sm:w-auto">
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Ir al Catálogo</span>
          </Link>

          <Link href="/boutiques" className="btn-apple-secondary w-full sm:w-auto">
            <Store className="w-4 h-4" aria-hidden="true" />
            <span>Explorar Boutiques</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
