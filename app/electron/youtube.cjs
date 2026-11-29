// Publicar en YouTube (Y1, SPEC/YOUTUBE.md). Adaptado de la lógica real de
// ~/Downloads/island-crew-web/tools/studio-worker/youtube.mjs (mismo stack: Node puro, fetch
// nativo, subida resumable, verificación de canal) + el PKCE real de
// ~/Downloads/islandcrewsuite-repo/scripts/youtube-subir.py — pero SIN la inyección automática de
// crédito/marca de Island Crew de esa versión (prohibida aquí: la descripción es la que escriba el
// usuario) y con los tokens cifrados con `safeStorage` de Electron (clave en el Keychain/Credential
// Manager del sistema) en vez de ficheros planos en el home.
"use strict";

const fs = require("node:fs");
const path = require("node:path");
const http = require("node:http");
const https = require("node:https");
const crypto = require("node:crypto");
const { app, safeStorage, shell } = require("electron");

const SCOPE = "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly";

function youtubeDir() {
  const dir = path.join(app.getPath("userData"), "youtube");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

const clientFile = () => path.join(youtubeDir(), "client.enc");
const tokenFile = () => path.join(youtubeDir(), "token.enc");
const channelFile = () => path.join(youtubeDir(), "channel.json"); // no es secreto: solo id/nombre/avatar
const uploadsFile = () => path.join(youtubeDir(), "uploads.json"); // registro de duplicados (sha256 -> video)

/** Guarda un objeto cifrado con la clave que `safeStorage` protege en el Keychain (macOS) /
 * Credential Manager (Windows). Nunca se escribe el secreto en claro en disco. */
function writeEncrypted(file, obj) {
  if (!safeStorage.isEncryptionAvailable()) {
    throw new Error("El cifrado del sistema (Keychain/Credential Manager) no está disponible en este equipo.");
  }
  const buf = safeStorage.encryptString(JSON.stringify(obj));
  fs.writeFileSync(file, buf, { mode: 0o600 });
}

function readEncrypted(file) {
  if (!fs.existsSync(file)) return null;
  try {
    const buf = fs.readFileSync(file);
    return JSON.parse(safeStorage.decryptString(buf));
  } catch {
    return null;
  }
}

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}
function writeJson(file, obj) {
  fs.writeFileSync(file, JSON.stringify(obj, null, 2));
}

function hasClient() {
  return fs.existsSync(clientFile());
}
function hasToken() {
  return fs.existsSync(tokenFile());
}

/** Guarda las credenciales del cliente OAuth (el JSON "Desktop app" descargado de Google Cloud Console). */
function saveClientSecret(jsonPath) {
  const raw = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  const c = raw.installed || raw.web;
  if (!c?.client_id || !c?.client_secret) {
    throw new Error('El archivo no tiene el formato esperado (falta "client_id"/"client_secret"). Descárgalo de Google Cloud Console como credencial OAuth de tipo "Aplicación de escritorio".');
  }
  writeEncrypted(clientFile(), { client_id: c.client_id, client_secret: c.client_secret, token_uri: c.token_uri || "https://oauth2.googleapis.com/token" });
  return true;
}

