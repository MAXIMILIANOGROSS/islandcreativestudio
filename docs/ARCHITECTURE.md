# ARCHITECTURE.md — ISLAND CREATIVE STUDIO

Hito: **M0 — Auditoría + decisión de stack**
Fecha auditoría: 2026-11-28
Estado: auditoría basada en inspección real del entorno (comandos ejecutados, no suposiciones).

---

## 1. Qué es realmente "el motor" (auditado)

No hay un repositorio de motor de vídeo. El "motor" es la suma de tres piezas reales, verificadas una por una:

### 1.a ae-motion (servidor MCP) — `~/Developer/ae-motion`

- `package.json`: `ae-motion-mcp` v**2.27.2**, licencia **MIT**, `type: module`, entrypoint `dist/index.js`.
- Requiere **Node >= 22.18**. Instalado en esta Mac: **Node v22.23.1** ✅.
- Dependencias runtime: `pngjs`, `zod`, `@modelcontextprotocol/server`. Sin dependencias nativas (no hay binarios que compilar).
- Panel CEP en `panel/` con manifiesto `panel/CSXS/manifest.xml`:
  - `ExtensionBundleId="com.aemotion.mcp"`, versión 2.27.2.
  - Requiere **CSXS 9.0**, host `AEFT` (After Effects) en rango de versión `[22.0, 99.9]` (AE 2022 en adelante).
- **Comprobado en vivo durante la auditoría**: After Effects 2025 (25.1x68) estaba abierto con el panel CEP de ae-motion cargado (`CEPHtmlEngine` con `extensionid=com.aemotion.mcp.panel`), y el bridge local respondía en `~/.ae-motion-mcp/bridge.json` → `{"port":47670,"token":"...","pid":1245,"drops":true}`.
- Herramientas MCP: confirmadas ~79 por nota del propio encargo; se han usado en vivo durante esta auditoría `get_project`, `get_comp`, `list_properties` contra el proyecto real sin errores.
- `AE_MCP_ALLOWED_DIRS` no está definida en el entorno actual → por defecto el bridge no restringe o usa su propio default; **pendiente de verificar en el código fuente antes de M1** y fijar explícitamente a las carpetas de proyectos de la app.

### 1.b Receta de restaurante de referencia — `/Volumes/T5 EVO/IslandCrew/MotionStudio/02_ESTUDIO/restaurante_referencia/`

No existe `campaign.json` ni `storyboard` como ficheros de texto: la "receta" real vive dentro del **.aep binario** (`proyecto/reel_referencia_v2.aep`) y solo es legible abriendo el proyecto con After Effects + ae-motion. Se ha abierto y auditado en vivo. Carpeta real:

```
restaurante_referencia/
  PEDIDO_respondido.txt   (brief: restaurante, 15s, tono cinematográfico, sin música, CTA "venir")
  fotos/        (31 archivos)
  videos/       (16 archivos, WhatsApp .mp4 verticales 576x1024)
  logo/         (3 archivos)
  musica/       (vacía)
  proyecto/     (.aep + autoguardados + logs de render)
```

Salida final verificada en `03_ENTREGAS/restaurante_referencia/`: `2026-11-27_cocina_v2_reel_9x16.mp4` (10.8 MB) + máster ProRes 422 `.mov` (según log de render). El render log confirma: comp 1080×1920, 25 fps, duración 14s, salida QuickTime ProRes 422 a `03_ENTREGAS`.

**Receta extraída (estructura real de la comp, leída vía ae-motion `get_comp`/`list_properties`):**

