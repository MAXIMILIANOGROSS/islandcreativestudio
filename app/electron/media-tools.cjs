// Localiza ffmpeg/ffprobe de forma robusta: una app lanzada desde Finder/Dock (doble clic) NO
// hereda el PATH de un shell de usuario (bash/zsh con Homebrew en el PATH), así que confiar solo
// en `execFileSync("ffmpeg", ...)` falla en la app empaquetada aunque funcione en terminal.
// Estrictamente de solo lectura: nunca se instala ni se modifica nada aquí, solo se detecta.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const EXTRA_DIRS =
  process.platform === "win32"
    ? [
        "C:\\ProgramData\\chocolatey\\bin", // Chocolatey
        path.join(require("node:os").homedir(), "scoop", "shims"), // Scoop
        "C:\\ffmpeg\\bin", // instalación manual típica (ffmpeg.org)
      ]
    : [
        "/opt/homebrew/bin", // Homebrew en Apple Silicon
        "/usr/local/bin", // Homebrew en Intel / instalaciones manuales
        "/opt/local/bin", // MacPorts
      ];

function candidatePaths(binName) {
  // En Windows los ejecutables llevan ".exe"; buscar "ffmpeg" a secas nunca encuentra "ffmpeg.exe".
  const fileName = process.platform === "win32" && !binName.endsWith(".exe") ? `${binName}.exe` : binName;
  const fromPath = (process.env.PATH || "").split(path.delimiter).filter(Boolean);
  const dirs = [...fromPath, ...EXTRA_DIRS];
  const seen = new Set();
  const out = [];
  for (const dir of dirs) {
    const full = path.join(dir, fileName);
    if (seen.has(full)) continue;
    seen.add(full);
    out.push(full);
  }
  return out;
}

/** Devuelve la ruta absoluta del binario si funciona (`-version` sale bien), o null. */
function findBinary(binName) {
  for (const full of candidatePaths(binName)) {
    if (!fs.existsSync(full)) continue;
    try {
      execFileSync(full, ["-version"], { stdio: "ignore" });
      return full;
    } catch {
      /* binario presente pero no ejecutable/roto: seguimos buscando */
    }
  }
  return null;
}

function ffmpegPath() {
  return findBinary("ffmpeg");
}

function ffprobePath() {
  return findBinary("ffprobe");
}

/**
 * Verifica un MP4/MOV de salida con ffprobe: existe, pesa más de 0 bytes, tiene al menos una
 * pista de vídeo y una duración > 0. No es una verificación de calidad (eso ya lo hace ae-motion
 * cuando se pide `deliver`), es la confirmación mínima de "el archivo no está roto".
 */
function verifyOutput(outputPath) {
  if (!fs.existsSync(outputPath)) {
    return { ok: false, reason: "archivo_no_existe", outputPath };
  }
  const size = fs.statSync(outputPath).size;
  if (size === 0) {
    return { ok: false, reason: "archivo_vacio", outputPath, size };
  }
  const probe = ffprobePath();
  if (!probe) {
    return { ok: "unknown", reason: "ffprobe_no_disponible", outputPath, size };
  }
  let raw;
  try {
    raw = execFileSync(probe, [
      "-v", "error",
      "-print_format", "json",
      "-show_format",
      "-show_streams",
      outputPath,
    ], { encoding: "utf8" });
  } catch (e) {
    return { ok: false, reason: `ffprobe_fallo: ${e.message}`, outputPath, size };
  }
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return { ok: false, reason: "ffprobe_salida_no_valida", outputPath, size };
  }
  const duration = Number(data.format?.duration ?? 0);
  const videoStream = (data.streams || []).find((s) => s.codec_type === "video");
  const audioStream = (data.streams || []).find((s) => s.codec_type === "audio");
  if (!videoStream) {
    return { ok: false, reason: "sin_pista_de_video", outputPath, size, duration };
  }
  if (!(duration > 0)) {
    return { ok: false, reason: "duracion_cero_o_invalida", outputPath, size, duration };
  }
  return {
    ok: true,
    outputPath,
    size,
    duration,
    width: videoStream.width ?? null,
    height: videoStream.height ?? null,
    codec: videoStream.codec_name ?? null,
    hasAudio: Boolean(audioStream),
  };
}

module.exports = { ffmpegPath, ffprobePath, verifyOutput, findBinary };
