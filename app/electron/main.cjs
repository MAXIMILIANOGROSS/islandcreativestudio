// Proceso principal de Island Creative Studio. Arranca sola al hacer doble clic en la app: no hay
// servidor, no hay localhost para el usuario, no hace falta Terminal. El motor ae-motion se lanza
// como proceso hijo usando el propio Node embebido en Electron (ver electron/engine-client.cjs).
"use strict";

const path = require("node:path");
const fs = require("node:fs");
const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron");

const { createProjectStructure, copyVerified } = require("./project-fs.cjs");
const { connectAfterEffects } = require("./connect-flow.cjs");
const { EngineClient } = require("./engine-client.cjs");
const { buildPlan } = require("./recipe-restaurant-9x16.cjs");
const { buildReel } = require("./build-reel.cjs");
const { renderReel } = require("./render-reel.cjs");
const { qaAllTextLayers } = require("./text-qa.cjs");
const { STYLE_IDS, TEXT_STYLES, CENTER_ANCHOR_EXPR, layoutStack, withinSafeZone } = require("./text-engine.cjs");
const youtube = require("./youtube.cjs");

// Último reel generado: compId + textLayers + zona segura, para que los 3 botones globales de
// TEXT STUDIO ("Centrar texto", "Bloquear texto", "Diseño automático") puedan operar en vivo sobre
// el comp real ya montado, sin tener que regenerar todo el reel.
let lastGenerated = null;

let mainWindow = null;

// Carpeta por defecto para proyectos nuevos: el disco interno de desarrollo (este Mac) tiene muy
// poco espacio libre (ver docs/ARCHITECTURE.md), así que por defecto se usa el T5 EVO donde ya
// vive el resto de la producción. Esto es específico de ESTA máquina de desarrollo: en cualquier
// otro ordenador (incluido Windows, que nunca tiene "/Volumes/T5 EVO") no aplica, y se usa
// Documentos directamente sin avisar de nada que el usuario no haya conectado nunca.
const T5_STUDIO_DIR = "/Volumes/T5 EVO/IslandCrew/MotionStudio/02_ESTUDIO";

function defaultProjectsBaseDirInfo() {
  if (process.platform === "darwin" && fs.existsSync(T5_STUDIO_DIR)) {
    return { dir: T5_STUDIO_DIR, externalMissing: false };
  }
  if (process.platform === "darwin") {
    return {
      dir: path.join(app.getPath("documents"), "Island Creative Studio"),
      externalMissing: true,
      attemptedPath: T5_STUDIO_DIR,
    };
  }
  return { dir: path.join(app.getPath("documents"), "Island Creative Studio"), externalMissing: false };
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 800,
    minWidth: 900,
    minHeight: 650,
    title: "Island Creative Studio",
    backgroundColor: "#0b1320",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  mainWindow.loadFile(path.join(__dirname, "..", "renderer", "index.html"));
  mainWindow.once("ready-to-show", () => mainWindow.show());
}

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

// ---- IPC: After Effects ----

ipcMain.handle("ae:connect", async (event) => {
  const send = (msg) => event.sender.send("ae:connect:progress", msg);
  try {
    return await connectAfterEffects(send);
  } catch (e) {
    return { ok: false, step: "unexpected_error", message: e.message };
  }
});

// ---- IPC: Proyecto ----

ipcMain.handle("project:defaultBaseDir", () => defaultProjectsBaseDirInfo());

ipcMain.handle("project:chooseBaseDir", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Elige dónde guardar el proyecto",
    properties: ["openDirectory", "createDirectory"],
    defaultPath: defaultProjectsBaseDirInfo().dir,
  });
  if (result.canceled || result.filePaths.length === 0) return null;
  return result.filePaths[0];
});