function base64url(buf) {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function apiFetch(url, init = {}) {
  const r = await fetch(url, init);
  return r;
}

async function exchangeToken(client, body) {
  const r = await apiFetch(client.token_uri, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`Google rechazó el token (${r.status}): ${j.error_description || j.error || "sin detalle"}`);
  return j;
}

/**
 * OAuth de escritorio con PKCE (regla T.1 del SPEC): navegador del sistema + redirección loopback
 * local. No requiere servidor propio ni cliente confidencial expuesto en la app.
 */
async function connect(onProgress) {
  const log = onProgress ?? (() => {});
  const client = readEncrypted(clientFile());
  if (!client) {
    throw new Error('Falta configurar el cliente OAuth de YouTube (el archivo "Desktop app" de Google Cloud Console). Usa "Configurar cliente OAuth…" primero.');
  }
  const verifier = base64url(crypto.randomBytes(48));
  const challenge = base64url(crypto.createHash("sha256").update(verifier).digest());
  const state = base64url(crypto.randomBytes(16));

  const { redirectUri, waitForCode, close } = await startLoopbackServer();
  const authUrl =
    "https://accounts.google.com/o/oauth2/v2/auth?" +
    new URLSearchParams({
      client_id: client.client_id,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: SCOPE,
      code_challenge: challenge,
      code_challenge_method: "S256",
      state,
      access_type: "offline",
      prompt: "consent",
    });

  log("Abriendo el navegador para autorizar YouTube…");
  await shell.openExternal(authUrl);

  const { code, state: gotState } = await waitForCode(180000);
  close();
  if (gotState !== state) throw new Error("La respuesta de Google no coincide (state inválido). Vuelve a intentarlo.");

  log("Intercambiando el código por un token...");
  const tok = await exchangeToken(client, {
    client_id: client.client_id,
    client_secret: client.client_secret,
    code,
    code_verifier: verifier,
    redirect_uri: redirectUri,
    grant_type: "authorization_code",
  });
  if (!tok.refresh_token) {
    throw new Error("Google no devolvió un refresh_token (si ya habías autorizado antes, revoca el acceso en myaccount.google.com/permissions y vuelve a intentarlo).");
  }
  writeEncrypted(tokenFile(), { refresh_token: tok.refresh_token });

  log("Leyendo el canal conectado...");
  const accessToken = tok.access_token;
  const ch = await fetchChannel(accessToken);
  writeJson(channelFile(), ch);
  return ch;
}

function startLoopbackServer() {
  return new Promise((resolve) => {
    const srv = http.createServer();
    srv.listen(0, "127.0.0.1", () => {
      const port = srv.address().port;
      const redirectUri = `http://127.0.0.1:${port}`;
      let resolveCode;
      const codePromise = new Promise((res) => {
        resolveCode = res;
      });
      srv.on("request", (req, res) => {
        const u = new URL(req.url, redirectUri);
        const code = u.searchParams.get("code");
        const err = u.searchParams.get("error");
        const state = u.searchParams.get("state");
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(err ? `<h2>Autorización cancelada (${err}). Puedes cerrar esta pestaña.</h2>` : "<h2>Listo. Ya puedes cerrar esta pestaña y volver a Island Creative Studio.</h2>");
        if (code || err) resolveCode({ code, error: err, state });
      });
      resolve({
        redirectUri,
        waitForCode: (timeoutMs) =>
          Promise.race([
            codePromise.then((r) => {
              if (r.error) throw new Error(`Google denegó la autorización: ${r.error}`);
              return r;
            }),
            new Promise((_, rej) => setTimeout(() => rej(new Error("Tiempo agotado esperando la autorización en el navegador.")), timeoutMs)),
          ]),
        close: () => srv.close(),
      });
    });
  });
}

async function accessTokenFromRefresh() {
  const client = readEncrypted(clientFile());
  const tok = readEncrypted(tokenFile());
  if (!client || !tok) throw new Error("YouTube no está conectado todavía.");
  const j = await exchangeToken(client, {
    client_id: client.client_id,
    client_secret: client.client_secret,
    refresh_token: tok.refresh_token,
    grant_type: "refresh_token",
  });
  return j.access_token;
}

async function fetchChannel(accessToken) {
  const r = await apiFetch("https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`No se pudo leer el canal (${r.status}): ${j.error?.message || ""}`);
  const c = j.items?.[0];
  if (!c) throw new Error("Esta cuenta de Google no tiene ningún canal de YouTube.");
  return { id: c.id, title: c.snippet?.title || "", thumbnailUrl: c.snippet?.thumbnails?.default?.url || null };
}

function status() {
  if (!hasToken()) return { connected: false, hasClient: hasClient() };
  const ch = readJson(channelFile(), null);
  return { connected: true, hasClient: true, channel: ch };
}

function disconnect() {
  for (const f of [tokenFile(), channelFile()]) {
    try {
      fs.rmSync(f, { force: true });
    } catch {
      /* no estaba */
    }
  }
  return { ok: true };
}

function sha256File(filePath) {
  const data = fs.readFileSync(filePath);
  return crypto.createHash("sha256").update(data).digest("hex");
}

/** Sube el archivo al Location de una sesión resumable con PUT en streaming, reportando progreso
 * real (bytes enviados / tamaño total) — usa http(s) en vez de fetch para poder medir el envío. */
function putFile(locationUrl, filePath, mimeType, onProgress) {
  return new Promise((resolve, reject) => {
    const size = fs.statSync(filePath).size;
    const u = new URL(locationUrl);
    const req = https.request(
      {
        hostname: u.hostname,
        path: u.pathname + u.search,
        method: "PUT",
        headers: { "Content-Type": mimeType, "Content-Length": size },
      },
      (res) => {
        let body = "";
        res.on("data", (c) => (body += c));
        res.on("end", () => {
          let json = {};
          try {
            json = JSON.parse(body);
          } catch {
            /* respuesta no JSON (error de red/proxy) */
          }
          if (res.statusCode >= 200 && res.statusCode < 300) resolve(json);
          else reject(new Error(`YouTube rechazó la subida (${res.statusCode}): ${body.slice(0, 300)}`));
        });
      }
    );
    req.on("error", reject);
    let sent = 0;
    const stream = fs.createReadStream(filePath);
    stream.on("data", (chunk) => {
      sent += chunk.length;
      if (onProgress) onProgress(sent, size);
    });
    stream.on("error", reject);
    stream.pipe(req);
  });
}

const CATEGORIES = [
  { id: "27", label: "Educación" },
  { id: "24", label: "Entretenimiento" },
  { id: "1", label: "Cine y animación" },
  { id: "20", label: "Gaming" },
  { id: "26", label: "Estilo de vida (Howto & Style)" },
  { id: "10", label: "Música" },
  { id: "25", label: "Noticias y política" },
  { id: "29", label: "ONG y activismo" },
  { id: "22", label: "Personas y blogs" },
  { id: "15", label: "Mascotas y animales" },
  { id: "28", label: "Ciencia y tecnología" },
  { id: "17", label: "Deportes" },
  { id: "23", label: "Comedia" },
  { id: "2", label: "Vehículos" },
  { id: "19", label: "Viajes y eventos" },
].sort((a, b) => a.label.localeCompare(b.label, "es"));

/**
 * Sube un vídeo. `madeForKids` es obligatorio (true/false), nunca se asume. `privacy`:
 * private | unlisted | public. Comprueba duplicados por sha256 antes de subir: si ya se subió,
 * devuelve el enlace existente salvo que `force` sea true.
 */
async function uploadVideo({ filePath, title, description, tags, language, categoryId, privacy, madeForKids, thumbnailPath, force }, onProgress) {
  const log = onProgress ?? (() => {});
  if (typeof madeForKids !== "boolean") throw new Error('Falta declarar "Contenido para niños" (sí/no) antes de subir.');
  if (!["private", "unlisted", "public"].includes(privacy)) throw new Error("Privacidad no válida.");

  const hash = sha256File(filePath);
  const registry = readJson(uploadsFile(), {});
  if (registry[hash] && !force) {
    return { ok: true, duplicate: true, ...registry[hash] };
  }

  log("Pidiendo un token de acceso...");
  const accessToken = await accessTokenFromRefresh();

  const snippet = { title: String(title || "").slice(0, 100), description: String(description || "").slice(0, 4900) };
  if (tags && tags.length) snippet.tags = tags.slice(0, 500);
  if (language) snippet.defaultLanguage = language;
  if (categoryId) snippet.categoryId = categoryId;
  const body = { snippet, status: { privacyStatus: privacy, selfDeclaredMadeForKids: madeForKids } };

  log("Iniciando la subida resumable...");
  const size = fs.statSync(filePath).size;
  const ini = await apiFetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Length": String(size),
      "X-Upload-Content-Type": "video/mp4",
    },
    body: JSON.stringify(body),
  });
  if (!ini.ok) {
    const t = await ini.text();
    throw new Error(`YouTube rechazó el inicio de la subida (${ini.status}): ${/quota/i.test(t) ? "cuota diaria agotada" : t.slice(0, 200)}`);
  }
  const location = ini.headers.get("location");
  if (!location) throw new Error("YouTube no devolvió una URL de subida.");

  log("Enviando el vídeo...");
  const result = await putFile(location, filePath, "video/mp4", (sent, total) => {
    log(`Subiendo... ${Math.round((sent / total) * 100)}%`);
  });
  if (!result.id) throw new Error("YouTube no confirmó la subida.");

  const url = `https://youtu.be/${result.id}`;
  const studioUrl = `https://studio.youtube.com/video/${result.id}/edit`;

  let thumbnailSet = false;
  let thumbnailError = null;
  if (thumbnailPath) {
    log("Poniendo la miniatura...");
    try {
      await setThumbnail(result.id, thumbnailPath, accessToken);
      thumbnailSet = true;
    } catch (e) {
      thumbnailError = e.message;
    }
  }

  const entry = { videoId: result.id, url, studioUrl, title, uploadedAt: new Date().toISOString(), privacy: result.status?.privacyStatus || privacy };
  registry[hash] = entry;
  writeJson(uploadsFile(), registry);

  return { ok: true, duplicate: false, ...entry, thumbnailSet, thumbnailError };
}

