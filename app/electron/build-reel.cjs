// Ejecuta un plan (de recipe-restaurant-9x16.cjs) contra After Effects real a traves del
// EngineClient (lista blanca de herramientas de ae-motion). Sin IA: todo determinista.
"use strict";

const {
  safeZone,
  withinSafeZone,
  continuityLifetime,
  CENTER_ANCHOR_EXPR,
  TEXT_STYLES,
  STYLE_IDS,
  resolveFont,
  layoutStack,
} = require("./text-engine.cjs");

function fadeKeys(inTime, outTime, fadeSeconds = 0.3) {
  const fadeIn = Math.min(fadeSeconds, (outTime - inTime) / 2);
  return [
    { t: inTime, v: 0 },
    { t: inTime + fadeIn, v: 100 },
    { t: outTime - fadeIn, v: 100 },
    { t: outTime, v: 0 },
  ];
}

/**
 * Crea una capa de texto con un estilo real de TEXT STUDIO: fuente resuelta vía find_fonts (con
 * aviso si hace falta el fallback), tamaño/color/tracking/trazo del estilo, sombra nativa si el
 * estilo la pide, y el motor de centrado dinámico (expresión en el Punto de Anclaje sobre
 * sourceRectAtTime, regla T1.1) para que quede centrado en [x,y] pase lo que pase con el contenido.
 * Después de crearla comprueba la zona segura con el bounding box REAL (get_layer) y la corrige una
 * vez si se sale; nunca se asume que cabe sin medir.
 */
async function createStyledText(engine, { compId, role, text, styleId, inPoint, outPoint, x, y, compWidth, safe }) {
  const style = TEXT_STYLES[styleId] || TEXT_STYLES[STYLE_IDS[0]];
  const { font, fallbackUsed } = await resolveFont(engine, style);

  const layer = await engine.call("add_layer", {
    comp_id: compId,
    kind: "text",
    options: { text, in: inPoint, out: outPoint, position: [x, y], anchor: "center" },
  });

  const textStyle = {
    layer_id: layer.id,
    font,
    size: Math.round(compWidth * style.sizeFrac),
    color: style.color,
    tracking: style.tracking,
    justification: style.justification,
  };
  if (style.strokeColor) {
    textStyle.stroke = true;
    textStyle.stroke_color = style.strokeColor;
    textStyle.stroke_width = style.strokeWidth;
  }
  const setRes = await engine.call("set_text", textStyle);

  if (style.shadow) {
    await engine.call("apply_effect", {
      layer_id: layer.id,
      match_name: "ADBE Drop Shadow",
      params: {
        "ADBE Drop Shadow-0001": [0, 0, 0, 1],
        "ADBE Drop Shadow-0002": 180,
        "ADBE Drop Shadow-0003": 90,
        "ADBE Drop Shadow-0004": 6,
        "ADBE Drop Shadow-0005": 40,
      },
    });
  }

  await engine.call("set_expression", { layer_id: layer.id, path: "anchor", expression: CENTER_ANCHOR_EXPR });

  let info = await engine.call("get_layer", { layer_id: layer.id });
  let safeZoneOk = safe ? withinSafeZone(info.bounds.comp, safe) : null;
  if (safe && !safeZoneOk) {
    // Se sale de la zona segura: empuja justo lo necesario para volver a entrar y se vuelve a medir.
    const b = info.bounds.comp;
    let nx = x;
    let ny = y;
    if (b.left < safe.x0) nx += safe.x0 - b.left;
    if (b.left + b.width > safe.x1) nx -= b.left + b.width - safe.x1;
    if (b.top < safe.y0) ny += safe.y0 - b.top;
    if (b.top + b.height > safe.y1) ny -= b.top + b.height - safe.y1;
    await engine.call("set_property", { layer_id: layer.id, path: "position", value: [nx, ny, 0] });
    info = await engine.call("get_layer", { layer_id: layer.id });
    safeZoneOk = withinSafeZone(info.bounds.comp, safe);
  }

  return {
    id: layer.id,
    role,
    styleId: style.id,
    font,
    fallbackUsed,
    skipped: setRes.skipped ?? null,
    in: inPoint,
    out: outPoint,
    bounds: info.bounds,
    safeZoneOk,
  };
}

/**
 * @param {import("./engine-client.cjs").EngineClient} engine
 * @param {ReturnType<typeof import("./recipe-restaurant-9x16.cjs").buildPlan>} plan
 * @param {{onProgress?: (msg: string) => void, textStyleId?: string}} [opts]
 */
