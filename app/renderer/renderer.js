"use strict";

const state = {
  connected: false,
  projectRoot: null,
  projectName: null,
  baseDir: null,
  media: [], // {sourcePath, projectPath, category, kind, size, fileUrl, duration}
  logo: null, // {sourcePath, projectPath, fileUrl}
  music: null, // {sourcePath, projectPath, fileUrl, duration}
};

const $ = (id) => document.getElementById(id);

function appendLog(pre, msg) {
  pre.textContent += (pre.textContent ? "\n" : "") + msg;
  pre.scrollTop = pre.scrollHeight;
}

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function formatDuration(sec) {
  if (!sec || !Number.isFinite(sec)) return null;
  const m = Math.floor(sec / 60);
  const s = Math.round(sec % 60);
  return m > 0 ? `${m}:${String(s).padStart(2, "0")}` : `${s}s`;
}

function showError(elId, message) {
  const el = $(elId);
  el.textContent = message;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.textContent = ""; }, 7000);
}

// ---- 1. Conectar After Effects ----

$("btn-connect").addEventListener("click", async () => {
  const btn = $("btn-connect");
  const log = $("connect-log");
  log.textContent = "";
  btn.disabled = true;
  try {
    const result = await window.islandAPI.ae.connect((msg) => appendLog(log, msg));
    if (result.ok) {
      state.connected = true;
      $("ae-badge").textContent = `After Effects: conectado (${result.installation?.year ?? ""})`;
      $("ae-badge").className = "badge badge-on";
      $("section-project").classList.remove("disabled");
      appendLog(log, "Conectado. Ya puedes crear un proyecto.");
    } else {
      appendLog(log, `No se pudo conectar: ${result.message}`);
    }
  } catch (e) {
    appendLog(log, `Error inesperado: ${e.message}`);
  } finally {
    btn.disabled = false;
  }
});

// ---- 2. Crear proyecto ----

function applyBaseDirInfo(info) {
  state.baseDir = info.dir;
  $("input-base-dir").value = info.dir;
  if (info.externalMissing) {
    $("base-dir-warning").textContent =
      `El disco T5 EVO no está conectado (se esperaba en "${info.attemptedPath}"). Usando temporalmente "${info.dir}". Conecta el T5 o elige otra carpeta.`;
  } else {
    $("base-dir-warning").textContent = "";
  }
}

window.islandAPI.project.defaultBaseDir().then(applyBaseDirInfo);

$("btn-choose-dir").addEventListener("click", async () => {
  const dir = await window.islandAPI.project.chooseBaseDir();
  if (dir) {
    state.baseDir = dir;
    $("input-base-dir").value = dir;
    $("base-dir-warning").textContent = "";
  }
});

async function createProjectNow(name) {
  const result = await window.islandAPI.project.create(state.baseDir, name);
  state.projectRoot = result.root;
  state.projectName = result.projectName;
  $("project-status").textContent = `Proyecto creado en ${result.root}`;
  return result;
}

$("btn-create-project").addEventListener("click", async () => {
  const name = $("input-project-name").value.trim();
  if (!name) return;
  await createProjectNow(name);
});

/** Si todavía no hay proyecto creado, lo crea solo (con el nombre escrito o uno automático) y sigue. */
async function ensureProject() {
  if (state.projectRoot) return;
  const typed = $("input-project-name").value.trim();
  const name = typed || `reel_${new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19)}`;
  if (!typed) $("input-project-name").value = name;
  await createProjectNow(name);
}

// ---- 3. Medios ----

function countsLine() {
  const photos = state.media.filter((m) => m.kind === "photo").length;
  const videos = state.media.filter((m) => m.kind === "video").length;
  if (photos === 0 && videos === 0) return "";
  return `${photos} foto${photos === 1 ? "" : "s"} · ${videos} vídeo${videos === 1 ? "" : "s"}`;
}