async function setThumbnail(videoId, jpgOrPngPath, accessToken) {
  const data = fs.readFileSync(jpgOrPngPath);
  if (data.length > 2_000_000) throw new Error("La miniatura pesa más de 2 MB (límite de YouTube).");
  const ext = path.extname(jpgOrPngPath).toLowerCase();
  const mime = ext === ".png" ? "image/png" : "image/jpeg";
  const r = await apiFetch(`https://www.googleapis.com/upload/youtube/v3/thumbnails/set?videoId=${videoId}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": mime },
    body: data,
  });
  if (!r.ok) {
    const t = await r.text();
    if (r.status === 403) throw new Error("YouTube pide verificar el canal por teléfono para usar miniaturas personalizadas (youtube.com/verify).");
    throw new Error(`YouTube rechazó la miniatura (${r.status}): ${t.slice(0, 160)}`);
  }
}

/** Cuenta de subidas hechas HOY desde esta app (estimación local, no el contador real de cuota de
 * Google, que es del proyecto y puede compartirse con otras herramientas). */
function uploadsToday() {
  const registry = readJson(uploadsFile(), {});
  const today = new Date().toISOString().slice(0, 10);
  return Object.values(registry).filter((v) => String(v.uploadedAt || "").startsWith(today)).length;
}

module.exports = {
  CATEGORIES,
  hasClient,
  saveClientSecret,
  connect,
  status,
  disconnect,
  uploadVideo,
  uploadsToday,
};