| Capa | Tipo | Entrada | Salida | Duración | Función |
|---|---|---|---|---|---|
| `01_hook_vapor` | vídeo | 0.0s | 1.5s | 1.5s | Gancho inicial (vapor), reencuadre con escala 230%/281% para llenar 9:16 desde fuente vertical 576×1024 |
| `02_plating1` | vídeo | 1.5s | 2.5s | 1.0s | Emplatado, corte rápido |
| `03_still_croquetas` | foto | 2.5s | 3.7s | 1.2s | Plano de producto fijo |
| `04_entrega` | vídeo | 3.7s | 4.9s | 1.2s | Entrega/servicio |
| `05_hero_llama` | vídeo | 4.9s | 7.4s | **2.5s** | Plano héroe (el más largo, situado en el ecuador emocional, no al principio) |
| `06_llama2` | vídeo | 7.4s | 8.6s | 1.2s | Acción de cocina (llama) |
| `07_plating2` | vídeo | 8.6s | 9.6s | 1.0s | Emplatado 2 |
| `08_still_chipirones` | foto | 9.6s | 10.8s | 1.2s | Plano de producto fijo 2 |
| `09_steam2` | vídeo | 10.8s | 12.0s | 1.2s | Vapor de cierre (eco del gancho inicial) |
| `logo` + `name_text` + `cta_text` | cierre | 12.0s | 14.0s | 2.0s | Tarjeta de cierre: logo (relleno blanco, monocromo, escala 32%), nombre "MI RESTAURANTE", CTA "Ven a probarlo" (escalado verticalmente 151%, con keyframes de opacidad independientes) |
| `hook_text` | texto | 0.0s | 1.5s | 1.5s | Texto de gancho "Hecho al momento", zona segura inferior (y=1450/1920 ≈ 75%) |
| `grade` | ajuste global | 0.0s | 14.0s | — | Brillo −8 / Contraste +18, viñeta CC 55% ángulo 45°. (Hay tambien un efecto Tono/Saturación en la capa, pero con "Colorear" desactivado y saturación maestra en 0: tal y como está configurado no altera la imagen; no se replica en la receta por ser inerte en el original) |

**Patrón reproducible — "Reel de restaurante 9:16":**

1. **Gancho** (1.2–1.5s): plano de impacto sensorial (vapor, fuego, detalle), con texto corto superpuesto en zona segura inferior.
2. **Cuerpo rítmico** (4–6 planos de 1.0–1.2s): alternancia emplatado / producto fijo / acción, corte rápido, sin texto.
3. **Plano héroe** (2.0–2.5s, más largo que el resto): se coloca en el tercio central del vídeo, no al inicio — es el "respiro" dramático.
4. **Eco de cierre** (1.0–1.2s): repite el elemento sensorial del gancho (vapor/fuego) para cerrar el círculo visual antes de la tarjeta final.
5. **Tarjeta de cierre** (≈15% de la duración total): logo monocromo + nombre + CTA corto, con fundidos de opacidad independientes por elemento, sobre el mismo grading.
6. **Grading único para todo el reel**: una sola capa de ajuste (brillo/contraste + viñeta), nunca grading por plano.
7. Todo el metraje vertical de origen (576×1024, de WhatsApp) se reencuadra con escalas 150–280% para llenar 1080×1920 sin barras negras.

Esta tabla es la base determinista para una receta NATIVA "Reel de restaurante 9:16" (M1): duración total configurable, número de planos derivado de la duración, proporciones de tiempo (gancho ≈10%, cuerpo ≈55%, héroe ≈18%, eco ≈8%, cierre ≈15%) y el mismo preset de grading por defecto.

### 1.c Dirección creativa

Confirmado: no hay rastro de automatización IA en el repositorio del motor ni en la carpeta de campaña — las decisiones de estructura, timing y grading se tomaron fuera de la app, de forma asistida. **Esto no estará en la app.** La receta de la tabla anterior sustituye a esa dirección creativa para el modo NATIVO.

---

## 2. Entorno real (auditado en esta máquina)

| Variable | Valor real |
|---|---|
| Hardware | Mac mini, Apple M4, **16 GB RAM** |
| macOS | 26.4.1 (build 25E253) |
| Disco interno | **228 GiB total, solo 7.4 GiB libres** (69–70% usado) ⚠️ |
| T5 EVO (externo) | 3.6 TiB, 1.4 TiB libres, **exFAT** (sin symlinks — confirmado por el propio disco, no se puede usar para repo/node_modules) |
| After Effects | 2025 (25.1x68), interfaz en **español** (`es_ES`), con `aerender` CLI disponible |
| Node | v22.23.1 (cumple `>=22.18` de ae-motion) |
| npm | 10.9.8 |
| ffmpeg/ffprobe | 9.0.2, instalado vía Homebrew en `/opt/homebrew/bin` (**no es bundleable tal cual** — hay que vendorizar binarios propios para la app final, no depender de Homebrew del usuario) |
| Rust / Cargo | **No instalados** |
| Xcode CLT | Instalado (`/Applications/Xcode.app/Contents/Developer`) |
| Git | repo no inicializado en `~/Developer/island-creative-studio` |

