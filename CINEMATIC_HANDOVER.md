# CelStore™ Atelier — Cinematic Scroll Architecture & Handover Guide

Documentación técnica y operativa de la experiencia cinematográfica 3-beat construida en `MultiTiendasCelphone` (`https://multi-tiendas-celphone.vercel.app`).

---

## 1. Comandos Exactos (Local & Producción)

```bash
# Instalación de dependencias
npm install

# Desarrollo local (puerto 3000)
npm run dev

# Validación de tipos TypeScript
npm run typecheck

# Suite de tests unitarios (Vitest)
npm test

# Build de producción Next.js 14
npm run build

# Servir build de producción localmente
npm run start
```

---

## 2. Dirección de Arte & Secuencia de 3 Beats

- **Paleta calibrada (Obsidian Atelier)**:
  - Fondo oscuro principal: `#090A0D` (Obsidiana, sin `#000000` puro) y `#0D0F14` (Grafito)
  - Fondo claro alternativo: `#F8F7F4` (Alabastro cálido) y `#F4F2EE` (Piedra suave)
  - Acento metálico editorial: `#C8AD84` (Titanio Desierto) / `#9A7B4F` (modo claro)
  - Acento de acción: `#0071E3` (Zafiro precisión)
- **Tipografía**:
  - Display: `Space Grotesk`
  - Cuerpo: `Plus Jakarta Sans` (máx. ~54–62 caracteres de ancho de lectura)
  - Especificaciones, precios y capítulos: `JetBrains Mono` con `tabular-nums`
- **Coreografía de scroll (`0.00` → `1.00`, contenedor `290dvh`, stage `sticky top-0 h-[100dvh]`)**:
  1. **Beat 01 (`0.00 – 0.34`) — Establish (`01 Chasis`)**: Monolito de titanio Grado 5 flotando sobre obsidiana; propuesta de valor y CTA principal legibles **antes** de scrollear.
  2. **Beat 02 (`0.34 – 0.68`) — Reveal Detail (`02 Óptica`)**: Acercamiento macro al módulo triple de zafiro de 48 MP + grilla arquitectónica de especificaciones reales verificadas (`data/products.json`).
  3. **Beat 03 (`0.68 – 1.00`) — Resolve (`03 Configurar`)**: Composición equilibrada con pantalla iluminada + configurador en vivo de acabado, almacenamiento, compra directa y acceso al **Visor 3D 360°** bajo demanda.

### Elección técnica de animación (Canvas Keyframes vs. Video)
Se eligió un **compositor HTML5 `<canvas>` con 3 keyframes fotográficos de estudio pre-decodificados en WebP** (89 KB totales en desktop, 60 KB totales en móvil) frente a `<video>` controlado por `currentTime`, porque:
- El *seeking* bidireccional de video MP4/WebM en Safari/iOS y Chrome móvil presenta saltos de keyframe GOP y latencia al scrollear rápido hacia atrás.
- El compositor sobre `<canvas>` con `computeCoverCrop` + `evaluateCinematicFrame` garantiza **0 frames en blanco**, scrubbing instantáneo bidireccional a 60 fps, memoria acotada (`dpr <= 1.5` móvil / `<= 2` desktop) y póster inmediato SSR (`<picture fetchPriority="high">`) sin pantalla de carga porcentual.
- **Sistema único de scroll**: El mapeo de escena lee únicamente el scroll nativo (`getBoundingClientRect()`). `SmoothScroll.jsx` desactiva `Lenis` automáticamente en dispositivos táctiles (`pointer: coarse`) y cuando `prefers-reduced-motion: reduce` está activo.

---

## 3. Asset Manifest & Registro de Generación

> **Transparencia sobre Higgsfield**: El servidor MCP de Higgsfield (`Seedance 2.5`) no estuvo disponible/conectado en esta sesión. No se simuló ninguna llamada a Higgsfield. En su lugar, los 3 keyframes de estudio se generaron durante el desarrollo con el generador de imágenes integrado de la sesión y se optimizaron localmente con Pillow (`WebP` + `JPEG` progresivo + recortes verticales `900×1200` dedicados para móvil) para quedar almacenados de forma durable dentro de `public/images/cinema/` sin disparar generación IA en tiempo de visita.

