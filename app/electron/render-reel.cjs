// Lanza el render real a traves de ae-motion (que a su vez usa aerender de After Effects) y
// espera a que termine. ffmpeg es opcional: ver docs/FFMPEG_LICENSING.md.
"use strict";

const path = require("node:path");
const { ffmpegPath, verifyOutput } = require("./media-tools.cjs");
const { defaultOutputModuleTemplateName } = require("./ae-connect.cjs");

/**
 * @param {import("./engine-client.cjs").EngineClient} engine
 * @param {{compId:number, outputDir:string, baseName:string, onProgress?: (msg:string)=>void}} opts
 */
async function renderReel(engine, { compId, outputDir, baseName, onProgress }) {
  const log = onProgress ?? (() => {});
  const ffmpeg = ffmpegPath();
  const hasFfmpeg = Boolean(ffmpeg);
  const ext = hasFfmpeg ? "mp4" : "mov";
  const outputPath = path.join(outputDir, `${baseName}.${ext}`);

  log(
    hasFfmpeg
      ? `ffmpeg encontrado (${ffmpeg}): se generará MP4 verificado`
      : "ffmpeg no encontrado: se generará el máster de After Effects (.mov) sin verificación extra"
  );

  // ae-motion asume "High Quality" como nombre de plantilla cuando no se indica una, pero en
  // instalaciones de After Effects no inglesas esa plantilla tiene otro nombre real (aquí,
  // español: "Calidad alta"), y aerender falla si se le pide un nombre que no existe. Se fija
  // siempre explícitamente al nombre real leído de las preferencias de AE de esta máquina.
  const omTemplate = defaultOutputModuleTemplateName() ?? "High Quality";
  log(`Plantilla de módulo de salida: "${omTemplate}"`);

  const args = {
    comp_id: compId,
    output_path: outputPath,
    overwrite: true,
    deliver: hasFfmpeg,
    om_template: omTemplate,
  };

  const { job_id } = await engine.call("render_start", args);
  log(`Render iniciado (job ${job_id})`);

  let status;
  for (;;) {
    status = await engine.call("render_status", { job_id });
    log(`Estado: ${status.state} ${status.percent ?? ""}% ${status.phase ?? ""}`.trim());
    if (status.state === "done" || status.state === "failed" || status.state === "canceled") break;
    await new Promise((r) => setTimeout(r, Math.max(500, (status.poll_after_s ?? 1) * 1000)));
  }

  if (status.state !== "done") {
    throw new Error(`Render terminó en estado ${status.state}: ${status.log_tail?.join("\n") ?? ""}`);
  }

  const finalPath = status.output_path ?? outputPath;
  log("Verificando el archivo de salida con ffprobe...");
  const verification = verifyOutput(finalPath);
  if (verification.ok === true) {
    log(`Verificado: ${verification.duration.toFixed(2)}s, ${verification.width}x${verification.height}, audio=${verification.hasAudio}`);
  } else if (verification.ok === "unknown") {
    log("No se pudo verificar con ffprobe (no disponible): el archivo se generó pero sin esta comprobación extra.");
  } else {
    throw new Error(`El archivo de salida no pasó la verificación (${verification.reason}): ${finalPath}`);
  }

  return {
    outputPath: finalPath,
    verified: verification.ok === true,
    format: ext,
    check: status.check,
    ffprobe: verification,
  };
}

module.exports = { renderReel };
