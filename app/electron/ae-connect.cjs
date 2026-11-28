// Detección e instalación del puente con After Effects (macOS y Windows).
// No modifica el proyecto ae-motion original: copia su panel vendorizado (vendor/ae-motion-mcp)
// a la carpeta de extensiones CEP del usuario, igual que hace scripts/install.sh de ae-motion.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const net = require("node:net");
const { execFileSync, spawn } = require("node:child_process");

const VENDOR_PANEL_DIR = path.join(__dirname, "..", "vendor", "ae-motion-mcp", "panel");
const CSXS_VERSIONS = [9, 10, 11, 12];

/** Carpetas "Adobe After Effects <año>" encontradas en /Applications (macOS) o Program Files (Windows). */
function detectInstallations() {
  const results = [];
  if (process.platform === "darwin") {
    const base = "/Applications";
    let entries = [];
    try {
      entries = fs.readdirSync(base);
    } catch {
      return results;
    }
    for (const entry of entries) {
      if (!/^Adobe After Effects \d{4}$/.test(entry)) continue;
      const appPath = path.join(base, entry, `${entry}.app`);
      const execPath = path.join(appPath, "Contents", "MacOS", "After Effects");
      const plistPath = path.join(appPath, "Contents", "Info.plist");
      if (!fs.existsSync(execPath)) continue;
      let version = null;
      try {
        version = execFileSync("defaults", ["read", plistPath, "CFBundleShortVersionString"], {
          encoding: "utf8",
        }).trim();
      } catch {
        /* sin version legible: seguimos, se reportara null */
      }
      results.push({
        year: entry.replace("Adobe After Effects ", ""),
        appPath,
        execPath,
        version, // ej "25.1"
        platform: "darwin",
      });
    }
  } else if (process.platform === "win32") {
    const bases = [
      process.env["ProgramFiles"] || "C:\\Program Files",
      process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)",
    ];
    for (const base of bases) {
      const adobeDir = path.join(base, "Adobe");
      let entries = [];
      try {
        entries = fs.readdirSync(adobeDir);
      } catch {
        continue;
      }
      for (const entry of entries) {
        if (!/^Adobe After Effects \d{4}$/.test(entry)) continue;
        const execPath = path.join(adobeDir, entry, "Support Files", "AfterFX.exe");
        if (!fs.existsSync(execPath)) continue;
        let version = null;
        try {
          version = execFileSync(
            "powershell",
            ["-NoProfile", "-NonInteractive", "-Command", `(Get-Item '${execPath}').VersionInfo.ProductVersion`],
            { encoding: "utf8" }
          ).trim() || null;
        } catch {
          /* sin version legible: seguimos, se reportara null (el resto del codigo ya lo tolera) */
        }
        results.push({
          year: entry.replace("Adobe After Effects ", ""),
          appPath: path.join(adobeDir, entry),
          execPath,
          version,
          platform: "win32",
        });
      }
    }
  }
  return results;
}