| Asset | Uso | Dimensiones | Tamaño | Prompt / Dirección |
| :--- | :--- | :---: | :---: | :--- |
| `public/images/cinema/beat-1-establish.webp` (`.jpg`) | Desktop Beat 1 + Póster SSR + OG | `1376×768` | `14 KB` (`32 KB` jpg) | Flagship titanio Grado 5 flotando sobre obsidiana, sujeto a la derecha (`x≈68%`), zona izquierda limpia para titular |
| `public/images/cinema/beat-1-establish-mobile.webp` | Mobile Beat 1 (`<768px`) | `900×1200` | `8 KB` | Recorte vertical 3:4 con sujeto en tercio inferior y dosel oscuro superior libre de texto |
| `public/images/cinema/beat-2-optics.webp` (`.jpg`) | Desktop Beat 2 (Macro Óptica) | `1376×768` | `57 KB` (`76 KB` jpg) | Macro del módulo triple de zafiro y bisel de titanio (`x≈51.5%–100%`), lado izquierdo en sombra obsidiana |
| `public/images/cinema/beat-2-optics-mobile.webp` | Mobile Beat 2 (`<768px`) | `900×1200` | `41 KB` | Recorte vertical 3:4 optimizado para lectura superior de especificaciones |
| `public/images/cinema/beat-3-resolve.webp` (`.jpg`) | Desktop Beat 3 (Configurador) | `1376×768` | `18 KB` (`38 KB` jpg) | Perfil escultórico con pantalla OLED sutilmente encendida (`x≈68%`), mitad izquierda limpia para controles |
| `public/images/cinema/beat-3-resolve-mobile.webp` | Mobile Beat 3 (`<768px`) | `900×1200` | `11 KB` | Recorte vertical 3:4 equilibrado para el configurador móvil |

---

## 4. Dónde Editar Contenido, Estilos, Media y Timing

| Qué querés cambiar | Archivo |
| :--- | :--- |
| Textos de los 3 beats, pilares, FAQ, precios del configurador, acabados y manifest de imágenes | `src/data/cinematicContent.ts` |
| Rangos de scroll `[0..1]`, curvas de crossfade, zoom dolly, paneo y anchors de capítulo | `src/lib/cinematicTimeline.ts` |
| Componente de secuencia sticky, canvas compositor y fallback `prefers-reduced-motion` | `src/components/CinematicScrollHero.tsx` |
| Modal 3D 360° interactivo bajo demanda | `src/components/Studio3DInspectorModal.tsx` |
| Grilla asimétrica de las 3 boutiques | `src/components/BoutiquesShowcase.tsx` |
| Acordeón FAQ y bloque de transparencia de integraciones | `src/components/AtelierFaqSection.tsx` |
| Tokens de color, tipografía y reglas WCAG 2.2 AA | `src/index.css` y `app/layout.jsx` |
| Catálogo real de productos y tiendas | `data/products.json` y `data/stores.json` |

---

## 5. Integraciones Reales vs. Modo Local / Demo

- **Conectado y operativo**:
  - **WhatsApp Business**: `https://wa.me/5493416874786` (consultas de stock y coordinación de entrega).
  - **Carrito multi-tienda, comparador técnico (hasta 3 modelos + `⌘K`), filtros y visor 3D WebGL**: 100% funcionales en cliente con persistencia local.
  - **SEO & Seguridad**: Headers HTTP endurecidos en `next.config.mjs`, `app/robots.ts`, `app/sitemap.ts` y JSON-LD `MobilePhoneStore`.
- **Requiere variables de entorno en Vercel para producción real** (ver `.env.example`; nunca commitear credenciales):
  - `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `SUPABASE_SERVICE_ROLE_KEY` (sin estas variables, la tienda opera en modo local-first seguro sobre `data/*.json`).
  - `MP_ACCESS_TOKEN` / `NEXT_PUBLIC_MP_PUBLIC_KEY` (Mercado Pago productivo; sin estas variables, el checkout corre en modo simulación sin cargos reales).
