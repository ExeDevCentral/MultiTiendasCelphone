'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { X, RotateCw, Box } from 'lucide-react';
import { RealPhone3DViewer } from './RealPhone3DModel';
import { WebGLErrorBoundary } from './WebGLErrorBoundary';
import { TITANIUM_FINISHES } from '../data/cinematicContent';
import { playSubtleClick } from '../utils/audioHaptics';

interface Studio3DInspectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  productName: string;
  selectedFinishName: string;
  onSelectFinish: (finishName: string) => void;
  fallbackImages?: string[];
}

export const Studio3DInspectorModal: React.FC<Studio3DInspectorModalProps> = ({
  isOpen,
  onClose,
  productName,
  selectedFinishName,
  onSelectFinish,
  fallbackImages = ['/images/cinema/beat-1-establish.jpg'],
}) => {
  const [autoRotate, setAutoRotate] = useState(true);

  const activeFinish =
    TITANIUM_FINISHES.find((f) => f.name === selectedFinishName) || TITANIUM_FINISHES[0];

  useEffect(() => {
    if (!isOpen) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setAutoRotate(false);
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-3d-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#06070A]/88 backdrop-blur-xl"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl rounded-3xl bg-[#0D0F14] border border-white/12 shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden text-[#F5F3EE]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Studio Bar */}
        <div className="flex items-center justify-between px-5 sm:px-7 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#C8AD84]/15 text-[#C8AD84]">
              <Box className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="studio-3d-modal-title"
                className="text-base sm:text-lg font-semibold tracking-tight text-white"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {productName} — Inspección 3D 360°
              </h2>
              <p className="text-xs text-zinc-400">
                Arrastrá para orbitar el chasis o usá la rueda para acercar los lentes.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSubtleClick();
                setAutoRotate((prev) => !prev);
              }}
              aria-pressed={autoRotate}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                autoRotate
                  ? 'bg-[#C8AD84] text-[#090A0D] border-[#C8AD84]'
                  : 'bg-white/5 text-zinc-200 border-white/15 hover:bg-white/10'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{autoRotate ? 'Rotación activa' : 'Rotación pausada'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar visor 3D"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/8 hover:bg-white/16 text-zinc-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 3D Canvas Stage */}
        <div className="relative h-[54vh] min-h-[340px] max-h-[560px] w-full bg-[radial-gradient(circle_at_50%_40%,#1A1E28_0%,#090A0D_74%)]">
          <WebGLErrorBoundary fallbackImages={fallbackImages} height="100%">
            <Suspense
              fallback={
                <div className="h-full w-full flex flex-col items-center justify-center gap-4 text-zinc-400">
                  <img
                    src="/images/cinema/beat-1-establish.webp"
                    alt={productName}
                    className="h-44 object-contain opacity-60"
                  />
                  <span className="text-xs font-mono tracking-wider uppercase">
                    Inicializando cámara 3D...
                  </span>
                </div>
              }
            >
              <RealPhone3DViewer
                productName={productName}
                activeColorHex={activeFinish.threeHex}
                autoRotate={autoRotate}
              />
            </Suspense>
          </WebGLErrorBoundary>
        </div>

        {/* Finish Swatches Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 sm:px-7 py-4 border-t border-white/10 bg-[#0A0B0F]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-zinc-400 mr-1">Acabado:</span>
            {TITANIUM_FINISHES.map((finish) => {
              const active = finish.name === activeFinish.name;
              return (
                <button
                  key={finish.name}
                  type="button"
                  onClick={() => {
                    playSubtleClick();
                    onSelectFinish(finish.name);
                  }}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-[#090A0D] border-white'
                      : 'bg-white/5 text-zinc-300 border-white/12 hover:border-white/30'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full border border-black/25"
                    style={{ backgroundColor: finish.hex }}
                    aria-hidden="true"
                  />
                  <span>{finish.shortName}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[11px] font-mono text-zinc-500">ESC para volver a la página</span>
        </div>
      </div>
    </div>
  );
};
