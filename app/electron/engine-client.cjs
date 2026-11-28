// Cliente MCP hacia el motor ae-motion vendorizado. Lo lanza como proceso hijo usando el propio
// Node embebido en Electron (ELECTRON_RUN_AS_NODE=1), sin bundlear un segundo runtime de Node.
// Lista blanca: solo se pueden llamar las herramientas de ESTA lista. Nada de run_jsx ni herramientas
// no verificadas por esta app.
"use strict";

const path = require("node:path");
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");

const VENDOR_SERVER = path.join(__dirname, "..", "vendor", "ae-motion-mcp", "dist", "index.js");

// Herramientas verificadas una a una para el modo NATIVO (M1). Ampliar esta lista exige revisar
// cada herramienta nueva antes de añadirla (regla de seguridad de la instrucción prioritaria, seccion 2).
const WHITELIST = new Set([
  "get_project",
  "get_comp",
  "open_project",
  "save_project",
  "list_properties",
  "create_comp",
  "import_footage",
  "add_layer",
  "set_layer",
  "set_property",
  "set_keyframes",
  "set_text",
  "apply_effect",
  "render_start",
  "render_status",
  "render_cancel",
  "batch",
  "preview_frame",
  // Añadidas para TEXT STUDIO (T1, SPEC/TEXT_STUDIO.md) — todas de solo lectura o idempotentes:
  "set_expression", // motor de centrado dinámico (sourceRectAtTime) exigido por la regla 1 de T1
  "get_layer", // lee bounds/posición real para el QA de zona segura y el layout automático medido
  "get_text", // lee estilo/contenido real aplicado, para el QA de texto
  "get_keyframes", // lee keyframes de opacidad/posición para validar el Text Continuity Guard
  "find_fonts", // comprueba fuentes instaladas antes de usarlas (regla 4 de T1)
]);

class EngineClient {
  constructor() {
    this.client = null;
    this.transport = null;
  }

  /**
   * @param {string[]} [allowedDirs] Carpetas a las que ae-motion puede leer/escribir
   * (AE_MCP_ALLOWED_DIRS). Si no se indica ninguna, ae-motion usa su valor por defecto (carpeta de
   * usuario). Para generar un reel real se restringe exactamente a la carpeta del proyecto
   * (mínimo privilegio): basta, porque los medios ya se copiaron dentro antes de generar.
   */
  async connect(allowedDirs) {
    if (this.client) return;
    const env = { ...process.env, ELECTRON_RUN_AS_NODE: "1" };
    if (allowedDirs && allowedDirs.length > 0) {
      env.AE_MCP_ALLOWED_DIRS = allowedDirs.join(path.delimiter);
    }
    this.transport = new StdioClientTransport({
      command: process.execPath,
      args: [VENDOR_SERVER],
      env,
    });
    this.client = new Client({ name: "island-creative-studio", version: "0.1.0" });
    await this.client.connect(this.transport);
  }

  async disconnect() {
    if (this.transport) {
      await this.transport.close();
    }
    this.client = null;
    this.transport = null;
  }

  /**
   * Llama a una herramienta de ae-motion. Lanza si no esta en la lista blanca. Algunas herramientas
   * (preview_frame) devuelven varios bloques: texto (JSON) + una o más imágenes PNG en base64. Se
   * fusionan en un solo objeto: los campos del JSON tal cual, más `image` (un bloque) o `images`
   * (varios) con `{mimeType, data}` cada uno.
   */
  async call(toolName, args = {}) {
    if (!WHITELIST.has(toolName)) {
      throw new Error(`Herramienta no permitida (no esta en la lista blanca): ${toolName}`);
    }
    if (!this.client) await this.connect();
    const result = await this.client.callTool({ name: toolName, arguments: args });
    if (result.isError) {
      const text = result.content?.[0]?.text ?? JSON.stringify(result);
      throw new Error(`ae-motion: ${toolName} fallo: ${text}`);
    }
    const content = result.content ?? [];
    const textBlock = content.find((c) => c.type === "text");
    const imageBlocks = content.filter((c) => c.type === "image").map((c) => ({ mimeType: c.mimeType, data: c.data }));
    const parsed = textBlock?.text ? JSON.parse(textBlock.text) : {};
    if (imageBlocks.length === 1) parsed.image = imageBlocks[0];
    else if (imageBlocks.length > 1) parsed.images = imageBlocks;
    return textBlock || imageBlocks.length ? parsed : result;
  }
}

module.exports = { EngineClient, WHITELIST, VENDOR_SERVER };