function cepExtensionsDir() {
  if (process.platform === "darwin") {
    return path.join(os.homedir(), "Library", "Application Support", "Adobe", "CEP", "extensions");
  }
  if (process.platform === "win32") {
    return path.join(process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming"), "Adobe", "CEP", "extensions");
  }
  throw new Error(`Plataforma no soportada: ${process.platform}`);
}

/** Copia el panel vendorizado a la carpeta de extensiones CEP del usuario. Devuelve la ruta destino. */
function installOrUpdatePanel() {
  const dest = path.join(cepExtensionsDir(), "com.aemotion.mcp");
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(VENDOR_PANEL_DIR, dest, { recursive: true });
  return dest;
}

/** Activa PlayerDebugMode (paneles sin firmar) para las versiones de CSXS soportadas. macOS: `defaults write`. */
function enablePlayerDebugMode() {
  if (process.platform === "darwin") {
    for (const v of CSXS_VERSIONS) {
      execFileSync("defaults", ["write", `com.adobe.CSXS.${v}`, "PlayerDebugMode", "1"]);
    }
    return { method: "defaults", versions: CSXS_VERSIONS };
  }
  if (process.platform === "win32") {
    // Clave de registro HKCU\Software\Adobe\CSXS.<v> PlayerDebugMode (REG_SZ "1"). Pendiente de probar en Windows real.
    for (const v of CSXS_VERSIONS) {
      execFileSync("reg", [
        "add",
        `HKCU\\Software\\Adobe\\CSXS.${v}`,
        "/v",
        "PlayerDebugMode",
        "/t",
        "REG_SZ",
        "/d",
        "1",
        "/f",
      ]);
    }
    return { method: "reg", versions: CSXS_VERSIONS };
  }
  throw new Error(`Plataforma no soportada: ${process.platform}`);
}

function aePreferencesBaseDir() {
  if (process.platform === "darwin") {
    return path.join(os.homedir(), "Library", "Preferences", "Adobe", "After Effects");
  }
  if (process.platform === "win32") {
    return path.join(process.env.APPDATA || path.join(os.homedir(), "AppData", "Roaming"), "Adobe", "After Effects");
  }
  return null;
}

/**
 * Busca, en la(s) carpeta(s) de preferencias de AE, el fichero que contiene la clave dada, sin
 * asumir ni el nombre de fichero en ingles (ae-motion asume "Adobe After Effects X Prefs.txt", que
 * no existe en instalaciones en español: aqui el fichero real se llama "Preferencias Adobe After
 * Effects X.Y.txt") ni que la carpeta de version coincide exactamente con `aeVersion` detectado
 * (ej. "25.1" vs "25.1x68"): si la carpeta exacta no existe, se buscan TODAS las carpetas de
 * version presentes. Solo LEE, nunca escribe.
 */
function findPrefValue(aeVersion, keyRegex) {
  const base = aePreferencesBaseDir();
  if (!base) return { state: "unknown", reason: "plataforma_no_soportada" };

  let versionDirs = [];
  const exactDir = aeVersion ? path.join(base, aeVersion) : null;
  if (exactDir && fs.existsSync(exactDir)) {
    versionDirs = [exactDir];
  } else {
    try {
      versionDirs = fs.readdirSync(base).map((d) => path.join(base, d));
    } catch {
      return { state: "unknown", reason: "no_se_ha_abierto_after_effects_en_este_equipo" };
    }
  }

  for (const versionDir of versionDirs) {
    let files = [];
    try {
      files = fs.readdirSync(versionDir).filter((f) => f.toLowerCase().endsWith(".txt"));
    } catch {
      continue;
    }
    for (const f of files) {
      const full = path.join(versionDir, f);
      let text;
      try {
        text = fs.readFileSync(full, "utf8");
      } catch {
        continue;
      }
      const m = keyRegex.exec(text);
      if (m) return { value: m[1], file: full };
    }
  }
  return { state: "unknown", reason: "clave_no_encontrada_en_las_preferencias" };
}

/**
 * Lectura meramente informativa (ver nota de cabecera de este fichero y connect-flow.cjs): AE solo
 * vuelca las preferencias a disco al cerrarse, así que este valor puede estar desactualizado
 * respecto al estado real mientras AE sigue abierto. Nunca se usa como condición de corte.
 */
function scriptingNetworkAccessState(aeVersion) {
  const r = findPrefValue(aeVersion, /"Pref_SCRIPTING_FILE_NETWORK_SECURITY"\s*=\s*"(\d+)"/);
  if (r.value === undefined) return r;
  return { state: r.value !== "0" ? "on" : "off", file: r.file };
}

/**
 * Nombre real (en el idioma de la interfaz del usuario) de la plantilla de módulo de salida que
 * After Effects usa por defecto para "mejor calidad". ae-motion asume el nombre en inglés
 * ("High Quality") al construir `render_start` sin `om_template`, pero en instalaciones no
 * inglesas la plantilla tiene otro nombre (ej. español: "Calidad alta") y aerender falla con
 * "No output module template was found with the given name". Se lee directamente del fichero de
 * preferencias de salida de AE (clave "Output Module Spec Strings Name 1"), que siempre contiene
 * el nombre real tal y como está configurado en esta máquina. Solo LEE, nunca escribe.
 */
function defaultOutputModuleTemplateName() {
  const r = findPrefValue(null, /"Output Module Spec Strings Name 1"\s*=\s*"([^"]+)"/);
  return r.value ?? null;
}

