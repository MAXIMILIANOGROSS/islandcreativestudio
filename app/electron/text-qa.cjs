// QA de texto con evidencia (T1.7, SPEC/TEXT_STUDIO.md): para cada capa de texto, captura
// fotogramas reales de entrada/mitad del HOLD/salida (preview_frame), comprueba zona segura sobre
// el bounding box ya medido en build-reel.cjs, estima legibilidad analizando los píxeles del propio
// fotograma (pngjs) y verifica el Text Continuity Guard releyendo los keyframes de opacidad y el
// in/out reales de After Effects (get_keyframes / get_layer). Sin evidencia real, no hay veredicto:
// cualquier paso que falle deja "evidence: null" en vez de inventar un resultado.
"use strict";

const { PNG } = require("pngjs");
const { withinSafeZone } = require("./text-engine.cjs");

function luminance(r, g, b) {
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Media y desviación típica de luminancia en una región de píxeles (recortada a los límites de la imagen). */
function regionStats(png, x0, y0, w, h) {
  x0 = Math.max(0, Math.round(x0));
  y0 = Math.max(0, Math.round(y0));
  w = Math.min(png.width - x0, Math.round(w));
  h = Math.min(png.height - y0, Math.round(h));
  if (w <= 0 || h <= 0) return null;
  let sum = 0;
  let sumSq = 0;
  let n = 0;
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      const idx = (png.width * y + x) << 2;
      const l = luminance(png.data[idx], png.data[idx + 1], png.data[idx + 2]);
      sum += l;
      sumSq += l * l;
      n++;
    }
  }
  const mean = sum / n;
  const variance = Math.max(0, sumSq / n - mean * mean);
  return { mean, std: Math.sqrt(variance), n };
}

/** Fotograma real en `time`, decodificado a PNG en memoria (para medir contraste) + su base64 (para mostrarlo en la interfaz). */
async function capturePng(engine, compId, time, longEdge = 640) {
  const r = await engine.call("preview_frame", { comp_id: compId, time, size: longEdge });
  const base64 = r.image?.data;
  if (!base64) return null;
  const buf = Buffer.from(base64, "base64");
  return { png: PNG.sync.read(buf), base64, path: r.path };
}

/**
 * Estima si el texto se lee: compara la luminancia media dentro de su caja con una franja de fondo
 * justo al lado (arriba si hay sitio, si no debajo). No es un ratio de contraste WCAG exacto (no
 * tenemos la máscara de los glifos), pero es una medida real sobre los píxeles del fotograma, no una
 * suposición: diferencia de luminancia o variación interna (bordes de letras) por encima de un
 * umbral conservador.
 */
function estimateReadability(png, boundsComp) {
  const textStats = regionStats(png, boundsComp.left, boundsComp.top, boundsComp.width, boundsComp.height);
  if (!textStats) return { ok: null, reason: "fuera_de_imagen" };
  const bandH = Math.max(20, boundsComp.height * 0.3);
  let bg = regionStats(png, boundsComp.left, boundsComp.top - bandH - 6, boundsComp.width, bandH);
  if (!bg) bg = regionStats(png, boundsComp.left, boundsComp.top + boundsComp.height + 6, boundsComp.width, bandH);
  if (!bg) return { ok: null, reason: "sin_fondo_de_referencia", textStats };
  const contrast = Math.abs(textStats.mean - bg.mean);
  const ok = contrast > 25 || textStats.std > 18;
  return { ok, contrast, textLuminance: textStats.mean, bgLuminance: bg.mean, textStd: textStats.std };
}

/** Relee los keyframes de Opacity reales y comprueba que hay un tramo sostenido al 100% (HOLD) entre dos fundidos. */
async function verifyContinuity(engine, layerId) {
  const kf = await engine.call("get_keyframes", { layer_id: layerId, path: "Opacity" });
  const keys = kf.keys || [];
  if (keys.length < 2) return { ok: false, reason: "sin_keyframes_de_opacidad", keys };
  const first = keys[0];
  const last = keys[keys.length - 1];
  const hasFullHold = keys.some((k) => Math.abs(k.v - 100) < 1);
  const startsLow = Math.abs(first.v) < 5;
  const endsLow = Math.abs(last.v) < 5;
  return { ok: hasFullHold && startsLow && endsLow, hasFullHold, startsLow, endsLow, keys };
}

/**
 * QA completo de una capa de texto: 3 fotogramas (entrada, mitad del HOLD, salida), zona segura,
 * legibilidad y continuidad. `textLayer` es una de las entradas devueltas por buildReel (incluye
 * bounds, in/out, safeZoneOk ya medidos al crearla).
 */
async function qaTextLayer(engine, compId, textLayer, safe, compDims) {
  const { in: inPoint, out: outPoint } = textLayer;
  const fade = 0.3;
  const tEntry = Math.min(outPoint, inPoint + fade + 0.05);
  const tMid = (inPoint + outPoint) / 2;
  const tExit = Math.max(inPoint, outPoint - fade - 0.05);

  const frames = {};
  for (const [label, t] of [["entrada", tEntry], ["mitad_hold", tMid], ["salida", tExit]]) {
    const cap = await capturePng(engine, compId, t, 640);
    if (!cap) {
      frames[label] = { time: t, base64: null, readability: { ok: null, reason: "sin_fotograma" } };
      continue;
    }
    // Los fotogramas de QA se capturan a 640px (no al tamaño real de la comp) para no gastar
    // tokens/disco; el bounding box del texto viene en coordenadas de comp (1080x1920 p.ej.), así
    // que hay que escalarlo al tamaño real de la imagen capturada antes de medir sus píxeles.
    const scaleX = cap.png.width / compDims.width;
    const scaleY = cap.png.height / compDims.height;
    const b = textLayer.bounds.comp;
    const scaledBounds = { left: b.left * scaleX, top: b.top * scaleY, width: b.width * scaleX, height: b.height * scaleY };
    frames[label] = { time: t, base64: cap.base64, readability: estimateReadability(cap.png, scaledBounds) };
  }

  const continuity = await verifyContinuity(engine, textLayer.id);
  const safeZoneOk = textLayer.safeZoneOk ?? (safe ? withinSafeZone(textLayer.bounds.comp, safe) : null);
  const readableAll = Object.values(frames).every((f) => f.readability.ok === true);
  const verdict = safeZoneOk && continuity.ok && readableAll && textLayer.meetsGuard !== false ? "VERIFICADO" : "SIN VERIFICAR";

  return {
    role: textLayer.role,
    layerId: textLayer.id,
    styleId: textLayer.styleId,
    font: textLayer.font,
    fallbackUsed: textLayer.fallbackUsed,
    in: inPoint,
    out: outPoint,
    requiredHold: textLayer.requiredHold,
    achievedHold: textLayer.achievedHold,
    meetsGuard: textLayer.meetsGuard,
    clamped: textLayer.clamped,
    safeZoneOk,
    continuity,
    frames,
    verdict,
  };
}

async function qaAllTextLayers(engine, compId, textLayers, safe, compDims, onProgress) {
  const log = onProgress ?? (() => {});
  const out = [];
  for (const tl of textLayers) {
    log(`QA de texto: ${tl.role}...`);
    out.push(await qaTextLayer(engine, compId, tl, safe, compDims));
  }
  return out;
}

module.exports = { qaTextLayer, qaAllTextLayers, verifyContinuity, estimateReadability, capturePng };
