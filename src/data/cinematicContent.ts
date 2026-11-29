/**
 * Editable editorial content, studio asset manifest, and honest integration disclosures
 * for the CelStore™ Multi-Boutique cinematic showcase.
 *
 * Edit copy, palette metadata, pricing tiers, or media paths here without touching
 * scroll-timeline or canvas rendering logic.
 */

export interface CinemaAssetEntry {
  id: 'establish' | 'optics' | 'craft' | 'resolve';
  label: string;
  desktopWebp: string;
  desktopFallback: string;
  mobileWebp: string;
  mobileFallback: string;
  /** Subject focal point [0..1] for responsive cover-cropping */
  desktopFocal: { x: number; y: number };
  mobileFocal: { x: number; y: number };
  alt: string;
}

export interface TitaniumFinishOption {
  name: string;
  shortName: string;
  hex: string;
  threeHex: string;
  /** Subtle ambient wash applied over the studio stage when selecting finishes */
  stageTint: string;
}

export interface StorageTierOption {
  id: '256GB' | '512GB' | '1TB';
  label: string;
  priceUsd: number;
}

export interface AtelierFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const CINEMA_ASSET_MANIFEST: readonly [
  CinemaAssetEntry,
  CinemaAssetEntry,
  CinemaAssetEntry,
  CinemaAssetEntry,
] = [
  {
    id: 'establish',
    label: '01 Chasis',
    desktopWebp: '/images/cinema/beat-1-establish.webp',
    desktopFallback: '/images/cinema/beat-1-establish.jpg',
    mobileWebp: '/images/cinema/beat-1-establish-mobile.webp',
    mobileFallback: '/images/cinema/beat-1-establish.jpg',
    desktopFocal: { x: 0.54, y: 0.50 },
    mobileFocal: { x: 0.50, y: 0.50 },
    alt: 'iPhone 16 Pro Max en titanio Grado 5 flotando sobre obsidiana en iluminación de estudio arquitectónico',
  },
  {
    id: 'optics',
    label: '02 Óptica',
    desktopWebp: '/images/cinema/beat-2-optics.webp',
    desktopFallback: '/images/cinema/beat-2-optics.jpg',
    mobileWebp: '/images/cinema/beat-2-optics-mobile.webp',
    mobileFallback: '/images/cinema/beat-2-optics.jpg',
    desktopFocal: { x: 0.56, y: 0.50 },
    mobileFocal: { x: 0.50, y: 0.50 },
    alt: 'Acercamiento macro del módulo triple de cámaras de zafiro de 48 MP y bisel mecanizado en titanio Grado 5',
  },
  {
    id: 'craft',
    label: '03 Titanio',
    desktopWebp: '/images/cinema/beat-4-craft.webp',
    desktopFallback: '/images/cinema/beat-4-craft.jpg',
    mobileWebp: '/images/cinema/beat-4-craft-mobile.webp',
    mobileFallback: '/images/cinema/beat-4-craft.jpg',
    desktopFocal: { x: 0.56, y: 0.50 },
    mobileFocal: { x: 0.50, y: 0.50 },
    alt: 'Perfil lateral arquitectónico en titanio Grado 5 cepillado con botones físicos y control háptico de cámara',
  },
  {
    id: 'resolve',
    label: '04 Configurar',
    desktopWebp: '/images/cinema/beat-3-resolve.webp',
    desktopFallback: '/images/cinema/beat-3-resolve.jpg',
    mobileWebp: '/images/cinema/beat-3-resolve-mobile.webp',
    mobileFallback: '/images/cinema/beat-3-resolve.jpg',
    desktopFocal: { x: 0.56, y: 0.50 },
    mobileFocal: { x: 0.50, y: 0.50 },
    alt: 'Vista escultórica de tres cuartos del smartphone flagship en titanio listo para configuración',
  },
];

export const CINEMA_COPY = {
  brandBadge: 'CelStore™ Atelier',
  beats: {
    establish: {
      indexLabel: '01',
      kicker: 'Titanio Grado 5',
      headline: 'Arquitectura en titanio.\nTres boutiques, un solo estándar.',
      subheadline:
        'Flagships sellados de última generación, clásicos vintage restaurados y ecosistema oficial con inspección 3D interactiva y comparador técnico real.',
      primaryCta: 'Configurar flagship',
      secondaryCta: 'Explorar catálogo',
      startingLabel: 'Desde',
    },
    optics: {
      indexLabel: '02',
      kicker: 'Ingeniería óptica y silicio',
      headline: 'Óptica Fusion 48\u00A0MP.\nSilicio A18\u00A0Pro a 3\u00A0nm.',
      subheadline:
        'Cada unidad exhibe especificaciones normalizadas para comparar óptica, autonomía y silicio sin letra chica.',
      specs: [
        { label: 'Pantalla', value: '6.9" Super Retina XDR 120 Hz' },
        { label: 'Óptica', value: '48 MP Fusion + Teleobjetivo 5x' },
        { label: 'Silicio', value: 'Apple A18 Pro · 3 nm' },
        { label: 'Autonomía', value: '4.685 mAh · USB-C 10 Gbps' },
      ],
    },
    craft: {
      indexLabel: '03',
      kicker: 'Mecanizado aeroespacial',
      headline: 'Perfil de 8,25\u00A0mm.\nControl háptico de precisión.',
      subheadline:
        'Aleación de titanio cepillado a micro-escala con estructura térmica interna de aluminio reciclado y botón táctil dedicado para captura instantánea.',
      details: [
        { label: 'Aleación', value: 'Titanio Grado 5 cepillado' },
        { label: 'Peso', value: '227 g balanceados' },
        { label: 'Conectividad', value: 'Wi-Fi 7 · 5G · USB-C 3.2' },
      ],
    },
    resolve: {
      indexLabel: '04',
      kicker: 'Configurador directo',
      headline: 'Elegí acabado y capacidad.',
      subheadline:
        'Sumá tu configuración al carrito local o inspeccioná el chasis en nuestro visor 3D interactivo 360°.',
      buyCta: 'Agregar al carrito',
      inspect3DCta: 'Visor 3D 360°',
      detailCta: 'Ficha completa',
    },
  },
} as const;

