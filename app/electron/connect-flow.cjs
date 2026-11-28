// Flujo completo de "Conectar After Effects" en un clic (sección 2 de SPEC/MASTER_PROMPT.md):
// detectar instalación -> instalar/actualizar panel CEP -> activar PlayerDebugMode -> abrir After
// Effects si no está abierto -> esperar el bridge -> prueba real (comp de prueba + fotograma) a
// través de la lista blanca de ae-motion.
//
// El ajuste "Permitir que los scripts escriban archivos y accedan a la red" NO se usa como
// condición de corte: leerlo del fichero de preferencias de AE es poco fiable (AE solo vuelca
// preferencias a disco al cerrarse, no mientras está abierto, así que el fichero puede reflejar
// un valor antiguo aunque el usuario lo haya activado en la sesión actual; además ya nos equivocamos
// una vez asumiendo el nombre de fichero en inglés). La prueba definitiva de que todo funciona es
// que el bridge de ae-motion responda y la llamada real a After Effects tenga éxito: eso es lo que
// decide ok:true/false. La lectura de la preferencia se guarda solo como pista para el mensaje de
// error si el bridge o la prueba real fallan de verdad.
"use strict";

const {
  detectInstallations,
  installOrUpdatePanel,
  enablePlayerDebugMode,
  scriptingNetworkAccessState,
  detectAeUiLanguage,
  isAfterEffectsRunning,
  launchAfterEffects,
  waitForBridge,
} = require("./ae-connect.cjs");
const { EngineClient } = require("./engine-client.cjs");

/**
 * @param {(msg:string)=>void} onProgress
 */
async function connectAfterEffects(onProgress) {
  const log = onProgress ?? (() => {});

  const installs = detectInstallations();
  if (installs.length === 0) {
    return {
      ok: false,
      step: "detect",
      message: "No se encontró ninguna instalación de After Effects en este equipo.",
    };
  }
  const installation = installs[0];
  log(`After Effects ${installation.year} encontrado (versión ${installation.version ?? "desconocida"}).`);

  const cepDest = installOrUpdatePanel();
  log(`Panel de ae-motion instalado/actualizado en ${cepDest}.`);

  const pdm = enablePlayerDebugMode();
  log(`PlayerDebugMode activado para CSXS ${pdm.versions.join(", ")}.`);

  // Solo informativo (ver nota de cabecera): nunca corta el flujo por sí solo.
  const net = scriptingNetworkAccessState(installation.version);
  const uiLang = detectAeUiLanguage(installation.version);
  log(`Ajuste "Permitir que los scripts escriban archivos y accedan a la red" (según preferencias en disco, puede estar desactualizado): ${net.state}.`);

  const scriptingHint = (lang) =>
    lang === "es"
      ? 'Si el problema persiste, comprueba en After Effects: Ajustes → Scripts y expresiones → "Permitir que los scripts escriban archivos y accedan a la red".'
      : 'If the problem persists, check in After Effects: Settings → Scripting & Expressions → "Allow Scripts to Write Files and Access Network".';

  const wasRunning = isAfterEffectsRunning();
  if (!wasRunning) {
    log("After Effects no está abierto: abriéndolo automáticamente...");
    launchAfterEffects(installation);
  } else {
    log("After Effects ya está abierto.");
  }

  const bridgeWait = await waitForBridge({ onProgress: log });
  if (!bridgeWait.ok) {
    return {
      ok: false,
      step: "bridge_timeout",
      installation,
      net,
      uiLang,
      message:
        `After Effects no respondió a tiempo. Ábrelo manualmente, abre el panel "AE Motion MCP" (Ventana → Extensiones) y espera a que termine de cargar, luego pulsa Conectar de nuevo. ${scriptingHint(uiLang)}`,
    };
  }
  log(`Bridge de ae-motion activo en el puerto ${bridgeWait.info.port}.`);

  log("Haciendo una prueba real: composición de prueba y fotograma...");
  const engine = new EngineClient();
  try {
    await engine.connect();
    await engine.call("open_project", { new: true, discard_unsaved: true });
    const comp = await engine.call("create_comp", {
      name: "__island_creative_studio_test__",
      width: 640,
      height: 360,
      fps: 25,
      duration: 1,
    });
    const frame = await engine.call("preview_frame", { comp_id: comp.id, time: 0 });
    log("Prueba real superada: After Effects respondió y generó un fotograma.");
    return {
      ok: true,
      installation,
      net,
      uiLang,
      cepDest,
      test: { compId: comp.id, hasFrame: Boolean(frame) },
    };
  } catch (e) {
    return {
      ok: false,
      step: "engine_test_failed",
      installation,
      net,
      uiLang,
      message: `La prueba real falló: ${e.message} ${scriptingHint(uiLang)}`,
    };
  } finally {
    await engine.disconnect();
  }
}

module.exports = { connectAfterEffects };
