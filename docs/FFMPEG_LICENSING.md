# FFmpeg en ISLAND CREATIVE STUDIO — licencia y distribución

## Qué hace ae-motion con ffmpeg (verificado en el código vendorizado, `dist/render/manager.js` y `dist/render/check.js`)

ae-motion **ya trata ffmpeg como opcional** sin que nosotros tengamos que programar nada extra para ese caso:

- `render_start` siempre lanza `aerender` (parte de After Effects, no de ffmpeg) para generar el render real.
- Si se pide `deliver: true` (generar un MP4 final además del máster), **ae-motion exige ffmpeg** y, si no lo encuentra en `PATH` / `AE_MCP_FFMPEG`, lanza el error `UNSUPPORTED: deliver needs ffmpeg` **antes** de tocar nada — nunca renderiza a medias.
- Si no se pide `deliver`, el `verify` (comprobación de fotogramas negros/congelados, sonido, loudness) se desactiva solo (`verify ?? this.ffmpeg() !== null`): sin ffmpeg, simplemente no se hace esa comprobación extra.

## Decisión de ISLAND CREATIVE STUDIO (motor de render, implementado en `app/electron/render-reel.cjs`)

Antes de cada render, la app comprueba si hay `ffmpeg` disponible (comando propio, no fiado a Homebrew del usuario final):

- **Con ffmpeg disponible**: `deliver: true`, salida `.mp4` (H.264, -14 LUFS) + verificación automática (fotogramas negros/congelados, audio). Esto es lo que ocurre en esta Mac de desarrollo (ffmpeg de Homebrew) y lo que ocurrirá en cualquier máquina donde el usuario decida instalar ffmpeg él mismo.
- **Sin ffmpeg**: `deliver: false`, `om_template: "High Quality"` explícito (el mismo módulo de salida que usó la producción real de restaurante de referencia), salida `.mov` (máster ProRes de After Effects). La app avisa claramente en la interfaz: *"Vídeo generado sin verificación extra (ffmpeg no disponible); formato .mov en lugar de .mp4"*. La app sigue funcionando de punta a punta sin ffmpeg — nunca es un bloqueo.

## Por qué el ffmpeg de Homebrew NO puede ir dentro del instalador

El `ffmpeg` que instala Homebrew (`brew install ffmpeg`) se compila con `--enable-gpl` y enlaza `libx264`/`libx265`/`libass` y otros componentes **GPL**. Distribuir ese binario dentro de un instalador de un producto que no es en sí mismo GPL obliga a liberar el código fuente de la app bajo GPL (o a no distribuirlo). **No se puede incluir sin más.**

## Alternativas investigadas para distribución (M4, pendiente de tu permiso)

### Opción A — Build LGPL propio, sin componentes GPL
FFmpeg permite compilarse en modo LGPL puro (sin `--enable-gpl`, sin `libx264`/`libx265`). El problema práctico: el códec H.264 **de software** (`libx264`) es GPL, así que una build LGPL no puede codificar H.264 por software. La salida es usar el **codificador H.264 por hardware** del sistema operativo, que SÍ es compatible con LGPL porque no enlaza código GPL, solo llama a una API del sistema:

- macOS: `h264_videotoolbox` (API VideoToolbox de Apple).
- Windows: `h264_mf` (Media Foundation) o `h264_nvenc`/`h264_qsv` si hay GPU compatible.

Builds de terceros ya etiquetadas como LGPL existen (no las hemos descargado ni probado todavía, solo identificado):
- macOS: binarios estáticos "LGPL" de evermeet.cx/ffmpeg.
- Windows: builds "LGPL shared/static" de gyan.dev y de BtbN (GitHub) — hay que elegir explícitamente la variante LGPL, no la GPL (ambas se publican lado a lado).

Riesgo: el codificador por hardware da peor control de bitrate/calidad que `libx264` y su disponibilidad depende de la GPU/SO del usuario. Habría que probarlo en macOS e investigar en el PC Windows antes de confiar en él.

### Opción B — Descarga opcional desde la fuente oficial, en el ordenador del usuario (recomendada para v1)
La app NO incluye ningún binario de ffmpeg. En **Ajustes → Diagnóstico** (o en el asistente de primer arranque) se ofrece un botón "Instalar verificación extra (ffmpeg)" que:
1. Explica qué hace ffmpeg en la app (verificación de fotogramas negros/congelados/audio + conversión a MP4) y que es un componente opcional de terceros.
2. Enlaza a la fuente oficial de descarga para el sistema operativo del usuario (ffmpeg.org, que a su vez enlaza a builds de confianza por plataforma) para que el propio usuario decida qué build instalar y acepte su licencia.
3. Tras la descarga/instalación manual por el usuario, la app vuelve a comprobar `ffmpeg` en `PATH` (o permite indicar la ruta manualmente, guardada como `AE_MCP_FFMPEG` para el motor) y confirma que ya está disponible.

Esta opción es la que no requiere decisión de licencia de nuestra parte: el usuario instala (o no) un componente de terceros bajo su propia licencia, igual que instala After Effects por su cuenta.

**No se incluirá ningún binario de ffmpeg en el instalador sin tu permiso explícito.** Mientras no se decida, v1 usa la Opción B (ffmpeg del todo opcional, nunca bundleado) y, en esta Mac de desarrollo, se usa el ffmpeg de Homebrew solo para pruebas locales.
