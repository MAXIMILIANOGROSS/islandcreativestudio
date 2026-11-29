/* Island Creative Studio — traducción de la interfaz (ES / EN).
   Traduce textos fijos y mensajes dinámicos sin tocar la lógica de la app. */
(function () {
  const STORAGE_KEY = "ics.lang";
  const EXACT = {
    "After Effects: desconectado": "After Effects: disconnected",
    "1. Conectar After Effects": "1. Connect After Effects",
    "Un clic: detecta tu instalación, instala el panel, activa los permisos necesarios y hace una prueba real.": "One click: detects your installation, installs the panel, enables the required permissions and runs a real test.",
    "Conectar After Effects": "Connect After Effects",
    "2. Crear proyecto": "2. Create project",
    "Nombre del proyecto": "Project name",
    "Carpeta donde se guardará": "Save location",
    "Elegir carpeta…": "Choose folder…",
    "Crear proyecto": "Create project",
    "3. Añade tus medios": "3. Add your media",
    "Se copian verificados a la carpeta del proyecto. Nunca se tocan ni se borran tus archivos originales. Si no has creado un proyecto todavía, se crea solo al añadir el primer archivo.": "Files are copied and verified into the project folder. Your originals are never touched or deleted. If you haven't created a project yet, one is created automatically when you add the first file.",
    "Arrastra fotos y vídeos aquí": "Drop photos and videos here",
    "Elegir archivos…": "Choose files…",
    "Logo": "Logo",
    "png, jpg (opcional — SVG no es compatible con la importación de After Effects)": "png, jpg (optional — SVG is not supported by After Effects import)",
    "Elegir archivo…": "Choose file…",
    "Música": "Music",
    "mp3, wav, m4a, aac (opcional)": "mp3, wav, m4a, aac (optional)",
    "4. Datos del reel": "4. Reel details",
    "✨ Rellenar todo con IA": "✨ Fill everything with AI",
    "Duración (segundos)": "Duration (seconds)",
    "Nombre del negocio": "Business name",
    "Texto de gancho": "Hook text",
    "Llamada a la acción (CTA)": "Call to action (CTA)",
    "Ej. Mi Restaurante": "e.g. My Restaurant",
    "Ej. Hecho al momento": "e.g. Made to order",
    "Ej. Ven a probarlo": "e.g. Come and try it",
    "Rellenar con IA": "Fill with AI",
    "TEXT STUDIO — estilo de texto": "TEXT STUDIO — text style",
    "Estilo": "Style",
    "Centrar texto": "Center text",
    "Bloquear texto": "Lock text",
    "Diseño automático": "Auto design",
    "Comida cinematográfica": "Cinematic food",
    "Bodegón canario": "Canarian still life",
    "Lujo": "Luxury",
    "Gancho para redes": "Social hook",
    "Generar reel": "Generate reel",
    "5. Vista previa": "5. Preview",
    "Mostrar en Finder": "Show in Finder",
    "Mostrar en el Explorador": "Show in Explorer",
    "6. Publicar": "6. Publish",
    "YouTube: desconectado": "YouTube: disconnected",
    "Configurar cliente OAuth…": "Set up OAuth client…",
    "Conectar YouTube": "Connect YouTube",
    "Desconectar": "Disconnect",
    "Título": "Title",
    "Descripción": "Description",
    "Etiquetas (separadas por comas)": "Tags (comma-separated)",
    "Idioma": "Language",
    "Categoría": "Category",
    "Privacidad": "Privacy",
    "Privado": "Private",
    "Oculto (no listado)": "Unlisted",
    "Público": "Public",
    "Contenido para niños (obligatorio) *": "Made for kids (required) *",
    "Sí": "Yes",
    "No": "No",
    "Elegir miniatura…": "Choose thumbnail…",
    "Subir ahora": "Upload now",
    "Subir de todas formas": "Upload anyway",
    "restaurante, reel, canarias": "restaurant, reel, canary islands",
    "Conectado. Ya puedes crear un proyecto.": "Connected. You can now create a project.",
    "No se encontraron fotos o vídeos compatibles en esa carpeta.": "No compatible photos or videos were found in that folder.",
    "No hay ningún proveedor de IA configurado todavía (AI Lab llega en el siguiente hito). Puedes escribir estos campos a mano.": "No AI provider is configured yet. You can fill in these fields by hand.",
    "Añade al menos una foto o un vídeo antes de generar.": "Add at least one photo or video before generating.",
    "Generado, sin verificación ffprobe (instala ffmpeg para activarla).": "Generated, without ffprobe verification (install ffmpeg to enable it).",
    "Genera un reel primero: este botón sube el último vídeo generado.": "Generate a reel first: this button uploads the latest generated video.",
    "After Effects no está abierto: abriéndolo automáticamente...": "After Effects is not open: opening it automatically...",
    "After Effects ya está abierto.": "After Effects is already open.",
    "Haciendo una prueba real: composición de prueba y fotograma...": "Running a real test: test composition and frame...",
    "Prueba real superada: After Effects respondió y generó un fotograma.": "Real test passed: After Effects responded and rendered a frame.",
    "Creando texto de gancho (TEXT STUDIO)": "Creating hook text (TEXT STUDIO)",
    "Aplicando grading": "Applying color grade",
    "Construyendo tarjeta de cierre": "Building end card",
    "Verificando el archivo de salida con ffprobe...": "Verifying the output file with ffprobe...",
    "No se pudo verificar con ffprobe (no disponible): el archivo se generó pero sin esta comprobación extra.": "Could not verify with ffprobe (not available): the file was generated without this extra check.",
    "Conectando con el motor de After Effects...": "Connecting to the After Effects engine...",
    "Verificando textos (TEXT STUDIO QA)...": "Checking texts (TEXT STUDIO QA)...",
    "Guardando el proyecto de After Effects...": "Saving the After Effects project...",
    "Abriendo el navegador para autorizar YouTube…": "Opening the browser to authorize YouTube…",
    "Intercambiando el código por un token...": "Exchanging the code for a token...",
    "Leyendo el canal conectado...": "Reading the connected channel...",
    "Pidiendo un token de acceso...": "Requesting an access token...",
    "Iniciando la subida resumable...": "Starting resumable upload...",
    "Enviando el vídeo...": "Sending the video...",
    "Poniendo la miniatura...": "Setting the thumbnail...",
  };
  const RULES = [
    [/^After Effects: conectado(.*)$/, "After Effects: connected$1"],
    [/^YouTube: conectado(.*)$/, "YouTube: connected$1"],
    [/^After Effects (\d+) encontrado \(versión (.*)\)\.$/, "After Effects $1 found (version $2)."],
    [/^Panel de ae-motion instalado\/actualizado en (.*)\.$/, "After Effects panel installed/updated in $1."],
    [/^PlayerDebugMode activado para CSXS (.*)\.$/, "PlayerDebugMode enabled for CSXS $1."],
    [/^Ajuste "Permitir que los scripts escriban archivos y accedan a la red" \(según preferencias en disco, puede estar desactualizado\): (.*)\.$/, 'Setting "Allow scripts to write files and access network" (from preferences on disk, may be outdated): $1.'],
    [/^Bridge de ae-motion activo en el puerto (\d+)\.$/, "Automation bridge active on port $1."],
    [/^No se pudo conectar: (.*)$/, "Could not connect: $1"],
    [/^Error inesperado: (.*)$/, "Unexpected error: $1"],
    [/^Creando composición (.*)$/, "Creating composition $1"],
    [/^Importando logo (.*)$/, "Importing logo $1"],
    [/^Importando (.*)$/, "Importing $1"],
    [/^Escena (.*)$/, "Scene $1"],
    [/^Fuente "(.*)" no encontrada: usando (.*)\.$/, 'Font "$1" not found: using $2.'],
    [/^Música de fondo: (.*)$/, "Background music: $1"],
    [/^Plantilla de módulo de salida: (.*)$/, "Output module template: $1"],
    [/^Render iniciado \(job (.*)\)$/, "Render started (job $1)"],
    [/^Estado: (.*)$/, "Status: $1"],
    [/^Verificado: (.*)$/, "Verified: $1"],
    [/^Plan generado: (\d+) escenas, (.*)\.$/, "Plan generated: $1 scenes, $2."],
    [/^Listo: (.*)$/, "Done: $1"],
    [/^Subiendo\.\.\. (.*)$/, "Uploading... $1"],
    [/^Subidas hechas hoy desde esta app: (.*) \(estimación local, no el contador oficial de Google\)$/, "Uploads today from this app: $1 (local estimate, not Google's official counter)"],
    [/^Este archivo ya se subió antes: (.*)$/, "This file was already uploaded: $1"],
    [/^Vídeo: (.*) · Studio: (.*)$/, "Video: $1 · Studio: $2"],
    [/^(\d+) fotos? · (\d+) vídeos?$/, (m, p, v) => `${p} photo${p === "1" ? "" : "s"} · ${v} video${v === "1" ? "" : "s"}`],
    [/^Zona segura: (.*)$/, (m, rest) => "Safe zone: " + rest.replace(/ · Continuidad: /, " · Continuity: ").replace(/\bsí\b/g, "yes").replace(/s de /, "s of ").replace(/ necesarios/, " required").replace(/\(recortado por falta de espacio\)/, "(trimmed for lack of space)")],
    [/^Fotograma de previsualización — (.*)$/, (m, r) => "Preview frame — " + r.replace("poco legible", "low readability").replace("legible", "readable").replace("sin medir", "not measured")],
    [/^QA (.*)$/, (m, r) => "QA " + r.replace("zona segura", "safe zone").replace("continuidad", "continuity").replace("legible", "readable").replace(/\bsí\b/g, "yes")],
  ];

  let lang = "es";
  try { lang = localStorage.getItem(STORAGE_KEY) || "es"; } catch (e) {}
  const ORIG = new WeakMap();
  const ATTRS = ["placeholder", "title", "alt"];
  let applying = false;

  function tr(s) {
    if (lang !== "en" || !s) return s;
    const lines = s.split("\n");
    return lines.map((line) => {
      const lead = line.match(/^\s*/)[0];
      const trail = line.match(/\s*$/)[0];
      const core = line.trim();
      if (!core) return line;
      if (EXACT[core]) return lead + EXACT[core] + trail;
      for (const [re, rep] of RULES) if (re.test(core)) return lead + core.replace(re, rep) + trail;
      return line;
    }).join("\n");
  }

  function handleText(node) {
    const cur = node.nodeValue;
    let rec = ORIG.get(node);
    if (!rec || (cur !== rec.es && cur !== rec.out)) rec = { es: cur };
    rec.out = lang === "en" ? tr(rec.es) : rec.es;
    ORIG.set(node, rec);
    if (node.nodeValue !== rec.out) node.nodeValue = rec.out;
  }

  function handleAttrs(el) {
    let rec = ORIG.get(el) || {};
    for (const a of ATTRS) {
      if (!el.hasAttribute(a)) continue;
      const cur = el.getAttribute(a);
      const r = rec[a];
      const es = !r || (cur !== r.es && cur !== r.out) ? cur : r.es;
      const out = lang === "en" ? tr(es) : es;
      rec[a] = { es, out };
      if (cur !== out) el.setAttribute(a, out);
    }
    ORIG.set(el, rec);
  }

  function walk(root) {
    if (root.nodeType === 3) return handleText(root);
    if (root.nodeType !== 1 || root.tagName === "SCRIPT" || root.tagName === "STYLE" || root.id === "lang-switch") return;
    handleAttrs(root);
    for (const c of root.childNodes) walk(c);
  }

  function applyAll() {
    applying = true;
    document.documentElement.lang = lang;
    walk(document.body);
    document.querySelectorAll("#lang-switch button").forEach((b) => b.classList.toggle("active", b.dataset.lang === lang));
    applying = false;
  }

  function setLang(l) {
    lang = l;
    try { localStorage.setItem(STORAGE_KEY, l); } catch (e) {}
    applyAll();
  }

  function mountSwitch() {
    const bar = document.querySelector(".topbar");
    if (!bar || document.getElementById("lang-switch")) return;
    const box = document.createElement("div");
    box.id = "lang-switch";
    box.className = "lang-switch";
    box.innerHTML = '<button type="button" data-lang="es" title="Español">ES</button><button type="button" data-lang="en" title="English">EN</button>';
    box.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setLang(b.dataset.lang); });
    bar.appendChild(box);
  }

  function start() {
    mountSwitch();
    applyAll();
    new MutationObserver((muts) => {
      if (applying) return;
      applying = true;
      for (const m of muts) {
        if (m.type === "characterData") handleText(m.target);
        else if (m.type === "attributes") handleAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
      applying = false;
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