function mediaItemMarkup(item) {
  const name = item.name || item.projectPath;
  const sizeTxt = formatSize(item.size);
  const durTxt = formatDuration(item.duration);
  const metaTxt = [name, durTxt, sizeTxt].filter(Boolean).join(" · ");
  const thumb = item.kind === "video"
    ? `<video class="thumb" src="${item.fileUrl}" muted preload="metadata"></video>`
    : item.kind === "audio"
    ? `<span class="thumb audio-thumb">🎵</span>`
    : `<img class="thumb" src="${item.fileUrl}" alt="" />`;
  return `<div class="media-item-top">${thumb}<span class="meta">${metaTxt}</span><button class="remove-btn" title="Quitar">✕</button></div>`;
}

function renderMediaList() {
  const ul = $("list-media");
  ul.innerHTML = "";
  $("media-count").textContent = countsLine();
  for (const item of state.media) {
    const li = document.createElement("li");
    li.innerHTML = mediaItemMarkup(item);
    li.querySelector(".remove-btn").addEventListener("click", async () => {
      await window.islandAPI.project.removeMedia(item.projectPath);
      state.media = state.media.filter((m) => m !== item);
      renderMediaList();
    });
    ul.appendChild(li);
  }
}

function renderSinglePreview(slot) {
  const container = $(slot === "logo" ? "logo-preview" : "music-preview");
  const item = state[slot];
  container.innerHTML = "";
  if (!item) return;
  const div = document.createElement("div");
  div.className = "item";
  div.innerHTML = mediaItemMarkup({ ...item, kind: slot === "logo" ? "photo" : "audio" });
  div.querySelector(".remove-btn").addEventListener("click", async () => {
    await window.islandAPI.project.removeMedia(item.projectPath);
    state[slot] = null;
    renderSinglePreview(slot);
  });
  container.appendChild(div);
}

function probeDuration(fileUrl, isVideo) {
  return new Promise((resolve) => {
    const el = document.createElement(isVideo ? "video" : "audio");
    el.preload = "metadata";
    el.muted = true;
    el.src = fileUrl;
    el.addEventListener("loadedmetadata", () => resolve(el.duration), { once: true });
    el.addEventListener("error", () => resolve(null), { once: true });
    setTimeout(() => resolve(null), 5000);
  });
}

/** Añade un item "en progreso" a un contenedor (lista o caja única) mientras se copia, con barra de progreso real. */
function addPendingRow(containerElId, label) {
  const container = $(containerElId);
  const row = document.createElement("div");
  row.innerHTML = `<div class="media-item-top"><span class="meta">Copiando ${label}…</span></div><div class="progress-bar"><div style="width:0%"></div></div>`;
  container.appendChild(row);
  return {
    setPercent: (p) => { row.querySelector(".progress-bar > div").style.width = `${p}%`; },
    remove: () => row.remove(),
  };
}

async function addOnePath(sourcePath, slot) {
  await ensureProject();
  const errElId = slot === "media" ? "media-error" : `${slot}-error`;
  const label = await window.islandAPI.shellUtil.basename(sourcePath);
  const containerElId = slot === "media" ? "list-media" : `${slot}-preview`;
  const pending = addPendingRow(containerElId, label);
  try {
    const result = await window.islandAPI.project.addMedia(state.projectRoot, sourcePath, slot, (pct) => {
      pending.setPercent(pct);
    });
    if (!result.ok) {
      showError(errElId, result.message);
      return;
    }
    result.fileUrl = await window.islandAPI.shellUtil.fileUrl(result.projectPath);
    result.name = await window.islandAPI.shellUtil.basename(result.projectPath);
    if (slot === "media") {
      state.media.push(result);
      renderMediaList();
      if (result.kind === "video" || result.kind === "photo") {
        probeDuration(result.fileUrl, result.kind === "video").then((d) => {
          if (d) { result.duration = d; renderMediaList(); }
        });
      }
    } else {
      const prev = state[slot];
      if (prev) await window.islandAPI.project.removeMedia(prev.projectPath);
      state[slot] = result;
      if (slot === "music") {
        probeDuration(result.fileUrl, false).then((d) => {
          if (d) { result.duration = d; renderSinglePreview(slot); }
        });
      }
      renderSinglePreview(slot);
    }
  } catch (e) {
    showError(errElId, `Error inesperado: ${e.message}`);
  } finally {
    pending.remove();
  }
}

