'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Box, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { Product } from '../types/database';
import { useCart } from '../context/CartContext';
import { playCartSuccess, playSpatialOpen, playSubtleClick } from '../utils/audioHaptics';
import { showLuxuryNotification } from './LuxuryToaster';
import { Studio3DInspectorModal } from './Studio3DInspectorModal';
import { BorderBeam, DecodeText, Magnetic } from './fx';
import {
  CINEMA_ASSET_MANIFEST,
  CINEMA_COPY,
  STORAGE_TIERS,
  TITANIUM_FINISHES,
  type StorageTierOption,
} from '../data/cinematicContent';
import {
  computeCoverCrop,
  computeScrollProgress,
  evaluateCinematicFrame,
  getBeatTargetScrollY,
  type CinematicFrameState,
} from '../lib/cinematicTimeline';

interface CinematicScrollHeroProps {
  flagshipProduct: Product;
  onOpenDetail?: (product: Product) => void;
}

const INITIAL_FRAME: CinematicFrameState = evaluateCinematicFrame(0);

/**
 * Dedicated 3-beat scroll-driven cinematic hero sequence.
 *
 * Architecture choices (documented per specification):
 * - Uses native scroll progress mapped deterministically [0..1] across a bounded sticky container.
 * - Renders an immediate SSR/first-paint poster (<picture>) with zero full-page percentage loaders.
 * - Draws 3 studio-grade pre-decoded WebP/JPG keyframes to a DPR-capped <canvas> (<=1.5x mobile, <=2x desktop)
 *   with continuous optical dolly/pan choreography and cross-dissolve, keeping the last decoded frame visible
 *   so fast scrolling never flashes blank frames.
 * - Collapses cleanly into a dignified static 3-section flow under `prefers-reduced-motion: reduce`.
 * - Interactive 360° WebGL 3D inspection opens on demand in a modal so OrbitControls never hijacks page scroll.
 */
