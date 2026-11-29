export interface RawSpecs {
  screen?: string;
  pantalla?: string;
  processor?: string;
  procesador?: string;
  ram?: string;
  storage?: string;
  almacenamiento?: string;
  battery?: string;
  bateria?: string;
  camera?: string;
  camara?: string;
  os?: string;
  weight?: string;
  connectivity?: string;
  material?: string;
}

export interface NormalizedSpecs {
  screen: string;
  processor: string;
  ram: string;
  storage: string;
  battery: string;
  camera: string;
  os: string;
  material: string;
  metrics: {
    batteryMah: number | null;
    ramGb: number | null;
    storageGb: number | null;
    cameraMp: number | null;
    refreshHz: number | null;
  };
}

export interface ComparableProduct {
  id: string;
  name: string;
  brand?: string;
  model?: string;
  tagline?: string;
  price?: number;
  originalPrice?: number;
  rating?: number;
  featured?: boolean;
  isFeatured?: boolean;
  storeId?: string;
  generationCategory?: string;
  storageOptions?: string[];
  specs?: RawSpecs;
}

export interface ComparisonWinners {
  bestPriceId: string | null;
  bestBatteryId: string | null;
  bestRamId: string | null;
  bestStorageId: string | null;
  bestCameraId: string | null;
  bestRatingId: string | null;
}

export interface CouponConfig {
  code: string;
  percent: number;
  fixed: number;
  freeShipping?: boolean;
  label?: string;
}

export interface CartCalcItem {
  price: number;
  originalPrice?: number;
  quantity: number;
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  discountTotal: number;
  couponDiscount: number;
  shippingCost: number;
  total: number;
}

export interface CatalogFilterOptions {
  storeId?: string | null;
  generationCategory?: string;
  brand?: string;
  storage?: string;
  searchQuery?: string;
  sortBy?: 'featured' | 'price-asc' | 'price-desc';
}