async function addPaths(paths, slot) {
  for (const p of paths) {
    await addOnePath(p, slot);
  }
}

function wireDropzone(elId, slot) {
  const el = $(elId);
  el.addEventListener("dragover", (e) => {
    e.preventDefault();
    el.classList.add("dragover");
  });
  el.addEventListener("dragleave", () => el.classList.remove("dragover"));
  el.addEventListener("drop", (e) => {
    e.preventDefault();
    el.classList.remove("dragover");
    const paths = Array.from(e.dataTransfer.files).map((f) => window.islandAPI.getPathForFile(f));
    addPaths(paths, slot);
  });
}

wireDropzone("drop-media", "media");
wireDropzone("drop-logo", "logo");
wireDropzone("drop-music", "music");

$("btn-pick-media").addEventListener("click", async () => {
  const paths = await window.islandAPI.media.pickFiles("media");
  await addPaths(paths, "media");
});
$("btn-pick-media-folder").addEventListener("click", async () => {
  const paths = await window.islandAPI.media.pickFolder();
  if (paths.length === 0) {
    showError("media-error", "No se encontraron fotos o vídeos compatibles en esa carpeta.");
    return;
  }
  await addPaths(paths, "media");
});
$("btn-pick-logo").addEventListener("click", async () => {
  const paths = await window.islandAPI.media.pickFiles("logo");
  await addPaths(paths, "logo");
});
$("btn-pick-music").addEventListener("click", async () => {
  const paths = await window.islandAPI.media.pickFiles("music");
  await addPaths(paths, "music");
});

// ---- 4b. TEXT STUDIO (T1): estilo + 3 botones globales ----

window.islandAPI.textStudio.styles().then((styles) => {
  const sel = $("input-text-style");
  for (const s of styles) {
    const opt = document.createElement("option");
    opt.value = s.id;
    opt.textContent = s.label;
    sel.appendChild(opt);
  }
});

function showTextStudioMsg(result) {
  $("text-studio-msg").textContent = result.message || "";
}

$("btn-text-center").addEventListener("click", async () => showTextStudioMsg(await window.islandAPI.textStudio.center()));
$("btn-text-lock").addEventListener("click", async () => showTextStudioMsg(await window.islandAPI.textStudio.lock()));
$("btn-text-autolayout").addEventListener("click", async () => showTextStudioMsg(await window.islandAPI.textStudio.autoLayout()));

function renderTextQA(textQA) {
  const container = $("text-qa");
  container.innerHTML = "";
  if (!textQA || textQA.length === 0) return;
  for (const q of textQA) {
    const div = document.createElement("div");
    div.className = "text-qa-item";
    const frameFigs = Object.entries(q.frames)
      .map(([label, f]) => {
        const src = f.base64 ? `data:image/png;base64,${f.base64}` : "";
        const read = f.readability?.ok === true ? "legible" : f.readability?.ok === false ? "poco legible" : "sin medir";
        return `<figure><img src="${src}" alt="Fotograma de previsualización: ${label}" /><figcaption>Fotograma de previsualización — ${label} (${read})</figcaption></figure>`;
      })
      .join("");
    div.innerHTML = `
      <div class="qa-head">
        <span>${q.role} · ${q.font}${q.fallbackUsed ? " (fuente alternativa)" : ""}</span>
        <span class="qa-verdict ${q.verdict === "VERIFICADO" ? "ok" : "warn"}">${q.verdict}</span>
      </div>
      <div class="hint">Zona segura: ${q.safeZoneOk ? "sí" : "no"} · Continuidad: ${q.continuity.ok ? "sí" : "no"} · HOLD: ${q.achievedHold.toFixed(1)}s de ${q.requiredHold.toFixed(1)}s necesarios${q.clamped ? " (recortado por falta de espacio)" : ""}</div>
      <div class="qa-frames">${frameFigs}</div>
    `;
    container.appendChild(div);
  }
}