export const TITANIUM_FINISHES: readonly TitaniumFinishOption[] = [
  {
    name: 'Titanio Desierto',
    shortName: 'Desierto',
    hex: '#c8ad84',
    threeHex: '#c5a880',
    stageTint: 'rgba(200, 173, 132, 0.14)',
  },
  {
    name: 'Titanio Natural',
    shortName: 'Natural',
    hex: '#9e9689',
    threeHex: '#8e867b',
    stageTint: 'rgba(158, 150, 137, 0.10)',
  },
  {
    name: 'Negro Espacial',
    shortName: 'Negro',
    hex: '#2b2d33',
    threeHex: '#1c1c1e',
    stageTint: 'rgba(18, 22, 32, 0.22)',
  },
  {
    name: 'Titanio Azul Profundo',
    shortName: 'Azul',
    hex: '#31425c',
    threeHex: '#202c40',
    stageTint: 'rgba(49, 66, 92, 0.18)',
  },
];

export const STORAGE_TIERS: readonly StorageTierOption[] = [
  { id: '256GB', label: '256 GB', priceUsd: 1199 },
  { id: '512GB', label: '512 GB', priceUsd: 1399 },
  { id: '1TB', label: '1 TB', priceUsd: 1599 },
];

export const ATELIER_PILLARS = [
  {
    code: '01',
    title: 'Tres boutiques especializadas',
    detail: 'Flagship & Apple Hub, RetroMobile Vintage Vault y TechNova MegaStore en una misma experiencia.',
  },
  {
    code: '02',
    title: 'Comparador técnico objetivo',
    detail: 'Compara hasta 3 dispositivos lado a lado con detección automática de capacidad, batería, RAM y cámara.',
  },
  {
    code: '03',
    title: 'Inspección 3D bajo demanda',
    detail: 'Visor interactivo 360° con rotación y zoom solo cuando lo activás, sin secuestrar el scroll de la página.',
  },
  {
    code: '04',
    title: 'Asesoría directa por WhatsApp',
    detail: 'Confirmación real de stock y coordinación de envío directamente con el equipo de ventas.',
  },
] as const;

export const ATELIER_FAQ: readonly AtelierFaqItem[] = [
  {
    id: 'faq-boutiques',
    question: '¿Cómo funciona el catálogo multi-boutique de CelStore™?',
    answer:
      'Reunimos tres líneas diferenciadas: CelStore™ Flagship & Apple Hub (equipos 2024–2026 en titanio), RetroMobile & Vintage Vault (clásicos icónicos restaurados para colección o detox digital) y TechNova MegaStore (gama media y accesorios oficiales). Podés navegar todas juntas o filtrar por boutique.',
  },
  {
    id: 'faq-checkout',
    question: '¿Cómo se confirman los pedidos y qué integraciones están activas?',
    answer:
      'La consulta directa por WhatsApp Business (+54 9 341 687-4786) está conectada y operativa. El carrito y el checkout admiten modo de prueba local-first (sin cargos reales) cuando las credenciales productivas de Mercado Pago o Supabase no están configuradas en el entorno.',
  },
  {
    id: 'faq-compare',
    question: '¿Puedo comparar especificaciones reales antes de decidir?',
    answer:
      'Sí. Cada tarjeta del catálogo incluye el botón «Comparar» (hasta 3 modelos simultáneos) y atajo rápido Cmd/Ctrl + K para buscar por modelo, chip o marca. El comparador normaliza especificaciones y destaca objetivamente cada métrica clave.',
  },
  {
    id: 'faq-warranty',
    question: '¿Qué cobertura y soporte incluyen los equipos?',
    answer:
      'Los equipos nuevos sellados incluyen garantía de fábrica según fabricante y soporte de configuración inicial. Los modelos de RetroMobile cuentan con verificación de componentes originales y prueba funcional previa al despacho.',
  },
];

export const WHATSAPP_CONCIERGE_URL =
  'https://wa.me/5493416874786?text=Hola%2C%20quisiera%20consultar%20stock%20y%20asesoramiento%20en%20CelStore%20Atelier';