ipcMain.handle("project:create", async (_event, { baseDir, projectName }) => {
  const base = baseDir || defaultProjectsBaseDirInfo().dir;
  fs.mkdirSync(base, { recursive: true });
  const safeName = String(projectName || "mi_reel").trim().replace(/[\\/:*?"<>|]/g, "_");
  const root = createProjectStructure(base, safeName);
  return { root, projectName: safeName };
});

// Formatos admitidos (ver SPEC y mensaje al usuario si añade algo distinto).
const PHOTO_EXT = new Set([".jpg", ".jpeg", ".png", ".heic", ".webp"]);
const VIDEO_EXT = new Set([".mp4", ".mov", ".m4v"]);
const MEDIA_EXT = new Set([...PHOTO_EXT, ...VIDEO_EXT]);
// SVG NO se admite: se probó en vivo y After Effects rechaza `importFile` para .svg vía scripting
// ("no es un tipo de archivo válido para la importación"), aunque el Finder sí lo reconoce.
const LOGO_EXT = new Set([".png", ".jpg", ".jpeg"]);
const MUSIC_EXT = new Set([".mp3", ".wav", ".m4a", ".aac"]);

const extList = (set) => [...set].map((e) => e.slice(1)).join(", ");

ipcMain.handle("project:addMedia", async (event, { projectRoot, sourcePath, slot }) => {
  const ext = path.extname(sourcePath).toLowerCase();
  const onProgress = (copied, total) => {
    event.sender.send("media:copyProgress", { sourcePath, percent: total ? Math.round((copied / total) * 100) : 100 });
  };
  try {
    if (slot === "logo") {
      if (!LOGO_EXT.has(ext)) {
        return { ok: false, message: `Formato no compatible para el logo: "${ext || "(sin extensión)"}". Admitidos: ${extList(LOGO_EXT)}.` };
      }
      const copy = await copyVerified(projectRoot, sourcePath, { isLogo: true, onProgress });
      return { ok: true, slot, kind: "logo", ...copy };
    }
    if (slot === "music") {
      if (!MUSIC_EXT.has(ext)) {
        return { ok: false, message: `Formato no compatible para música: "${ext || "(sin extensión)"}". Admitidos: ${extList(MUSIC_EXT)}.` };
      }
      const copy = await copyVerified(projectRoot, sourcePath, { onProgress });
      return { ok: true, slot, kind: "audio", ...copy };
    }
    // slot === "media": fotos y vídeos, nunca audio ni logo aquí.
    if (!MEDIA_EXT.has(ext)) {
      return {
        ok: false,
        message: `Formato no compatible: "${ext || "(sin extensión)"}". Admitidos para fotos y vídeos: ${extList(MEDIA_EXT)}.`,
      };
    }
    const copy = await copyVerified(projectRoot, sourcePath, { onProgress });
    const kind = PHOTO_EXT.has(ext) ? "photo" : "video";
    return { ok: true, slot, kind, ...copy };
  } catch (e) {
    return { ok: false, message: e.message };
  }
});

/** Recorre una carpeta (recursivo, ignora ocultos) y devuelve las rutas de fotos/vídeos compatibles. */
function scanMediaFolder(dir) {
  const out = [];
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...scanMediaFolder(full));
    } else if (MEDIA_EXT.has(path.extname(entry.name).toLowerCase())) {
      out.push(full);
    }
  }
  return out;
}

ipcMain.handle("media:pickFiles", async (_event, slot) => {
  const filtersBySlot = {
    media: [{ name: "Fotos y vídeos", extensions: [...MEDIA_EXT].map((e) => e.slice(1)) }],
    logo: [{ name: "Logo", extensions: [...LOGO_EXT].map((e) => e.slice(1)) }],
    music: [{ name: "Música", extensions: [...MUSIC_EXT].map((e) => e.slice(1)) }],
  };
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Elegir archivos",
    properties: slot === "media" ? ["openFile", "multiSelections"] : ["openFile"],
    filters: filtersBySlot[slot] || undefined,
  });
  if (result.canceled) return [];
  return result.filePaths;
});

ipcMain.handle("media:pickFolder", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Elegir carpeta de fotos y vídeos",
    properties: ["openDirectory"],
  });
  if (result.canceled || result.filePaths.length === 0) return [];
  return scanMediaFolder(result.filePaths[0]);
});

ipcMain.handle("project:removeMedia", async (_event, { projectPath }) => {
  try {
    fs.rmSync(projectPath, { force: true });
    return { ok: true };
  } catch (e) {
    return { ok: false, message: e.message };
  }
});

// ---- IPC: Generar reel (modo NATIVO, sin IA) ----