// ---- 4. IA (sin proveedor configurado en este hito) ----

const AI_UNAVAILABLE_MSG = "No hay ningún proveedor de IA configurado todavía (AI Lab llega en el siguiente hito). Puedes escribir estos campos a mano.";

$("btn-ai-fill-all").addEventListener("click", () => {
  $("ai-fill-all-hint").textContent = AI_UNAVAILABLE_MSG;
});

document.querySelectorAll(".btn-ai-field").forEach((btn) => {
  btn.addEventListener("click", () => {
    $("ai-field-hint").textContent = AI_UNAVAILABLE_MSG;
  });
});

// ---- 5. Generar reel + vista previa ----

$("btn-generate").addEventListener("click", async () => {
  const btn = $("btn-generate");
  const log = $("generate-log");
  log.textContent = "";
  if (state.media.length === 0) {
    appendLog(log, "Añade al menos una foto o un vídeo antes de generar.");
    return;
  }
  btn.disabled = true;
  try {
    await ensureProject();
    const payload = {
      projectRoot: state.projectRoot,
      projectName: state.projectName,
      media: state.media.map((m) => ({ path: m.projectPath, kind: m.kind })),
      logoPath: state.logo?.projectPath ?? null,
      musicPath: state.music?.projectPath ?? null,
      durationSec: Number($("input-duration").value || 15),
      businessName: $("input-business").value.trim() || "Mi negocio",
      ctaText: $("input-cta").value.trim() || "Ven a probarlo",
      hookText: $("input-hook").value.trim() || "Hecho al momento",
      textStyleId: $("input-text-style").value || undefined,
    };
    const result = await window.islandAPI.project.generate(payload, (msg) => appendLog(log, msg));
    renderTextQA(result.textQA);
    if (!result.ok) {
      appendLog(log, `FALLO: ${result.message}`);
      return;
    }
    appendLog(log, `Listo: ${result.outputPath}`);
    $("section-preview").classList.remove("disabled");
    const url = await window.islandAPI.shellUtil.fileUrl(result.outputPath);
    const video = $("preview-video");
    video.src = url;
    const info = result.ffprobe?.ok === true
      ? `Verificado con ffprobe: ${result.ffprobe.duration.toFixed(1)}s, ${result.ffprobe.width}x${result.ffprobe.height}, audio=${result.ffprobe.hasAudio ? "sí" : "no"}`
      : "Generado, sin verificación ffprobe (instala ffmpeg para activarla).";
    $("preview-info").textContent = info;
    $("btn-reveal").onclick = () => window.islandAPI.shellUtil.revealInFinder(result.outputPath);
    state.lastOutputPath = result.outputPath;
    $("section-publish").classList.remove("disabled");
    $("yt-title").value = $("input-business").value.trim() || "";
    $("yt-description").value = $("input-cta").value.trim() || "";
  } catch (e) {
    appendLog(log, `Error inesperado: ${e.message}`);
  } finally {
    btn.disabled = false;
  }
});

// ---- 6. Publicar en YouTube (Y1) ----

state.ytThumbnail = null;
state.ytKidsChoice = null;

async function refreshYoutubeStatus() {
  const s = await window.islandAPI.youtube.status();
  const badge = $("yt-badge");
  if (s.connected) {
    badge.textContent = `YouTube: conectado (${s.channel?.title ?? ""})`;
    badge.className = "badge badge-on";
    $("btn-yt-disconnect").style.display = "";
  } else {
    badge.textContent = "YouTube: desconectado";
    badge.className = "badge badge-off";
    $("btn-yt-disconnect").style.display = "none";
  }
  const n = await window.islandAPI.youtube.uploadsToday();
  $("yt-quota").textContent = `Subidas hechas hoy desde esta app: ${n} (estimación local, no el contador oficial de Google)`;
}

