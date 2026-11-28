// TEXT STUDIO — motor de colocación, zonas seguras, Text Continuity Guard y estilos reales (T1,
// SPEC/TEXT_STUDIO.md). Lógica pura (sin llamadas a ae-motion) + helpers que sí llaman al motor
// (resolveFont vía find_fonts). Probado en vivo contra After Effects antes de fijar estos valores
// (ver docs/ARCHITECTURE.md): get_layer confirma que position == bounds.comp.center tras aplicar
// CENTER_ANCHOR_EXPR, y find_fonts confirma qué PostScript names existen de verdad en esta máquina.
"use strict";

// Márgenes de zona segura como fracción de ancho/alto, para que se generalicen a cualquier
// resolución con la misma relación de aspecto. Los de 9:16 son los valores exactos pedidos en
// SPEC/TEXT_STUDIO.md (90/1080, 150/1080 franja de botones Reels/TikTok, 250/1920, 350/1920);
// el resto son valores razonables de zona segura editorial, configurables aquí si se piden otros.
const SAFE_ZONE_FRACTIONS = {
  "9:16": { left: 90 / 1080, right: 150 / 1080, top: 250 / 1920, bottom: 350 / 1920 },
  "1:1": { left: 0.06, right: 0.06, top: 0.08, bottom: 0.08 },
  "4:5": { left: 0.07, right: 0.07, top: 0.08, bottom: 0.1 },
  "16:9": { left: 0.05, right: 0.05, top: 0.08, bottom: 0.08 },
};

function formatFor(width, height) {
  const r = width / height;
  const close = (a, b) => Math.abs(a - b) < 0.03;
  if (close(r, 9 / 16)) return "9:16";
  if (close(r, 1)) return "1:1";
  if (close(r, 4 / 5)) return "4:5";
  if (close(r, 16 / 9)) return "16:9";
  return r < 1 ? "9:16" : "16:9";
}

/** Rectángulo de zona segura en px de comp, más sus bordes x0/x1/y0/y1 y el formato detectado. */
function safeZone(width, height) {
  const format = formatFor(width, height);
  const f = SAFE_ZONE_FRACTIONS[format];
  const left = f.left * width;
  const right = f.right * width;
  const top = f.top * height;
  const bottom = f.bottom * height;
  return { format, left, right, top, bottom, x0: left, x1: width - right, y0: top, y1: height - bottom };
}

/** ¿Un rectángulo de bounds (comp-space: left/top/width/height) cabe dentro de la zona segura? */
function withinSafeZone(bounds, safe) {
  return (
    bounds.left >= safe.x0 - 0.5 &&
    bounds.left + bounds.width <= safe.x1 + 0.5 &&
    bounds.top >= safe.y0 - 0.5 &&
    bounds.top + bounds.height <= safe.y1 + 0.5
  );
}

function wordCount(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean).length || 1;
}

/** Tiempo mínimo de lectura (regla T1.3): max(1.2s, palabras/3 + 0.5s). */
function minHoldSeconds(text) {
  return Math.max(1.2, wordCount(text) / 3 + 0.5);
}

/**
 * Text Continuity Guard: calcula el in/out real de una capa de texto, independiente del clip de
 * debajo. Extiende el `out` deseado lo necesario para cubrir fundido + HOLD mínimo + fundido;
 * nunca lo hace si eso sobrepasa `ceilingOut` (p.ej. el inicio de la tarjeta de cierre) — en ese
 * caso se recorta y se marca `meetsGuard:false` para que el QA lo reporte, nunca se oculta el
 * problema.
 */
function continuityLifetime({ text, desiredIn, desiredOut, ceilingOut, floorIn = 0, fadeSeconds = 0.3 }) {
  const hold = minHoldSeconds(text);
  const inPoint = Math.max(floorIn, desiredIn);
  let out = Math.max(desiredOut, inPoint + fadeSeconds + hold + fadeSeconds);
  let clamped = false;
  if (ceilingOut != null && out > ceilingOut) {
    out = ceilingOut;
    clamped = true;
  }
  const achievedHold = Math.max(0, out - inPoint - 2 * fadeSeconds);
  return {
    in: inPoint,
    out,
    requiredHold: hold,
    achievedHold,
    meetsGuard: achievedHold >= hold - 0.01,
    clamped,
  };
}

