// Estructura de carpetas del proyecto y copia verificada de medios. Nunca toca los originales del usuario.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const FOLDERS = [
  "PROJECT/AFTER_EFFECTS",
  "ASSETS/VIDEO",
  "ASSETS/IMAGES",
  "ASSETS/AUDIO",
  "ASSETS/LOGOS",
  "OUTPUT/PREVIEW",
  "OUTPUT/FINAL",
  "CONFIG",
  "LOGS",
];

function createProjectStructure(baseDir, projectName) {
  const root = path.join(baseDir, projectName);
  for (const folder of FOLDERS) {
    fs.mkdirSync(path.join(root, folder), { recursive: true });
  }
  return root;
}

function sha256File(filePath) {
  const data = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(data).digest("hex");
}

/** Categoría de asset por extensión -> subcarpeta de ASSETS. */
function categoryFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if ([".mp4", ".mov", ".m4v", ".avi", ".webm"].includes(ext)) return "ASSETS/VIDEO";
  if ([".jpg", ".jpeg", ".png", ".heic", ".webp", ".tif", ".tiff"].includes(ext)) return "ASSETS/IMAGES";
  if ([".mp3", ".wav", ".aac", ".m4a", ".flac"].includes(ext)) return "ASSETS/AUDIO";
  return "ASSETS/IMAGES";
}

/**
 * Copia un archivo de origen (fuera del proyecto, nunca se modifica) a la carpeta correspondiente del
 * proyecto, con progreso real byte a byte, y verifica la copia por tamaño + sha256 (el hash de origen
 * se calcula al vuelo durante la copia; el de destino se relee aparte, para detectar corrupciones de
 * escritura). Rechaza la promesa si la verificación falla (no deja un archivo a medias silenciosamente).
 * @param {(copiedBytes:number, totalBytes:number)=>void} [opts.onProgress]
 */
function copyVerified(projectRoot, sourcePath, { isLogo = false, onProgress } = {}) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(sourcePath)) {
      reject(new Error(`Archivo de origen no encontrado: ${sourcePath}`));
      return;
    }
    const category = isLogo ? "ASSETS/LOGOS" : categoryFor(sourcePath);
    const destDir = path.join(projectRoot, category);
    fs.mkdirSync(destDir, { recursive: true });
    let destName = path.basename(sourcePath);
    let destPath = path.join(destDir, destName);
    let n = 1;
    while (fs.existsSync(destPath)) {
      const ext = path.extname(destName);
      const base = path.basename(destName, ext);
      destPath = path.join(destDir, `${base}_${n}${ext}`);
      n += 1;
    }

    const srcSize = fs.statSync(sourcePath).size;
    const hash = crypto.createHash("sha256");
    let copied = 0;
    const srcStream = fs.createReadStream(sourcePath);
    const destStream = fs.createWriteStream(destPath);

    const fail = (err) => {
      fs.rmSync(destPath, { force: true });
      reject(err);
    };

    srcStream.on("data", (chunk) => {
      hash.update(chunk);
      copied += chunk.length;
      if (onProgress) onProgress(copied, srcSize || copied);
    });
    srcStream.on("error", fail);
    destStream.on("error", fail);
    destStream.on("finish", () => {
      try {
        const destSize = fs.statSync(destPath).size;
        if (srcSize !== destSize) {
          fail(new Error(`Copia incompleta (tamaño distinto) para ${sourcePath}`));
          return;
        }
        const srcHash = hash.digest("hex");
        const destHash = sha256File(destPath);
        if (srcHash !== destHash) {
          fail(new Error(`Copia corrupta (sha256 distinto) para ${sourcePath}`));
          return;
        }
        if (onProgress) onProgress(srcSize, srcSize);
        resolve({ sourcePath, projectPath: destPath, category, sha256: destHash, size: destSize });
      } catch (e) {
        fail(e);
      }
    });
    srcStream.pipe(destStream);
  });
}

module.exports = { createProjectStructure, copyVerified, sha256File, categoryFor, FOLDERS };