window.islandAPI.youtube.categories().then((cats) => {
  const sel = $("yt-category");
  for (const c of cats) {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.label;
    sel.appendChild(opt);
  }
});
refreshYoutubeStatus();

$("btn-yt-client").addEventListener("click", async () => {
  const log = $("yt-connect-log");
  const r = await window.islandAPI.youtube.chooseClientFile();
  if (r.ok) appendLog(log, "Cliente OAuth guardado (cifrado) correctamente.");
  else if (r.message) appendLog(log, `FALLO: ${r.message}`);
});

$("btn-yt-connect").addEventListener("click", async () => {
  const log = $("yt-connect-log");
  log.textContent = "";
  const r = await window.islandAPI.youtube.connect((msg) => appendLog(log, msg));
  if (!r.ok) {
    appendLog(log, `FALLO: ${r.message}`);
    return;
  }
  appendLog(log, `Conectado al canal "${r.channel.title}".`);
  await refreshYoutubeStatus();
});

$("btn-yt-disconnect").addEventListener("click", async () => {
  await window.islandAPI.youtube.disconnect();
  await refreshYoutubeStatus();
});

function setKidsChoice(value) {
  state.ytKidsChoice = value;
  $("yt-kids-yes").classList.toggle("btn-primary", value === true);
  $("yt-kids-no").classList.toggle("btn-primary", value === false);
}
$("yt-kids-yes").addEventListener("click", () => setKidsChoice(true));
$("yt-kids-no").addEventListener("click", () => setKidsChoice(false));

$("btn-yt-thumbnail").addEventListener("click", async () => {
  const p = await window.islandAPI.youtube.chooseThumbnail();
  if (p) {
    state.ytThumbnail = p;
    window.islandAPI.shellUtil.basename(p).then((n) => { $("yt-thumbnail-name").textContent = n; });
  }
});

async function doYoutubeUpload(force) {
  const log = $("yt-upload-log");
  const resultEl = $("yt-result");
  log.textContent = "";
  resultEl.textContent = "";
  if (!state.lastOutputPath) {
    appendLog(log, "Genera un reel primero: este botón sube el último vídeo generado.");
    return;
  }
  if (state.ytKidsChoice === null) {
    appendLog(log, 'Declara si el contenido es "para niños" (sí/no) antes de subir.');
    return;
  }
  const btn = $("btn-yt-upload");
  btn.disabled = true;
  try {
    const payload = {
      filePath: state.lastOutputPath,
      title: $("yt-title").value.trim(),
      description: $("yt-description").value.trim(),
      tags: $("yt-tags").value.split(",").map((t) => t.trim()).filter(Boolean),
      language: $("yt-language").value.trim() || undefined,
      categoryId: $("yt-category").value || undefined,
      privacy: $("yt-privacy").value,
      madeForKids: state.ytKidsChoice,
      thumbnailPath: state.ytThumbnail || undefined,
      force: Boolean(force),
    };
    const r = await window.islandAPI.youtube.upload(payload, (msg) => appendLog(log, msg));
    if (!r.ok) {
      appendLog(log, `FALLO: ${r.message}`);
      return;
    }
    if (r.duplicate) {
      resultEl.textContent = `Este archivo ya se subió antes: ${r.url}. `;
      const retryBtn = document.createElement("button");
      retryBtn.className = "btn btn-secondary";
      retryBtn.textContent = "Subir de todas formas";
      retryBtn.addEventListener("click", () => doYoutubeUpload(true));
      resultEl.appendChild(retryBtn);
      return;
    }
    appendLog(log, `Subido: ${r.url}${r.thumbnailSet ? " (con miniatura)" : r.thumbnailError ? ` (miniatura: ${r.thumbnailError})` : ""}`);
    resultEl.textContent = `Vídeo: ${r.url} · Studio: ${r.studioUrl}`;
    await refreshYoutubeStatus();
  } catch (e) {
    appendLog(log, `Error inesperado: ${e.message}`);
  } finally {
    btn.disabled = false;
  }
}

$("btn-yt-upload").addEventListener("click", () => doYoutubeUpload(false));