**Riesgo crítico #1: espacio en disco.** Con 7.4 GiB libres, cualquier stack de desarrollo pesado (toolchains, cachés de build) es un riesgo real de dejar la máquina sin espacio utilizable. Esto pesa más que preferencias estéticas de framework.

---

## 3. Decisión de stack razonada

### Candidatos evaluados: Electron vs. Tauri

**Restricción que decide la comparación:** ae-motion es un servidor MCP **stdio en Node** (`node dist/index.js`). La app debe lanzarlo como proceso hijo empaquetado, con un runtime de Node incluido, porque el usuario final solo tiene After Effects instalado (regla del encargo).

| Factor | Electron | Tauri |
|---|---|---|
| Runtime de Node para ae-motion | **Ya incluido**: el binario de Electron embebe Node.js; se puede lanzar `dist/index.js` como proceso hijo usando el propio Node de Electron (`ELECTRON_RUN_AS_NODE=1`), sin bundlear un segundo runtime | Tauri (Rust + WebView del sistema) **no incluye Node** → habría que vendorizar un binario de Node aparte solo para ae-motion, duplicando runtime y aumentando el instalador |
| Toolchain de desarrollo necesario ahora | Ninguno nuevo: Node/npm ya están instalados y el proyecto ae-motion ya se compila con ellos | Requiere instalar **Rust + Cargo** (no están instalados). `rustup` + toolchain + registro de crates + `target/` de compilación suman fácilmente 1–3 GiB |
| Riesgo con 7.4 GiB libres | Bajo: solo `npm install` de Electron + electron-builder (unos cientos de MB, usando node_modules ya conocido) | Alto: instalar Rust por primera vez en una máquina con <8 GiB libres es el tipo de operación que la instrucción prioritaria obliga a medir y detener si no cabe |
| Tamaño instalador final | Mayor (~150–250 MB, incluye Chromium) | Menor (~10–20 MB) — pero irrelevante aquí porque de todas formas hay que embeber Node para ae-motion, lo que infla el instalador de Tauri y anula su ventaja |
| Reutilización del motor sin fork | Directa: child_process + stdio, mismo proceso Node que ya corre el panel CEP vía Electron | Posible pero añade una capa extra (sidecar binario) solo para evitar Electron |
| Madurez de empaquetado multiplataforma (macOS + Windows) | `electron-builder`: DMG + notarización, NSIS/EXE para Windows, maduro y documentado | `tauri-bundler` también maduro, pero el cálculo de arriba ya lo descarta para este caso |

### Decisión: **Electron** (+ React/TypeScript en el renderer, misma base de lenguaje que ae-motion)

Razón principal, en una frase: **ae-motion es un proceso Node, y Electron ya trae Node — usar Tauri obligaría a instalar un toolchain nuevo (Rust) que hoy no existe en esta máquina con solo 7.4 GiB libres, y además a embeber un segundo runtime (Node) solo para el motor, perdiendo la ventaja de tamaño de Tauri.** Electron es la opción de menor riesgo de disco, menor fricción de desarrollo y máxima reutilización del motor existente sin fork.

**Antes de instalar las dependencias de Electron (M1)**: se medirá `df -h /` antes y después del primer `npm install`, y se informará el consumo real. Si el espacio libre cae por debajo de un margen seguro (se propone 2 GiB), se detendrá y se buscará alternativa (p. ej. limpiar cachés de npm/Homebrew, o mover cachés de build — nunca el repo ni `node_modules` — a una carpeta verificada en el T5 solo si se confirma que el flujo de build tolera exFAT).

### Resto del stack