// Expresión de Punto de Anclaje que recalcula el centro real del contenido (incluye trazo, sombra
// y glow: sourceRectAtTime(time, true)) en cada fotograma. Con esto, Position puede fijarse una
// vez al punto deseado y el texto queda centrado ahí pase lo que pase con el texto, la fuente, el
// tamaño, el tracking o el número de líneas — regla T1.1. Verificado en vivo: tras aplicarla,
// get_layer().bounds.comp.center == position, exactamente.
const CENTER_ANCHOR_EXPR = "var r = thisLayer.sourceRectAtTime(time, true);\n[r.left + r.width/2, r.top + r.height/2]";

// 4 estilos reales (T1), con fuentes confirmadas instaladas en esta máquina vía find_fonts en vivo
// (nunca una comercial sin licencia ni una que no exista: si find_fonts no la encuentra en tiempo
// de ejecución, resolveFont cae a una alternativa definida y avisa — regla T1.4).
const TEXT_STYLES = {
  food_cinematic: {
    id: "food_cinematic", label: "Comida cinematográfica",
    fontQuery: "futura bold", fallbackFont: "Futura-Bold",
    color: [1, 1, 1], tracking: 20, sizeFrac: 0.065, justification: "center", shadow: true,
  },
  canary_bodegon: {
    id: "canary_bodegon", label: "Bodegón canario",
    fontQuery: "georgia bold", fallbackFont: "Georgia-Bold",
    color: [0.96, 0.89, 0.78], tracking: 10, sizeFrac: 0.06, justification: "center", shadow: true,
  },
  lujo: {
    id: "lujo", label: "Lujo",
    fontQuery: "didot", fallbackFont: "Didot",
    color: [0.97, 0.94, 0.87], tracking: 60, sizeFrac: 0.05, justification: "center", shadow: false,
  },
  social_hook: {
    id: "social_hook", label: "Gancho para redes",
    fontQuery: "arial black", fallbackFont: "Arial-Black",
    color: [1, 1, 1], strokeColor: [0, 0, 0], strokeWidth: 7, tracking: 0, sizeFrac: 0.085,
    justification: "center", shadow: false,
  },
};
// Orden alfabético por etiqueta visible (regla de interfaz de ambos SPEC).
const STYLE_IDS = Object.keys(TEXT_STYLES).sort((a, b) => TEXT_STYLES[a].label.localeCompare(TEXT_STYLES[b].label, "es"));

/** Busca la fuente real vía find_fonts (familia + variante en negrita si existe); si no la
 * encuentra, usa el fallback fijo del estilo y lo marca para avisar en la interfaz. */
async function resolveFont(engine, style) {
  try {
    const r = await engine.call("find_fonts", { query: style.fontQuery, limit: 5 });
    const families = r.families || {};
    const firstFamily = Object.values(families)[0];
    if (firstFamily) {
      const boldKey = Object.keys(firstFamily).find((k) => /bold/i.test(k));
      const name = firstFamily[boldKey] || Object.values(firstFamily)[0];
      if (name) return { font: name, fallbackUsed: false };
    }
  } catch {
    /* ae-motion no disponible o fallo de red: se usa el fallback, no se bloquea */
  }
  return { font: style.fallbackFont, fallbackUsed: true };
}

/**
 * Reparte un grupo de textos en vertical dentro de una banda (por defecto la zona segura
 * completa), centrando el bloque conjunto y respetando el alto REAL de cada uno (bounds.content de
 * get_layer, medido después de aplicar el estilo — no es una estimación): "Diseño automático".
 * @param {{role:string, heightPx:number}[]} items en el orden en que deben apilarse (de arriba a abajo)
 * @param {{y0:number,y1:number}} band
 */
function layoutStack(items, band, { gap = 24 } = {}) {
  const totalHeight = items.reduce((s, i) => s + i.heightPx, 0) + gap * Math.max(0, items.length - 1);
  const bandHeight = band.y1 - band.y0;
  const startY = band.y0 + Math.max(0, (bandHeight - totalHeight) / 2);
  const out = {};
  let cursor = startY;
  for (const it of items) {
    out[it.role] = cursor + it.heightPx / 2;
    cursor += it.heightPx + gap;
  }
  return out;
}

module.exports = {
  SAFE_ZONE_FRACTIONS,
  formatFor,
  safeZone,
  withinSafeZone,
  wordCount,
  minHoldSeconds,
  continuityLifetime,
  CENTER_ANCHOR_EXPR,
  TEXT_STYLES,
  STYLE_IDS,
  resolveFont,
  layoutStack,
};