/** Idioma de la interfaz de After Effects detectado a partir del nombre localizado del fichero de preferencias. */
function detectAeUiLanguage(aeVersion) {
  const r = scriptingNetworkAccessState(aeVersion);
  if (!r.file) return "en"; // por defecto, instrucciones en ingles si no se puede determinar
  const base = path.basename(r.file);
  if (/^Preferencias /i.test(base)) return "es";
  if (/^Adobe After Effects /i.test(base)) return "en";
  return "en";
}

function bridgeFile() {
  return path.join(os.homedir(), ".ae-motion-mcp", "bridge.json");
}

/** Lee ~/.ae-motion-mcp/bridge.json. No garantiza que el proceso siga vivo (ver aviso de ae-motion). */
function readBridgeFile() {
  try {
    const raw = fs.readFileSync(bridgeFile(), "utf8");
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** ¿Hay un proceso de After Effects en marcha? (macOS: pgrep; Windows: tasklist). */
function isAfterEffectsRunning() {
  try {
    if (process.platform === "darwin") {
      execFileSync("pgrep", ["-f", "Adobe After Effects"]);
      return true;
    }
    if (process.platform === "win32") {
      const out = execFileSync("tasklist", { encoding: "utf8" });
      return /AfterFX\.exe/i.test(out);
    }
  } catch {
    return false;
  }
  return false;
}

/** Abre la instalación de After Effects detectada (macOS: `open`, Windows: proceso suelto). */
function launchAfterEffects(installation) {
  if (process.platform === "darwin") {
    spawn("open", [installation.appPath], { detached: true, stdio: "ignore" }).unref();
    return;
  }
  if (process.platform === "win32") {
    spawn(installation.execPath, [], { detached: true, stdio: "ignore" }).unref();
    return;
  }
  throw new Error(`Plataforma no soportada: ${process.platform}`);
}

/** Intenta abrir un socket TCP a 127.0.0.1:port; resuelve true/false sin lanzar. */
function tcpPortOpen(port, timeoutMs = 800) {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port, timeout: timeoutMs });
    const done = (ok) => {
      socket.destroy();
      resolve(ok);
    };
    socket.once("connect", () => done(true));
    socket.once("timeout", () => done(false));
    socket.once("error", () => done(false));
  });
}

/**
 * Espera a que el bridge de ae-motion esté arriba (archivo bridge.json + puerto TCP escuchando),
 * con sondeos periódicos. Se usa tras lanzar After Effects automáticamente desde "Conectar un clic".
 */
async function waitForBridge({ timeoutMs = 90000, intervalMs = 2000, onProgress } = {}) {
  const log = onProgress ?? (() => {});
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const info = readBridgeFile();
    if (info && info.port && (await tcpPortOpen(info.port))) {
      return { ok: true, info };
    }
    log(`Esperando a que After Effects termine de arrancar y cargue el panel... (${Math.round((Date.now() - start) / 1000)}s)`);
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  return { ok: false, reason: "timeout_esperando_bridge" };
}

module.exports = {
  detectInstallations,
  cepExtensionsDir,
  installOrUpdatePanel,
  enablePlayerDebugMode,
  scriptingNetworkAccessState,
  defaultOutputModuleTemplateName,
  detectAeUiLanguage,
  readBridgeFile,
  isAfterEffectsRunning,
  launchAfterEffects,
  waitForBridge,
};