- **Renderer**: React + TypeScript (consistente con ae-motion, que también es TS).
- **IPC app↔motor**: child_process stdio hacia `ae-motion-mcp` (protocolo MCP ya definido por el propio paquete), **no** se reimplementa el protocolo.
- **IPC app↔AE**: el bridge local HTTP de ae-motion en `127.0.0.1:47670` con token — ya existe, ya audita token/puerto; la app solo lo consume, no lo sustituye.
- **Medios**: ffmpeg/ffprobe vendorizados (binarios propios firmados, no dependencia de Homebrew) para verificación de MP4 y generación de previews/proxies.
- **Persistencia de proyecto**: ficheros JSON versionados por proyecto (sin SQLite por ahora — no hay necesidad real identificada en M0; se revisará si M2/M3 requieren consultas más complejas).
- **Claves de IA**: Keychain (macOS) / Credential Manager (Windows) vía `keytar`-equivalente mantenido o API nativa de Electron `safeStorage`.

---

## 4. Riesgos identificados y plan

| Riesgo | Detalle | Plan |
|---|---|---|
| **Disco casi lleno** | 7.4 GiB libres en disco interno | Medir antes/después de cada instalación grande; nunca repo/`node_modules` en T5 (exFAT, sin symlinks, confirmado) |
| **Adobe puede retirar CEP** | CEP es la tecnología de paneles de Adobe desde hace años; Adobe ha señalado en foros de desarrolladores una transición futura hacia UXP (ya usado en Photoshop/Illustrator), pero **a fecha de esta auditoría After Effects 2025 (25.1) sigue soportando CEP 9.0 y no hay fecha de retirada anunciada por Adobe para AE** | Plan B si Adobe retira CEP en una versión futura de AE: ae-motion (MIT, de terceros) tendría que migrar su panel a UXP — eso es trabajo del proyecto ae-motion, no de esta app; esta app depende de la versión de ae-motion que empaqueta, así que el plan B de ICS es **fijar y congelar la versión de ae-motion probada**, y solo actualizarla cuando una versión compatible con UXP esté disponible y verificada, sin romper proyectos existentes del usuario |
| **`AE_MCP_ALLOWED_DIRS` sin definir** — **RESUELTO en M1** | Verificado en `vendor/ae-motion-mcp/dist/config.js`: sin definir, ae-motion solo permite la carpeta de usuario (`os.homedir()`), lo que habría bloqueado proyectos en el T5 EVO (carpeta por defecto desde M1) | `electron/engine-client.cjs` fija `AE_MCP_ALLOWED_DIRS` explícitamente a la carpeta del proyecto actual en cada `generate` (mínimo privilegio: los medios ya se copiaron dentro antes de generar) |
| **ffmpeg del sistema no es bundleable para distribución** | Depende de Homebrew del usuario actual | Vendorizar binarios ffmpeg/ffprobe oficiales estáticos con sus avisos de licencia (LGPL/GPL según build) dentro del instalador |
| **Ajuste "Permitir scripts..." de AE** | Pendiente de investigar si se puede activar de forma fiable por software (M1) | Se investigará en M1 como parte del asistente "Conectar After Effects"; si no es 100% fiable, pantalla guiada con captura en el idioma detectado de AE (aquí: español) |

---

## 5. Veredicto M0

- ✅ Auditoría de ae-motion: **VERIFICADO** (versión, requisitos, bridge en vivo, herramientas probadas).
- ✅ Auditoría de la receta restaurante de referencia: **VERIFICADO** (proyecto real abierto e inspeccionado vía ae-motion, estructura de capas y timing extraídos, no inventados).
- ✅ Auditoría de entorno: **VERIFICADO** (disco, RAM, SO, Node, ffmpeg, Rust ausente — todo comprobado por comando).
- ✅ Decisión de stack razonada: **Electron**, justificada por reutilización de runtime Node y riesgo de disco frente a Tauri.
- ✅ `docs/ARCHITECTURE.md`: este documento.

**Siguiente paso: M1** — primer vídeo real desde la app (ventana de escritorio, Conectar After Effects un clic, arrastrar medios, botón "Generar reel" en modo NATIVO usando la receta de la sección 1.b, render, MP4 verificado con ffprobe, previsualización). Continúo sin esperar, según la regla de la instrucción prioritaria.
