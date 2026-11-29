import { describe, it, expect } from 'vitest';
import productsData from '../data/products.json';
import {
  normalizeSpecs,
  compareDevices,
  resolveCoupon,
  calculateCartTotals,
  filterCatalogProducts,
} from '../src/lib/catalogUtils';

describe('CelStore Catalog & Spec Normalization', () => {
  it('unifies English specs from data/products.json and extracts numeric metrics', () => {
    const iphone = productsData.find((p) => p.id === 'prod-iphone-16-pro-max');
    expect(iphone).toBeDefined();

    const specs = normalizeSpecs(iphone?.specs);
    expect(specs.processor).toContain('Apple A18 Pro');
    expect(specs.storage).toContain('256 GB');
    expect(specs.metrics.batteryMah).toBe(4685);
    expect(specs.metrics.ramGb).toBe(8);
    expect(specs.metrics.storageGb).toBe(256);
    expect(specs.metrics.cameraMp).toBe(48);
    expect(specs.metrics.refreshHz).toBe(120);
  });

  it('unifies Spanish specs and converts TB storage to GB', () => {
    const specs = normalizeSpecs({
      pantalla: '6.9" OLED 144Hz',
      procesador: 'Snapdragon 8 Elite',
      ram: '16 GB LPDDR5X',
      almacenamiento: '1 TB UFS 4.0',
      bateria: '5500 mAh',
      camara: '200 MP Principal',
    });

    expect(specs.screen).toBe('6.9" OLED 144Hz');
    expect(specs.processor).toBe('Snapdragon 8 Elite');
    expect(specs.metrics.storageGb).toBe(1024);
    expect(specs.metrics.ramGb).toBe(16);
    expect(specs.metrics.batteryMah).toBe(5500);
    expect(specs.metrics.cameraMp).toBe(200);
    expect(specs.metrics.refreshHz).toBe(144);
  });
});

describe('CelStore Side-by-Side Device Comparison', () => {
  it('identifies objective winners per spec category without awarding ties', () => {
    const winners = compareDevices([
      {
        id: 'dev-a',
        name: 'Flagship A',
        price: 1399,
        rating: 4.95,
        specs: { ram: '8 GB', storage: '256 GB', battery: '4685 mAh', camera: '48 MP' },
      },
      {
        id: 'dev-b',
        name: 'Flagship B',
        price: 1299,
        rating: 4.9,
        specs: { ram: '12 GB', storage: '256 GB', battery: '5000 mAh', camera: '200 MP' },
      },
    ]);

    expect(winners.bestPriceId).toBe('dev-b');
    expect(winners.bestBatteryId).toBe('dev-b');
    expect(winners.bestRamId).toBe('dev-b');
    expect(winners.bestCameraId).toBe('dev-b');
    expect(winners.bestRatingId).toBe('dev-a');
    // Tied at 256 GB -> no single winner
    expect(winners.bestStorageId).toBeNull();
  });

  it('returns null winners when fewer than 2 devices are compared', () => {
    const winners = compareDevices([{ id: 'only-one', name: 'Solo', price: 999 }]);
    expect(winners.bestPriceId).toBeNull();
    expect(winners.bestBatteryId).toBeNull();
  });
});

describe('CelStore Cart Totals & Promo Coupons', () => {
  it('applies TITANIO10 10% discount and grants free shipping above $500', () => {
    const coupon = resolveCoupon('  titanio10 ');
    expect(coupon).not.toBeNull();

    const totals = calculateCartTotals(
      [{ price: 1200, originalPrice: 1350, quantity: 1 }],
      coupon
    );

    expect(totals.itemCount).toBe(1);
    expect(totals.subtotal).toBe(1200);
    expect(totals.discountTotal).toBe(150);
    expect(totals.couponDiscount).toBe(120);
    expect(totals.shippingCost).toBe(0);
    expect(totals.total).toBe(1080);
  });

  it('charges $15 shipping at or below $500 unless ATELIERFREE is applied', () => {
    const standard = calculateCartTotals([{ price: 300, quantity: 1 }], null);
    expect(standard.shippingCost).toBe(15);
    expect(standard.total).toBe(315);

    const freeShip = calculateCartTotals(
      [{ price: 300, quantity: 1 }],
      resolveCoupon('ATELIERFREE')
    );
    expect(freeShip.shippingCost).toBe(0);
    expect(freeShip.total).toBe(300);
  });

  it('floors total at 0 when fixed coupon exceeds subtotal', () => {
    const totals = calculateCartTotals(
      [{ price: 20, quantity: 1 }],
      resolveCoupon('CELSTORE50')
    );
    expect(totals.couponDiscount).toBe(50);
    expect(totals.total).toBe(0);
  });
});

describe('CelStore Catalog Filtering & Sorting', () => {
  it('filters by processor search query across English spec keys and sorts by price', () => {
    const results = filterCatalogProducts(productsData, {
      searchQuery: 'A18 Pro',
      sortBy: 'price-asc',
    });

    expect(results.length).toBeGreaterThan(0);
    expect(results[0].id).toBe('prod-iphone-16-pro-max');
  });

  it('filters by brand and sorts descending by price', () => {
    const results = filterCatalogProducts(productsData, {
      brand: 'Apple',
      sortBy: 'price-desc',
    });

    expect(results.length).toBeGreaterThan(0);
    for (let i = 1; i < results.length; i++) {
      expect((results[i - 1].price || 0) >= (results[i].price || 0)).toBe(true);
    }
  });
});