ipcMain.handle("project:generate", async (event, { projectRoot, projectName, media, logoPath, musicPath, durationSec, businessName, ctaText, hookText, textStyleId }) => {
  const send = (msg) => event.sender.send("generate:progress", msg);
  const engine = new EngineClient();
  try {
    if (!media || media.length === 0) {
      return { ok: false, message: "Añade al menos una foto o un vídeo antes de generar." };
    }
    const plan = buildPlan({ durationSec, media, logoPath: logoPath || null, musicPath: musicPath || null, businessName, ctaText, hookText });
    fs.writeFileSync(path.join(projectRoot, "CONFIG", "plan.json"), JSON.stringify(plan, null, 2));
    send(`Plan generado: ${plan.scenes.length} escenas, ${durationSec}s.`);

    send("Conectando con el motor de After Effects...");
    // Mínimo privilegio: el motor solo puede leer/escribir dentro de la carpeta de este proyecto
    // (los medios ya se copiaron ahí antes de generar; ver docs/ARCHITECTURE.md, riesgo AE_MCP_ALLOWED_DIRS).
    await engine.connect([projectRoot]);
    await engine.call("open_project", { new: true, discard_unsaved: true });

    const { compId, textLayers, safeZone } = await buildReel(engine, plan, { onProgress: send, textStyleId });

    send("Verificando textos (TEXT STUDIO QA)...");
    const textQA = await qaAllTextLayers(engine, compId, textLayers, safeZone, { width: plan.comp.width, height: plan.comp.height }, send);
    for (const q of textQA) {
      send(`QA ${q.role}: ${q.verdict} (zona segura: ${q.safeZoneOk ? "sí" : "no"}, continuidad: ${q.continuity.ok ? "sí" : "no"}, legible: ${Object.values(q.frames).every((f) => f.readability.ok === true) ? "sí" : "no"})`);
    }
    lastGenerated = {
      compId,
      projectRoot,
      safeZone,
      compWidth: plan.comp.width,
      compHeight: plan.comp.height,
      textLayers: textLayers.map((t) => ({ id: t.id, role: t.role, in: t.in, out: t.out })),
    };

    const aepPath = path.join(projectRoot, "PROJECT", "AFTER_EFFECTS", `${projectName || "reel"}.aep`);
    send("Guardando el proyecto de After Effects...");
    await engine.call("save_project", { path: aepPath, overwrite: true });

    const outputDir = path.join(projectRoot, "OUTPUT", "FINAL");
    const result = await renderReel(engine, {
      compId,
      outputDir,
      baseName: "reel",
      onProgress: send,
    });

    return { ok: true, aepPath, textQA, ...result };
  } catch (e) {
    return { ok: false, message: e.message };
  } finally {
    await engine.disconnect();
  }
});

// ---- IPC: TEXT STUDIO — 3 botones globales (T1) ----
// Operan en vivo sobre el comp del último reel generado (lastGenerated). Si no hay ninguno
// todavía, explican exactamente qué harán en vez de fallar en silencio (regla de interfaz de
// SPEC/TEXT_STUDIO.md: "el botón lo hace o explica qué hará").

ipcMain.handle("text:center", async () => {
  if (!lastGenerated) {
    return { ok: false, message: "Todavía no hay ningún reel generado. Genera un reel y este botón recentrará sus textos en vivo." };
  }
  const engine = new EngineClient();
  try {
    await engine.connect([lastGenerated.projectRoot]);
    for (const t of lastGenerated.textLayers) {
      await engine.call("set_expression", { layer_id: t.id, path: "anchor", expression: CENTER_ANCHOR_EXPR });
    }
    return { ok: true, message: `Centrado aplicado a ${lastGenerated.textLayers.length} textos.` };
  } catch (e) {
    return { ok: false, message: e.message };
  } finally {
    await engine.disconnect();
  }
});

ipcMain.handle("text:lock", async () => {
  if (!lastGenerated) {
    return { ok: false, message: "Todavía no hay ningún reel generado. Genera un reel y este botón bloqueará sus textos (posición, duración y continuidad) para que no se puedan mover sin querer." };
  }
  const engine = new EngineClient();
  try {
    await engine.connect([lastGenerated.projectRoot]);
    for (const t of lastGenerated.textLayers) {
      await engine.call("set_layer", { layer_id: t.id, locked: true });
    }
    return { ok: true, message: `${lastGenerated.textLayers.length} textos bloqueados en After Effects (posición, duración y continuidad fijadas).` };
  } catch (e) {
    return { ok: false, message: e.message };
  } finally {
    await engine.disconnect();
  }
});