async function buildReel(engine, plan, opts = {}) {
  const log = opts.onProgress ?? (() => {});
  const textStyleId = opts.textStyleId && TEXT_STYLES[opts.textStyleId] ? opts.textStyleId : STYLE_IDS[0];
  const { comp, grade, scenes, hookText, closing, music } = plan;
  const safe = safeZone(comp.width, comp.height);

  log(`Creando composición ${comp.width}x${comp.height} @ ${comp.fps}fps, ${comp.duration}s`);
  const compResult = await engine.call("create_comp", {
    name: comp.name,
    width: comp.width,
    height: comp.height,
    fps: comp.fps,
    duration: comp.duration,
  });
  const compId = compResult.id;

  // Importar cada medio una sola vez (dedupe por ruta).
  const uniquePaths = [...new Set(scenes.map((s) => s.media.path))];
  const itemIdByPath = new Map();
  for (const p of uniquePaths) {
    log(`Importando ${p}`);
    const r = await engine.call("import_footage", { path: p });
    itemIdByPath.set(p, r.id ?? r.item_id ?? r.items?.[0]?.id);
  }
  let logoItemId = null;
  if (closing.logoPath) {
    log(`Importando logo ${closing.logoPath}`);
    const r = await engine.call("import_footage", { path: closing.logoPath });
    logoItemId = r.id ?? r.item_id ?? r.items?.[0]?.id;
  }

  for (const scene of scenes) {
    const itemId = itemIdByPath.get(scene.media.path);
    log(`Escena ${scene.role}: ${scene.media.path} (${scene.in.toFixed(2)}s - ${scene.out.toFixed(2)}s)`);
    await engine.call("add_layer", {
      comp_id: compId,
      kind: "footage",
      options: { item_id: itemId, in: scene.in, out: scene.out, fit: "cover" },
    });
  }

  // ---- TEXT STUDIO (T1): gancho, con Text Continuity Guard — su vida es independiente del clip
  // de debajo; si hace falta más tiempo del que dura el plano del gancho para poder leerlo, el
  // texto sigue sobre los planos siguientes (nunca lo corta un corte de montaje), topado como muy
  // tarde en el inicio de la tarjeta de cierre. ----
  log("Creando texto de gancho (TEXT STUDIO)");
  const hookLifetime = continuityLifetime({
    text: hookText.text,
    desiredIn: hookText.in,
    desiredOut: hookText.out,
    ceilingOut: closing.in,
  });
  const hookInfo = await createStyledText(engine, {
    compId,
    role: "hook",
    text: hookText.text,
    styleId: textStyleId,
    inPoint: hookLifetime.in,
    outPoint: hookLifetime.out,
    x: comp.width / 2,
    y: safe.y1 - 40,
    compWidth: comp.width,
    safe,
  });
  await engine.call("set_keyframes", {
    layer_id: hookInfo.id,
    path: "Opacity",
    keys: fadeKeys(hookLifetime.in, hookLifetime.out),
  });
  if (!hookLifetime.meetsGuard) {
    log(
      `AVISO Text Continuity Guard: el gancho necesitaría ${hookLifetime.requiredHold.toFixed(1)}s de HOLD y solo hay sitio para ${hookLifetime.achievedHold.toFixed(1)}s antes de la tarjeta de cierre.`
    );
  }
  if (hookInfo.fallbackUsed) log(`Fuente "${TEXT_STYLES[textStyleId].fontQuery}" no encontrada: usando ${hookInfo.font}.`);

  // Capa de ajuste de grading, toda la comp.
  log("Aplicando grading");
  const gradeLayer = await engine.call("add_layer", {
    comp_id: compId,
    kind: "adjustment",
    options: { in: 0, out: comp.duration },
  });
  await engine.call("apply_effect", {
    layer_id: gradeLayer.id,
    match_name: "ADBE Brightness & Contrast 2",
    params: {
      "ADBE Brightness & Contrast 2-0001": grade.brightness,
      "ADBE Brightness & Contrast 2-0002": grade.contrast,
    },
  });
  await engine.call("apply_effect", {
    layer_id: gradeLayer.id,
    match_name: "CS Vignette",
    params: { "CS Vignette-0001": grade.vignetteAmount, "CS Vignette-0002": grade.vignetteAngle },
  });

  // Tarjeta de cierre: logo (monocromo, relleno blanco) + nombre + CTA ("firma de marca" + CTA de
  // la jerarquía T1). Nombre y CTA se apilan con "Diseño automático": se crean, se mide su alto
  // REAL (bounds.content, invariante a la posición) y se reparten sin solapes dentro de su banda.
  log("Construyendo tarjeta de cierre");
  if (logoItemId) {
    const logoLayer = await engine.call("add_layer", {
      comp_id: compId,
      kind: "footage",
      options: {
        item_id: logoItemId,
        in: closing.in,
        out: closing.out,
        position: [comp.width / 2, Math.round(comp.height * 0.396)],
      },
    });
    await engine.call("set_property", { layer_id: logoLayer.id, path: "Scale", value: [32, 32, 100] });
    await engine.call("apply_effect", {
      layer_id: logoLayer.id,
      match_name: "ADBE Fill",
      params: { "ADBE Fill-0002": [1, 1, 1, 1] },
    });
    await engine.call("set_keyframes", {
      layer_id: logoLayer.id,
      path: "Opacity",
      keys: fadeKeys(closing.in, closing.out),
    });
  }

  const nameLifetime = continuityLifetime({
    text: closing.businessName,
    desiredIn: closing.in,
    desiredOut: closing.out,
    ceilingOut: comp.duration,
    floorIn: closing.in,
  });
  const ctaLifetime = continuityLifetime({
    text: closing.ctaText,
    desiredIn: closing.in,
    desiredOut: closing.out,
    ceilingOut: comp.duration,
    floorIn: closing.in,
  });

  const nameInfo = await createStyledText(engine, {
    compId,
    role: "brand_signature",
    text: closing.businessName,
    styleId: textStyleId,
    inPoint: nameLifetime.in,
    outPoint: nameLifetime.out,
    x: comp.width / 2,
    y: Math.round(comp.height * 0.51),
    compWidth: comp.width,
    safe,
  });
  const ctaInfo = await createStyledText(engine, {
    compId,
    role: "cta",
    text: closing.ctaText,
    styleId: textStyleId,
    inPoint: ctaLifetime.in,
    outPoint: ctaLifetime.out,
    x: comp.width / 2,
    y: Math.round(comp.height * 0.5625),
    compWidth: comp.width,
    safe,
  });

  // Diseño automático: reparte nombre + CTA sin solapes según su alto real medido.
  const stackBand = { y0: Math.round(comp.height * 0.46), y1: Math.round(comp.height * 0.63) };
  const stacked = layoutStack(
    [
      { role: "brand_signature", heightPx: nameInfo.bounds.content.height },
      { role: "cta", heightPx: ctaInfo.bounds.content.height },
    ],
    stackBand,
    { gap: Math.round(comp.height * 0.012) }
  );
  await engine.call("set_property", { layer_id: nameInfo.id, path: "position", value: [comp.width / 2, stacked.brand_signature, 0] });
  await engine.call("set_property", { layer_id: ctaInfo.id, path: "position", value: [comp.width / 2, stacked.cta, 0] });

  await engine.call("set_keyframes", { layer_id: nameInfo.id, path: "Opacity", keys: fadeKeys(nameLifetime.in, nameLifetime.out) });
  await engine.call("set_keyframes", { layer_id: ctaInfo.id, path: "Opacity", keys: fadeKeys(ctaLifetime.in, ctaLifetime.out) });

  if (music?.path) {
    log(`Música de fondo: ${music.path}`);
    const musicItem = await engine.call("import_footage", { path: music.path });
    const musicItemId = musicItem.id ?? musicItem.item_id ?? musicItem.items?.[0]?.id;
    const musicLayer = await engine.call("add_layer", {
      comp_id: compId,
      kind: "footage",
      options: { item_id: musicItemId, in: music.in, out: music.out },
    });
    // Atenuada bajo el sonido ambiente de los vídeos (sizzle/vapor), nunca a volumen completo.
    await engine.call("set_property", { layer_id: musicLayer.id, path: "volume", value: -14 });
  }

  const textLayers = [
    { ...hookInfo, requiredHold: hookLifetime.requiredHold, achievedHold: hookLifetime.achievedHold, meetsGuard: hookLifetime.meetsGuard, clamped: hookLifetime.clamped },
    { ...nameInfo, requiredHold: nameLifetime.requiredHold, achievedHold: nameLifetime.achievedHold, meetsGuard: nameLifetime.meetsGuard, clamped: nameLifetime.clamped },
    { ...ctaInfo, requiredHold: ctaLifetime.requiredHold, achievedHold: ctaLifetime.achievedHold, meetsGuard: ctaLifetime.meetsGuard, clamped: ctaLifetime.clamped },
  ];

  return { compId, textLayers, textStyleId, safeZone: safe };
}

module.exports = { buildReel, fadeKeys, createStyledText };