export const CinematicScrollHero: React.FC<CinematicScrollHeroProps> = ({
  flagshipProduct,
  onOpenDetail,
}) => {
  const { addToCart, setIsCartOpen } = useCart();

  const containerRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const decodedFramesRef = useRef<(HTMLImageElement | null)[]>([null, null, null, null]);
  const lastValidFrameRef = useRef<HTMLImageElement | null>(null);
  const progressRef = useRef<number>(0);
  const frameStateRef = useRef<CinematicFrameState>(INITIAL_FRAME);
  const rafIdRef = useRef<number | null>(null);
  const isMobileViewportRef = useRef<boolean>(false);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [canvasReady, setCanvasReady] = useState(false);
  const [mediaLoadFailed, setMediaLoadFailed] = useState(false);
  const [frameState, setFrameState] = useState<CinematicFrameState>(INITIAL_FRAME);

  const [selectedFinishName, setSelectedFinishName] = useState<string>(TITANIUM_FINISHES[0].name);
  const [selectedStorage, setSelectedStorage] = useState<StorageTierOption['id']>('512GB');
  const [is3DModalOpen, setIs3DModalOpen] = useState(false);

  const activeFinish =
    TITANIUM_FINISHES.find((f) => f.name === selectedFinishName) || TITANIUM_FINISHES[0];
  const activeTier =
    STORAGE_TIERS.find((t) => t.id === selectedStorage) || STORAGE_TIERS[1];

  // Respect prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Draw deterministic frame onto DPR-capped canvas without ever flashing blank frames
  const drawCanvasFrame = useCallback(
    (state: CinematicFrameState) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      if (width <= 0 || height <= 0) return;

      // Obsidian gallery base (never pure #000000)
      ctx.fillStyle = '#090A0D';
      ctx.fillRect(0, 0, width, height);

      const isMobile = isMobileViewportRef.current;
      let drewAnyLayer = false;

      for (let i = 0; i < CINEMA_ASSET_MANIFEST.length; i++) {
        const weight = state.weights[i];
        if (weight <= 0.004) continue;

        const img = decodedFramesRef.current[i] || lastValidFrameRef.current;
        if (!img || !img.complete || img.naturalWidth === 0) continue;

        const asset = CINEMA_ASSET_MANIFEST[i];
        const focal = isMobile ? asset.mobileFocal : asset.desktopFocal;
        const pose = state.poses[i];

        const crop = computeCoverCrop(
          img.naturalWidth,
          img.naturalHeight,
          width,
          height,
          focal.x,
          focal.y,
          pose.scale,
          isMobile ? pose.panX * 0.45 : pose.panX,
          isMobile ? pose.panY * 0.45 : pose.panY
        );

        ctx.save();
        ctx.globalAlpha = weight;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
        ctx.restore();
        drewAnyLayer = true;
      }

      // If rapid scroll jumped ahead before the target frame decoded, keep the last decoded frame visible
      if (!drewAnyLayer && lastValidFrameRef.current && lastValidFrameRef.current.naturalWidth > 0) {
        const fallbackImg = lastValidFrameRef.current;
        const crop = computeCoverCrop(
          fallbackImg.naturalWidth,
          fallbackImg.naturalHeight,
          width,
          height,
          isMobile ? 0.5 : 0.56,
          0.5,
          1.02,
          0,
          0
        );
        ctx.drawImage(fallbackImg, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
      }

      // Subtle directional champagne rim-light sweep driven deterministically by scroll progress
      const sheenCenterX = width * state.sheenX;
      const sheenGrad = ctx.createRadialGradient(
        sheenCenterX,
        height * 0.34,
        width * 0.02,
        sheenCenterX,
        height * 0.42,
        width * 0.46
      );
      sheenGrad.addColorStop(0, 'rgba(200, 173, 132, 0.09)');
      sheenGrad.addColorStop(0.5, 'rgba(200, 173, 132, 0.02)');
      sheenGrad.addColorStop(1, 'rgba(9, 10, 13, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(0, 0, width, height);
    },
    []
  );

  // Preload and decode the 3 viewport-appropriate studio keyframes (bounded memory: 3 frames total)
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;

    let cancelled = false;
    let failedCount = 0;

    const isPortraitLayout = () =>
      window.innerWidth < 768 || window.innerWidth / Math.max(1, window.innerHeight) < 0.95;

    const loadFramesForViewport = () => {
      const portrait = isPortraitLayout();
      isMobileViewportRef.current = portrait;
      failedCount = 0;

      CINEMA_ASSET_MANIFEST.forEach((asset, index) => {
        const primaryUrl = portrait ? asset.mobileWebp : asset.desktopWebp;
        const fallbackUrl = portrait ? asset.mobileFallback : asset.desktopFallback;

        const loadUrl = (url: string, allowFallback: boolean) => {
          const img = new Image();
          img.decoding = 'async';
          img.onload = async () => {
            if (cancelled) return;
            try {
              if (typeof img.decode === 'function') {
                await img.decode();
              }
            } catch {
              // Decode promise rejection is safe to ignore when onload succeeded
            }
            if (cancelled) return;
            decodedFramesRef.current[index] = img;
            if (!lastValidFrameRef.current || index === 0) {
              lastValidFrameRef.current = img;
            }
            setMediaLoadFailed(false);
            setCanvasReady(true);
            drawCanvasFrame(frameStateRef.current);
          };
          img.onerror = () => {
            if (cancelled) return;
            if (allowFallback && fallbackUrl !== url) {
              loadUrl(fallbackUrl, false);
              return;
            }
            failedCount += 1;
            if (failedCount >= CINEMA_ASSET_MANIFEST.length) {
              setMediaLoadFailed(true);
            }
          };
          img.src = url;
        };

        loadUrl(primaryUrl, true);
      });
    };

    loadFramesForViewport();

    // Reload portrait vs widescreen crop whenever crossing portrait/landscape threshold
    const bpQuery = window.matchMedia('(max-width: 767px), (max-aspect-ratio: 19/20)');
    const handleBreakpointChange = () => {
      loadFramesForViewport();
    };
    bpQuery.addEventListener('change', handleBreakpointChange);

    return () => {
      cancelled = true;
      bpQuery.removeEventListener('change', handleBreakpointChange);
    };
  }, [reducedMotion, drawCanvasFrame]);

  // Size canvas cleanly with DPR cap and keep scroll-to-scene mapping deterministic on scroll/resize/refresh
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;

    const resizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const isPortrait =
        window.innerWidth < 768 || window.innerWidth / Math.max(1, window.innerHeight) < 0.95;
      isMobileViewportRef.current = isPortrait;
      const maxDpr = window.innerWidth < 768 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const nextW = Math.max(1, Math.round(rect.width * dpr));
      const nextH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };

    const syncFromScroll = () => {
      rafIdRef.current = null;
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const nextProgress = computeScrollProgress(rect.top, rect.height, window.innerHeight);
      progressRef.current = nextProgress;

      const nextState = evaluateCinematicFrame(nextProgress);
      frameStateRef.current = nextState;

      drawCanvasFrame(nextState);
      setFrameState(nextState);
    };

    const scheduleSync = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(syncFromScroll);
    };

    const handleResize = () => {
      resizeCanvas();
      scheduleSync();
    };

    resizeCanvas();
    // Immediate sync handles mid-page reload or direct anchor jump deterministically
    syncFromScroll();

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', handleResize);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [reducedMotion, drawCanvasFrame]);

  const jumpToBeat = useCallback((beatIndex: 0 | 1 | 2 | 3) => {
    playSubtleClick();
    if (reducedMotion) {
      const targetEl = document.getElementById(`cinema-static-beat-${beatIndex}`);
      targetEl?.scrollIntoView({ behavior: 'auto', block: 'start' });
      return;
    }
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return;
    const rect = container.getBoundingClientRect();
    const containerOffsetTop = rect.top + window.scrollY;
    const targetY = getBeatTargetScrollY(containerOffsetTop, rect.height, window.innerHeight, beatIndex);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, [reducedMotion]);

  const jumpToCatalog = useCallback(() => {
    playSubtleClick();
    const el = document.getElementById('catalog');
    if (el) {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }, [reducedMotion]);

  const handleBuy = useCallback(() => {
    playCartSuccess();
    addToCart(flagshipProduct, {
      color: activeFinish.name,
      storage: activeTier.id,
      price: activeTier.priceUsd,
    });
    showLuxuryNotification(
      'ORDEN REGISTRADA EN CARRITO',
      `${flagshipProduct.name} · ${activeFinish.name} · ${activeTier.label} — $${activeTier.priceUsd.toLocaleString('en-US')} USD`
    );
    setIsCartOpen(true);
  }, [addToCart, flagshipProduct, activeFinish.name, activeTier, setIsCartOpen]);

  const handleOpen3DInspector = useCallback(() => {
    playSpatialOpen();
    setIs3DModalOpen(true);
  }, []);

  // Shared live Flagship Configurator panel (used in Beat 3 AND in Reduced Motion static view)
  const renderConfiguratorPanel = (isInteractive: boolean) => (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="text-xs font-mono text-[#C8AD84] tracking-[0.14em] uppercase">
          {CINEMA_COPY.beats.resolve.kicker}
        </p>
        <h2
          className="text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold tracking-tight text-[#F6F4EF] leading-[1.06]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {CINEMA_COPY.beats.resolve.headline}
        </h2>
        <p className="text-sm sm:text-base text-zinc-300 max-w-md leading-relaxed">
          {CINEMA_COPY.beats.resolve.subheadline}
        </p>
      </div>

      {/* Finish selector */}
      <div className="space-y-2.5 pt-2 border-t border-white/12">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <span className="text-zinc-400">Acabado en titanio</span>
          <span className="font-medium text-[#F6F4EF]">{activeFinish.name}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {TITANIUM_FINISHES.map((finish) => {
            const active = finish.name === activeFinish.name;
            return (
              <button
                key={finish.name}
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                aria-pressed={active}
                onClick={() => {
                  playSubtleClick();
                  setSelectedFinishName(finish.name);
                }}
                className={`min-h-[40px] inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F6F4EF] text-[#090A0D] border-[#F6F4EF]'
                    : 'bg-white/[0.05] text-zinc-200 border-white/15 hover:border-white/35'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full border border-black/30 shrink-0"
                  style={{ backgroundColor: finish.hex }}
                  aria-hidden="true"
                />
                <span>{finish.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Storage selector */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs sm:text-sm">
          <span className="text-zinc-400">Capacidad NVMe</span>
          <span className="font-mono font-semibold text-[#C8AD84] tabular-nums">
            ${activeTier.priceUsd.toLocaleString('en-US')} USD
          </span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {STORAGE_TIERS.map((tier) => {
            const active = tier.id === activeTier.id;
            return (
              <button
                key={tier.id}
                type="button"
                tabIndex={isInteractive ? 0 : -1}
                aria-pressed={active}
                onClick={() => {
                  playSubtleClick();
                  setSelectedStorage(tier.id);
                }}
                className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#0071E3] border-[#0071E3] text-white'
                    : 'bg-white/[0.04] border-white/15 text-zinc-200 hover:border-white/35'
                }`}
              >
                {tier.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Primary Action Strip */}
      <div className="flex flex-wrap items-center gap-2.5 pt-2">
        <button
          type="button"
          tabIndex={isInteractive ? 0 : -1}
          onClick={handleBuy}
          className="min-h-[48px] px-6 py-3 rounded-full bg-[#F6F4EF] hover:bg-white active:scale-[0.98] text-[#090A0D] font-semibold text-sm inline-flex items-center gap-2 transition-all cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
          <span>{CINEMA_COPY.beats.resolve.buyCta}</span>
        </button>

        <button
          type="button"
          tabIndex={isInteractive ? 0 : -1}
          onClick={handleOpen3DInspector}
          className="min-h-[48px] px-5 py-3 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/20 text-[#F6F4EF] font-medium text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
        >
          <Box className="w-4 h-4 text-[#C8AD84]" aria-hidden="true" />
          <span>{CINEMA_COPY.beats.resolve.inspect3DCta}</span>
        </button>

        {onOpenDetail && (
          <button
            type="button"
            tabIndex={isInteractive ? 0 : -1}
            onClick={() => onOpenDetail(flagshipProduct)}
            aria-label="Ver ficha técnica completa del iPhone 16 Pro Max"
            className="min-h-[48px] px-4 py-3 rounded-full bg-[#090A0D]/70 hover:bg-[#090A0D]/90 border border-white/18 text-[#F6F4EF] text-sm font-medium inline-flex items-center gap-1.5 backdrop-blur-md transition-colors cursor-pointer"
          >
            <span>{CINEMA_COPY.beats.resolve.detailCta}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );

  // STRONG STATIC VERSION FOR REDUCED MOTION (normal document flow, zero pinning/scrubbing)
  if (reducedMotion) {
    return (
      <>
        <section
          aria-label="Presentación flagship CelStore Atelier"
          className="w-full bg-[#090A0D] text-[#F6F4EF] border-b border-white/10"
        >
          {/* Beat 1 Static */}
          <div
            id="cinema-static-beat-0"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-mono text-[#C8AD84] tracking-[0.14em] uppercase">
                <DecodeText text={CINEMA_COPY.beats.establish.kicker} />
              </p>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.04] whitespace-pre-line"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {CINEMA_COPY.beats.establish.headline}
              </h1>
              <p className="text-base sm:text-lg text-zinc-300 max-w-xl leading-relaxed">
                {CINEMA_COPY.beats.establish.subheadline}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Magnetic>
                  <a
                    href="#cinema-static-beat-2"
                    className="min-h-[48px] px-6 py-3 rounded-full bg-[#F6F4EF] text-[#090A0D] font-semibold text-sm inline-flex items-center gap-2"
                  >
                    <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                    <span>{CINEMA_COPY.beats.establish.primaryCta}</span>
                  </a>
                </Magnetic>
                <button
                  type="button"
                  onClick={jumpToCatalog}
                  className="min-h-[48px] px-5 py-3 rounded-full border border-white/20 text-zinc-200 text-sm font-medium cursor-pointer"
                >
                  {CINEMA_COPY.beats.establish.secondaryCta}
                </button>
              </div>
            </div>
            <div className="lg:col-span-6">
              <img
                src={CINEMA_ASSET_MANIFEST[0].desktopWebp}
                alt={CINEMA_ASSET_MANIFEST[0].alt}
                className="w-full rounded-2xl border border-white/10 object-cover aspect-[16/10]"
              />
            </div>
          </div>

          {/* Beat 2 Static */}
          <div
            id="cinema-static-beat-1"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-6 order-2 lg:order-1">
              <img
                src={CINEMA_ASSET_MANIFEST[1].desktopWebp}
                alt={CINEMA_ASSET_MANIFEST[1].alt}
                className="w-full rounded-2xl border border-white/10 object-cover aspect-[16/10]"
                loading="lazy"
              />
            </div>
            <div className="lg:col-span-6 order-1 lg:order-2 space-y-5">
              <p className="text-xs font-mono text-[#C8AD84] tracking-[0.14em] uppercase">
                {CINEMA_COPY.beats.optics.kicker}
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.08] whitespace-pre-line"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {CINEMA_COPY.beats.optics.headline}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 pt-3">
                {CINEMA_COPY.beats.optics.specs.map((spec) => (
                  <div key={spec.label} className="pt-3 border-t border-white/15">
                    <span className="text-xs font-mono text-zinc-400 block">{spec.label}</span>
                    <span className="text-sm font-medium text-[#F6F4EF] mt-0.5 block">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Beat 3 Static — Craft */}
          <div
            id="cinema-static-beat-2"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-mono text-[#C8AD84] tracking-[0.14em] uppercase">
                {CINEMA_COPY.beats.craft.kicker}
              </p>
              <h2
                className="text-3xl sm:text-4xl font-semibold tracking-tight leading-[1.08] whitespace-pre-line"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {CINEMA_COPY.beats.craft.headline}
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-lg">
                {CINEMA_COPY.beats.craft.subheadline}
              </p>
            </div>
            <div className="lg:col-span-6">
              <img
                src={CINEMA_ASSET_MANIFEST[2].desktopWebp}
                alt={CINEMA_ASSET_MANIFEST[2].alt}
                className="w-full rounded-2xl border border-white/10 object-cover aspect-[16/10]"
                loading="lazy"
              />
            </div>
          </div>

          {/* Beat 4 Static — Resolve */}
          <div
            id="cinema-static-beat-3"
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-6">{renderConfiguratorPanel(true)}</div>
            <div className="lg:col-span-6">
              <img
                src={CINEMA_ASSET_MANIFEST[3].desktopWebp}
                alt={CINEMA_ASSET_MANIFEST[3].alt}
                className="w-full rounded-2xl border border-white/10 object-cover aspect-[16/10]"
                loading="lazy"
              />
            </div>
          </div>
        </section>

        <Studio3DInspectorModal
          isOpen={is3DModalOpen}
          onClose={() => setIs3DModalOpen(false)}
          productName={flagshipProduct.name}
          selectedFinishName={selectedFinishName}
          onSelectFinish={setSelectedFinishName}
          fallbackImages={[CINEMA_ASSET_MANIFEST[0].desktopFallback]}
        />
      </>
    );
  }

  const [copy0, copy1, copy2, copy3] = frameState.copyStates;

  return (
    <>
      <section
        ref={containerRef}
        aria-label="Secuencia cinematográfica flagship CelStore Atelier"
        className="relative w-full h-[360dvh] bg-[#090A0D] text-[#F6F4EF]"
      >
        {/* Bounded Sticky Viewport Stage sized below sticky header so fold + mobile dock never clip */}
        <div className="sticky top-14 sm:top-16 h-[calc(100dvh-5.5rem)] md:h-[calc(100dvh-6rem)] w-full overflow-hidden bg-[#090A0D]">
          {/* 1. Immediate First-Paint Poster (renders instantly; never blocked by a percentage loader) */}
          {!mediaLoadFailed ? (
            <picture
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${
                canvasReady ? 'opacity-0' : 'opacity-100'
              }`}
            >
              <source
                media="(max-width: 767px), (max-aspect-ratio: 19/20)"
                srcSet={CINEMA_ASSET_MANIFEST[0].mobileWebp}
                type="image/webp"
              />
              <source srcSet={CINEMA_ASSET_MANIFEST[0].desktopWebp} type="image/webp" />
              <img
                src={CINEMA_ASSET_MANIFEST[0].desktopFallback}
                alt={CINEMA_ASSET_MANIFEST[0].alt}
                fetchPriority="high"
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-[50%_50%] lg:object-[54%_50%]"
              />
            </picture>
          ) : (
            /* Graceful Architectural Fallback if studio media fails to load */
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_72%_48%,#232732_0%,#0F1117_48%,#090A0D_82%)]"
            />
          )}

          {/* 2. Deterministic Scroll-Scrubbed Optical Canvas */}
          {!mediaLoadFailed && (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className={`absolute inset-0 w-full h-full block pointer-events-none transition-opacity duration-200 ${
                canvasReady ? 'opacity-100' : 'opacity-0'
              }`}
            />
          )}

          {/* 3. Subtle Selected-Finish Ambient Lighting Wash (Beat 4 feedback) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none transition-colors duration-500"
            style={{
              background: `radial-gradient(circle at 70% 48%, ${activeFinish.stageTint}, transparent 58%)`,
              opacity: frameState.weights[3] * 0.95,
            }}
          />

          {/* 4. Contrast-Protecting Editorial Scrims (Desktop left scrim + Mobile upper/lower scrim) */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(90deg, rgba(9,10,13,0.94) 0%, rgba(9,10,13,0.78) 36%, rgba(9,10,13,0.14) 58%, rgba(9,10,13,0.0) 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="lg:hidden absolute inset-0 pointer-events-none"
            style={{
              background:
                'linear-gradient(180deg, rgba(9,10,13,0.95) 0%, rgba(9,10,13,0.78) 44%, rgba(9,10,13,0.22) 70%, rgba(9,10,13,0.86) 100%)',
            }}
          />

          {/* 5. Foreground Editorial Copy & Interactive Layers */}
          <div className="relative z-10 h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-7 pb-24 md:pb-6 flex flex-col justify-between pointer-events-none">
            {/* Three Synchronized Narrative Beats anchored cleanly in the Left/Top Safe Zone */}
            <div className="relative flex-1 flex items-start md:items-center">
              {/* BEAT 1: ESTABLISH — Readable immediately before scrolling */}
              <div
                aria-hidden={!copy0.interactive}
                style={{
                  opacity: copy0.opacity,
                  transform: `translate3d(0, ${copy0.translateY}px, 0)`,
                }}
                className={`w-full max-w-xl will-change-transform ${
                  copy0.interactive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="space-y-4 sm:space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-px bg-[#C8AD84]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#C8AD84] tracking-[0.14em] uppercase">
                      <DecodeText text={CINEMA_COPY.beats.establish.kicker} />
                    </span>
                  </div>

                  <h1
                    className="text-[clamp(2.15rem,5vw,4.35rem)] font-semibold tracking-[-0.03em] text-[#F6F4EF] leading-[1.03] whitespace-pre-line"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {CINEMA_COPY.beats.establish.headline}
                  </h1>

                  <p className="text-sm sm:text-base lg:text-lg text-zinc-300 max-w-[54ch] leading-relaxed">
                    {CINEMA_COPY.beats.establish.subheadline}
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <Magnetic>
                      <button
                        type="button"
                        tabIndex={copy0.interactive ? 0 : -1}
                        onClick={() => jumpToBeat(3)}
                        className="min-h-[48px] px-6 py-3 rounded-full bg-[#F6F4EF] hover:bg-white active:scale-[0.98] text-[#090A0D] font-semibold text-sm inline-flex items-center gap-2 transition-all cursor-pointer"
                      >
                        <span>{CINEMA_COPY.beats.establish.primaryCta}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </Magnetic>

                    <button
                      type="button"
                      tabIndex={copy0.interactive ? 0 : -1}
                      onClick={jumpToCatalog}
                      className="min-h-[48px] px-5 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/18 text-[#F6F4EF] font-medium text-sm transition-colors cursor-pointer"
                    >
                      {CINEMA_COPY.beats.establish.secondaryCta}
                    </button>

                    <span className="hidden sm:inline-flex items-baseline gap-1.5 pl-2 text-xs text-zinc-400">
                      <span>{CINEMA_COPY.beats.establish.startingLabel}</span>
                      <strong className="font-mono text-sm text-[#F6F4EF] tabular-nums">
                        $1,199 USD
                      </strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* BEAT 2: REVEAL DETAIL — Sapphire Optics & A18 Pro Verified Specs */}
              <div
                aria-hidden={!copy1.interactive}
                style={{
                  opacity: copy1.opacity,
                  transform: `translate3d(0, ${copy1.translateY}px, 0)`,
                }}
                className={`absolute inset-x-0 top-0 md:top-1/2 md:-translate-y-1/2 w-full max-w-[450px] will-change-transform ${
                  copy1.interactive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="space-y-4 sm:space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-px bg-[#C8AD84]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#C8AD84] tracking-[0.14em] uppercase">
                      {CINEMA_COPY.beats.optics.kicker}
                    </span>
                  </div>

                  <h2
                    className="text-[clamp(1.85rem,3.6vw,3.15rem)] font-semibold tracking-[-0.025em] text-[#F6F4EF] leading-[1.06] whitespace-pre-line"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {CINEMA_COPY.beats.optics.headline}
                  </h2>

                  <p className="text-sm sm:text-base text-zinc-300 max-w-[42ch] leading-relaxed">
                    {CINEMA_COPY.beats.optics.subheadline}
                  </p>

                  {/* Hairline Architectural Spec Grid */}
                  <dl className="grid grid-cols-2 gap-x-5 gap-y-3.5 pt-2 max-w-[440px]">
                    {CINEMA_COPY.beats.optics.specs.map((spec) => (
                      <div key={spec.label} className="pt-2.5 border-t border-white/16">
                        <dt className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
                          {spec.label}
                        </dt>
                        <dd className="text-xs sm:text-sm font-medium text-[#F6F4EF] mt-1 tabular-nums">
                          {spec.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* BEAT 3: ARCHITECTURAL TITANIUM RAIL & CRAFT */}
              <div
                aria-hidden={!copy2.interactive}
                style={{
                  opacity: copy2.opacity,
                  transform: `translate3d(0, ${copy2.translateY}px, 0)`,
                }}
                className={`absolute inset-x-0 top-0 md:top-1/2 md:-translate-y-1/2 w-full max-w-[465px] will-change-transform ${
                  copy2.interactive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                <div className="space-y-4 sm:space-y-5">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-px bg-[#C8AD84]" aria-hidden="true" />
                    <span className="text-xs font-mono text-[#C8AD84] tracking-[0.14em] uppercase">
                      {CINEMA_COPY.beats.craft.kicker}
                    </span>
                  </div>

                  <h2
                    className="text-[clamp(1.85rem,3.6vw,3.15rem)] font-semibold tracking-[-0.025em] text-[#F6F4EF] leading-[1.06] whitespace-pre-line"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {CINEMA_COPY.beats.craft.headline}
                  </h2>

                  <p className="text-sm sm:text-base text-zinc-300 max-w-[44ch] leading-relaxed">
                    {CINEMA_COPY.beats.craft.subheadline}
                  </p>

                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-3 pt-2 max-w-[460px]">
                    {CINEMA_COPY.beats.craft.details.map((item) => (
                      <div key={item.label} className="pt-2.5 border-t border-white/16">
                        <dt className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
                          {item.label}
                        </dt>
                        <dd className="text-xs sm:text-sm font-medium text-[#F6F4EF] mt-1 tabular-nums">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              {/* BEAT 4: RESOLVE — Live Interactive Configurator & 3D Studio Launcher */}
              <div
                aria-hidden={!copy3.interactive}
                style={{
                  opacity: copy3.opacity,
                  transform: `translate3d(0, ${copy3.translateY}px, 0)`,
                }}
                className={`absolute inset-x-0 top-0 md:top-1/2 md:-translate-y-1/2 w-full max-w-lg will-change-transform ${
                  copy3.interactive ? 'pointer-events-auto' : 'pointer-events-none'
                }`}
              >
                {renderConfiguratorPanel(copy3.interactive)}
              </div>
            </div>

            {/* Bottom Chapter Timeline Rail (Accessible direct jump to any beat, stays clear of mobile dock) */}
            <div className="pointer-events-auto relative rounded-2xl px-3.5 py-2 bg-[#090A0D]/70 backdrop-blur-md flex items-center justify-between gap-2 fx-hairline fx-inner-highlight">
              <BorderBeam color="#C8AD84" />
              <div
                role="group"
                aria-label="Capítulos de la secuencia del flagship"
                className="flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none"
              >
                {CINEMA_ASSET_MANIFEST.map((asset, idx) => {
                  const beatIdx = idx as 0 | 1 | 2 | 3;
                  const active = frameState.activeBeatIndex === beatIdx;
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => jumpToBeat(beatIdx)}
                      aria-current={active ? 'step' : undefined}
                      className={`min-h-[36px] px-2.5 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-mono transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white/14 text-[#F6F4EF] border border-[#C8AD84]/60'
                          : 'text-zinc-400 hover:text-zinc-200 border border-transparent'
                      }`}
                    >
                      {asset.label}
                    </button>
                  );
                })}
              </div>

              {/* Deterministic Progress Bar + On-Demand 3D Shortcut */}
              <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                <div className="hidden sm:block w-28 md:w-40 h-[2px] bg-white/15 rounded-full overflow-hidden" aria-hidden="true">
                  <div
                    className="h-full w-full bg-[#C8AD84] origin-left will-change-transform"
                    style={{ transform: `scaleX(${Math.max(0.04, frameState.progress)})` }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleOpen3DInspector}
                  className="min-h-[36px] px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-mono text-zinc-200 hover:text-[#C8AD84] bg-white/[0.06] border border-white/12 inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Box className="w-3.5 h-3.5 text-[#C8AD84]" aria-hidden="true" />
                  <span>3D</span>
                  <span className="hidden sm:inline">360°</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Studio3DInspectorModal
        isOpen={is3DModalOpen}
        onClose={() => setIs3DModalOpen(false)}
        productName={flagshipProduct.name}
        selectedFinishName={selectedFinishName}
        onSelectFinish={setSelectedFinishName}
        fallbackImages={[CINEMA_ASSET_MANIFEST[0].desktopFallback]}
      />
    </>
  );
};