ipcMain.handle("text:autoLayout", async () => {
  if (!lastGenerated) {
    return { ok: false, message: "Todavía no hay ningún reel generado. Genera un reel y este botón repartirá sus textos sin solapes según su tamaño real." };
  }
  const engine = new EngineClient();
  try {
    await engine.connect([lastGenerated.projectRoot]);
    const comp = { width: lastGenerated.compWidth, height: lastGenerated.compHeight };
    const measured = [];
    for (const t of lastGenerated.textLayers) {
      const info = await engine.call("get_layer", { layer_id: t.id });
      measured.push({ ...t, bounds: info.bounds });
    }
    const stackable = measured.filter((t) => t.role === "brand_signature" || t.role === "cta");
    const band = { y0: Math.round(comp.height * 0.46), y1: Math.round(comp.height * 0.63) };
    const stacked = layoutStack(
      stackable.map((t) => ({ role: t.role, heightPx: t.bounds.content.height })),
      band,
      { gap: Math.round(comp.height * 0.012) }
    );
    for (const t of stackable) {
      await engine.call("set_property", { layer_id: t.id, path: "position", value: [comp.width / 2, stacked[t.role], 0] });
    }
    const safeOk = measured.every((t) => withinSafeZone(t.bounds.comp, lastGenerated.safeZone));
    return { ok: true, message: `Diseño automático aplicado (${stackable.length} textos reordenados). Todos dentro de la zona segura: ${safeOk ? "sí" : "no"}.` };
  } catch (e) {
    return { ok: false, message: e.message };
  } finally {
    await engine.disconnect();
  }
});

ipcMain.handle("text:styles", () => STYLE_IDS.map((id) => ({ id, label: TEXT_STYLES[id].label })));

// ---- IPC: Publicar en YouTube (Y1, SPEC/YOUTUBE.md) ----

ipcMain.handle("youtube:status", () => youtube.status());
ipcMain.handle("youtube:categories", () => youtube.CATEGORIES);

ipcMain.handle("youtube:chooseClientFile", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Elige el archivo de cliente OAuth de Google (JSON, tipo «Aplicación de escritorio»)",
    properties: ["openFile"],
    filters: [{ name: "JSON", extensions: ["json"] }],
  });
  if (result.canceled || result.filePaths.length === 0) return { ok: false };
  try {
    youtube.saveClientSecret(result.filePaths[0]);
    return { ok: true };
  } catch (e) {
    return { ok: false, message: e.message };
  }
});

ipcMain.handle("youtube:connect", async (event) => {
  const send = (msg) => event.sender.send("youtube:connect:progress", msg);
  try {
    const channel = await youtube.connect(send);
    return { ok: true, channel };
  } catch (e) {
    return { ok: false, message: e.message };
  }
});

ipcMain.handle("youtube:disconnect", () => youtube.disconnect());

ipcMain.handle("youtube:chooseThumbnail", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Elige una miniatura (JPG o PNG, máx. 2 MB)",
    properties: ["openFile"],
    filters: [{ name: "Imagen", extensions: ["jpg", "jpeg", "png"] }],
  });
  if (result.canceled || result.filePaths.length === 0) return null;
  return result.filePaths[0];
});

ipcMain.handle("youtube:upload", async (event, payload) => {
  const send = (msg) => event.sender.send("youtube:upload:progress", msg);
  try {
    const result = await youtube.uploadVideo(payload, send);
    return result;
  } catch (e) {
    return { ok: false, message: e.message };
  }
});

ipcMain.handle("youtube:uploadsToday", () => youtube.uploadsToday());

// ---- IPC: Finder / archivos ----

ipcMain.handle("shell:revealInFinder", (_event, targetPath) => {
  shell.showItemInFolder(targetPath);
});

ipcMain.handle("shell:fileUrl", (_event, targetPath) => {
  return require("node:url").pathToFileURL(targetPath).href;
});