function parseFirstNumber(value: string | undefined, pattern: RegExp): number | null {
  if (!value) return null;
  const match = value.match(pattern);
  if (!match) return null;
  const parsed = Number.parseFloat(match[1]);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseStorageGb(value: string | undefined): number | null {
  if (!value) return null;
  const tbMatch = value.match(/(\d+(?:\.\d+)?)\s*TB/i);
  if (tbMatch) {
    const parsed = Number.parseFloat(tbMatch[1]);
    return Number.isFinite(parsed) ? Math.round(parsed * 1024) : null;
  }
  const gbMatch = value.match(/(\d+(?:\.\d+)?)\s*GB/i);
  if (gbMatch) {
    const parsed = Number.parseFloat(gbMatch[1]);
    return Number.isFinite(parsed) ? Math.round(parsed) : null;
  }
  return null;
}

/**
 * Unifies bilingual product specs (English keys from data/products.json and Spanish keys from Supabase/UI)
 * and extracts numeric metrics for side-by-side comparison.
 */
export function normalizeSpecs(raw?: RawSpecs | null): NormalizedSpecs {
  const s = raw || {};
  const screen = (s.screen || s.pantalla || '').trim();
  const processor = (s.processor || s.procesador || '').trim();
  const ram = (s.ram || '').trim();
  const storage = (s.storage || s.almacenamiento || '').trim();
  const battery = (s.battery || s.bateria || '').trim();
  const camera = (s.camera || s.camara || '').trim();
  const os = (s.os || '').trim();
  const material = (s.material || '').trim();

  return {
    screen,
    processor,
    ram,
    storage,
    battery,
    camera,
    os,
    material,
    metrics: {
      batteryMah: parseFirstNumber(battery, /(\d{3,5})\s*mAh/i),
      ramGb: parseFirstNumber(ram, /(\d+(?:\.\d+)?)\s*GB/i),
      storageGb: parseStorageGb(storage),
      cameraMp: parseFirstNumber(camera, /(\d+(?:\.\d+)?)\s*MP/i),
      refreshHz: parseFirstNumber(screen, /(\d{2,3})\s*Hz/i),
    },
  };
}

function pickUniqueWinner<T extends { id: string }>(
  items: T[],
  getValue: (item: T) => number | null | undefined,
  mode: 'max' | 'min'
): string | null {
  if (items.length < 2) return null;

  const scored = items
    .map((item) => ({ id: item.id, value: getValue(item) }))
    .filter((entry): entry is { id: string; value: number } =>
      typeof entry.value === 'number' && Number.isFinite(entry.value) && entry.value > 0
    );

  if (scored.length < 2) return null;

  scored.sort((a, b) => (mode === 'max' ? b.value - a.value : a.value - b.value));

  // Only award winner badge when strictly better than runner-up (no ties)
  if (scored[0].value === scored[1].value) return null;
  return scored[0].id;
}

/**
 * Computes objective per-category winners across 2–3 compared smartphones.
 */
export function compareDevices(products: ComparableProduct[]): ComparisonWinners {
  if (!Array.isArray(products) || products.length < 2) {
    return {
      bestPriceId: null,
      bestBatteryId: null,
      bestRamId: null,
      bestStorageId: null,
      bestCameraId: null,
      bestRatingId: null,
    };
  }

  const enriched = products.map((p) => ({
    ...p,
    normalized: normalizeSpecs(p.specs),
  }));

  return {
    bestPriceId: pickUniqueWinner(enriched, (p) => p.price, 'min'),
    bestBatteryId: pickUniqueWinner(enriched, (p) => p.normalized.metrics.batteryMah, 'max'),
    bestRamId: pickUniqueWinner(enriched, (p) => p.normalized.metrics.ramGb, 'max'),
    bestStorageId: pickUniqueWinner(enriched, (p) => p.normalized.metrics.storageGb, 'max'),
    bestCameraId: pickUniqueWinner(enriched, (p) => p.normalized.metrics.cameraMp, 'max'),
    bestRatingId: pickUniqueWinner(enriched, (p) => p.rating, 'max'),
  };
}

/**
 * Resolves supported CelStore promo codes.
 */
export function resolveCoupon(code: string): CouponConfig | null {
  const clean = (code || '').trim().toUpperCase();
  if (clean === 'TITANIO10') {
    return { code: clean, percent: 10, fixed: 0, label: '10% OFF TITANIO' };
  }
  if (clean === 'ATELIERFREE') {
    return { code: clean, percent: 0, fixed: 0, freeShipping: true, label: 'ENVÍO BONIFICADO' };
  }
  if (clean === 'CELSTORE50') {
    return { code: clean, percent: 0, fixed: 50, label: '$50 USD OFF' };
  }
  return null;
}

/**
 * Pure cart totals calculation: subtotal, savings, coupon discount, shipping ($0 over $500 or ATELIERFREE, $15 otherwise), and total floored at 0.
 */
export function calculateCartTotals(
  items: CartCalcItem[],
  appliedCoupon?: CouponConfig | null
): CartTotals {
  const safeItems = Array.isArray(items) ? items : [];
  const itemCount = safeItems.reduce((acc, item) => acc + Math.max(0, item.quantity || 0), 0);
  const subtotal = safeItems.reduce(
    (acc, item) => acc + Math.max(0, item.price || 0) * Math.max(0, item.quantity || 0),
    0
  );
  const discountTotal = safeItems.reduce((acc, item) => {
    if (item.originalPrice && item.originalPrice > item.price) {
      return acc + (item.originalPrice - item.price) * Math.max(0, item.quantity || 0);
    }
    return acc;
  }, 0);

  const couponDiscount = appliedCoupon
    ? appliedCoupon.percent > 0
      ? Math.round(subtotal * (appliedCoupon.percent / 100))
      : Math.max(0, appliedCoupon.fixed || 0)
    : 0;

  const shippingCost =
    appliedCoupon?.freeShipping || subtotal > 500 ? 0 : subtotal > 0 ? 15 : 0;

  const total = Math.max(0, subtotal - couponDiscount + shippingCost);

  return {
    itemCount,
    subtotal,
    discountTotal,
    couponDiscount,
    shippingCost,
    total,
  };
}

/**
 * Pure catalog filtering & sorting across bilingual spec keys.
 */
export function filterCatalogProducts<T extends ComparableProduct>(
  products: T[],
  options: CatalogFilterOptions = {}
): T[] {
  const {
    storeId = null,
    generationCategory = 'all',
    brand = 'all',
    storage = 'all',
    searchQuery = '',
    sortBy = 'featured',
  } = options;

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const normalizedStorageFilter = storage.replace(/\s+/g, '').toLowerCase();

  return (products || [])
    .filter((p) => {
      if (storeId && p.storeId !== storeId) return false;

      if (generationCategory !== 'all' && p.generationCategory !== generationCategory) {
        return false;
      }

      if (brand !== 'all' && (p.brand || '').toLowerCase() !== brand.toLowerCase()) {
        return false;
      }

      const specs = normalizeSpecs(p.specs);

      if (storage !== 'all') {
        const specStorage = specs.storage.replace(/\s+/g, '').toLowerCase();
        const optionMatch = (p.storageOptions || []).some(
          (opt) => opt.replace(/\s+/g, '').toLowerCase() === normalizedStorageFilter
        );
        if (!specStorage.includes(normalizedStorageFilter) && !optionMatch) {
          return false;
        }
      }

      if (trimmedQuery !== '') {
        const haystacks = [
          p.name,
          p.brand,
          p.model,
          p.tagline,
          specs.processor,
          specs.screen,
        ];
        const matched = haystacks.some(
          (h) => typeof h === 'string' && h.toLowerCase().includes(trimmedQuery)
        );
        if (!matched) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return (a.price || 0) - (b.price || 0);
      if (sortBy === 'price-desc') return (b.price || 0) - (a.price || 0);
      const aFeat = a.featured || a.isFeatured ? 1 : 0;
      const bFeat = b.featured || b.isFeatured ? 1 : 0;
      return bFeat - aFeat;
    });
}
