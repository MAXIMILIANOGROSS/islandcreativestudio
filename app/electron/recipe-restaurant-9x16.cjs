// Receta determinista "Reel de restaurante 9:16", extraída en M0 auditando el proyecto real de
// restaurante de referencia (ver docs/ARCHITECTURE.md seccion 1.b). Sin IA: proporciones fijas sobre la duracion total.
"use strict";

// Proporciones reales medidas sobre reel_referencia_v2.aep (14s): hook 10.7%, cuerpo 48.6%,
// heroe 17.9%, eco 8.6%, cierre 14.3%.
const PROPORTIONS = { hook: 0.107, body: 0.486, hero: 0.179, eco: 0.086, close: 0.143 };
const TARGET_BODY_CLIP_SECONDS = 1.1; // media del cuerpo real (rango 1.0-1.2s)
const MIN_HOOK_SECONDS = 1.0;
const MIN_CLOSE_SECONDS = 1.5;

// El Tono/Saturación del proyecto original estaba presente pero inerte (Colorear=0, saturación
// maestra=0): no altera la imagen, así que no se replica aquí. Solo brillo/contraste + viñeta.
const GRADE = {
  brightness: -8,
  contrast: 18,
  vignetteAmount: 55,
  vignetteAngle: 45,
};

/**
 * Construye el plan de escenas para un reel de restaurante 9:16.
 * @param {object} input
 * @param {number} input.durationSec duracion total deseada
 * @param {{path:string,kind:"video"|"photo"}[]} input.media medios ya copiados en el proyecto, en el orden dado por el usuario
 * @param {string|null} input.logoPath logo (opcional)
 * @param {string|null} [input.musicPath] musica de fondo (opcional)
 * @param {string} input.businessName nombre del negocio para la tarjeta de cierre
 * @param {string} input.ctaText llamada a la accion ("Ven a probarlo", etc.)
 * @param {string} input.hookText texto corto del gancho inicial
 * @param {number} [input.width=1080]
 * @param {number} [input.height=1920]
 * @param {number} [input.fps=25]
 */
function buildPlan(input) {
  const { durationSec, media, logoPath, musicPath, businessName, ctaText, hookText } = input;
  const width = input.width ?? 1080;
  const height = input.height ?? 1920;
  const fps = input.fps ?? 25;

  if (!media || media.length === 0) {
    throw new Error("Se necesita al menos un video o foto para generar el reel");
  }

  let hookSec = Math.max(MIN_HOOK_SECONDS, durationSec * PROPORTIONS.hook);
  let closeSec = Math.max(MIN_CLOSE_SECONDS, durationSec * PROPORTIONS.close);
  let heroSec = durationSec * PROPORTIONS.hero;
  let ecoSec = durationSec * PROPORTIONS.eco;
  let bodySec = durationSec - hookSec - closeSec - heroSec - ecoSec;
  if (bodySec < TARGET_BODY_CLIP_SECONDS) {
    // Duracion total muy corta: se reescala todo proporcionalmente para que siga sumando durationSec.
    const fixed = hookSec + closeSec;
    const flexTotal = Math.max(0.1, durationSec - fixed);
    const flexSum = heroSec + ecoSec + TARGET_BODY_CLIP_SECONDS;
    heroSec = (heroSec / flexSum) * flexTotal;
    ecoSec = (ecoSec / flexSum) * flexTotal;
    bodySec = flexTotal - heroSec - ecoSec;
  }

  const videos = media.filter((m) => m.kind === "video");
  const photos = media.filter((m) => m.kind === "photo");
  const pickQueue = [...videos, ...photos].length ? [...videos, ...photos] : media;
  let cursor = 0;
  const next = () => {
    const m = pickQueue[cursor % pickQueue.length];
    cursor += 1;
    return m;
  };

  const hookMedia = videos[0] ?? next();
  const heroMedia = videos[1] ?? videos[0] ?? next();
  const ecoMedia = videos[2] ?? videos[0] ?? next();

  const numBodyClips = Math.max(1, Math.round(bodySec / TARGET_BODY_CLIP_SECONDS));
  const bodyClipSec = bodySec / numBodyClips;

  const scenes = [];
  let t = 0;
  scenes.push({ role: "hook", media: hookMedia, in: t, out: t + hookSec });
  t += hookSec;

  const halfBody = Math.ceil(numBodyClips / 2);
  for (let i = 0; i < halfBody && i < numBodyClips; i++) {
    scenes.push({ role: "body", media: next(), in: t, out: t + bodyClipSec });
    t += bodyClipSec;
  }

  scenes.push({ role: "hero", media: heroMedia, in: t, out: t + heroSec });
  t += heroSec;

  for (let i = halfBody; i < numBodyClips; i++) {
    scenes.push({ role: "body", media: next(), in: t, out: t + bodyClipSec });
    t += bodyClipSec;
  }

  scenes.push({ role: "eco", media: ecoMedia, in: t, out: t + ecoSec });
  t += ecoSec;

  const closeIn = t;
  const closeOut = durationSec;

  return {
    comp: { name: "reel", width, height, fps, duration: durationSec },
    grade: GRADE,
    scenes,
    hookText: { text: hookText, in: scenes[0].in, out: scenes[0].out },
    closing: { in: closeIn, out: closeOut, logoPath, businessName, ctaText },
    music: musicPath ? { path: musicPath, in: 0, out: durationSec } : null,
  };
}

module.exports = { buildPlan, PROPORTIONS, GRADE };
