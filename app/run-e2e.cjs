const path = require("node:path");
const fs = require("node:fs");
const APP = path.resolve(__dirname);
const { EngineClient } = require(path.join(APP, "electron/engine-client.cjs"));
const { buildPlan } = require(path.join(APP, "electron/recipe-restaurant-9x16.cjs"));
const { buildReel } = require(path.join(APP, "electron/build-reel.cjs"));
const { renderReel } = require(path.join(APP, "electron/render-reel.cjs"));

async function main() {
  const root = path.join(APP, ".test-projects", "restaurante_referencia_test");
  const videoDir = path.join(root, "ASSETS", "VIDEO");
  const imgDir = path.join(root, "ASSETS", "IMAGES");
  const logoDir = path.join(root, "ASSETS", "LOGOS");
  const media = [
    ...fs.readdirSync(videoDir).map((f) => ({ path: path.join(videoDir, f), kind: "video" })),
    ...fs.readdirSync(imgDir).map((f) => ({ path: path.join(imgDir, f), kind: "photo" })),
  ];
  const logoPath = path.join(logoDir, fs.readdirSync(logoDir)[0]);

  const plan = buildPlan({
    durationSec: 15,
    media,
    logoPath,
    businessName: "Mi Restaurante",
    ctaText: "Ven a probarlo",
    hookText: "Hecho al momento",
  });
  fs.writeFileSync(path.join(root, "CONFIG", "plan.json"), JSON.stringify(plan, null, 2));
  console.log("Plan escrito. Escenas:", plan.scenes.length);

  const engine = new EngineClient();
  // Fuera de Electron: usamos node del sistema (en la app real sera process.execPath + ELECTRON_RUN_AS_NODE)
  engine.connect = async function () {
    const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
    const { StdioClientTransport } = require("@modelcontextprotocol/sdk/client/stdio.js");
    const VENDOR_SERVER = path.join(APP, "vendor", "ae-motion-mcp", "dist", "index.js");
    this.transport = new StdioClientTransport({
      command: "node",
      args: [VENDOR_SERVER],
      env: { ...process.env, AE_MCP_ALLOWED_DIRS: APP },
    });
    this.client = new (require("@modelcontextprotocol/sdk/client/index.js").Client)({ name: "e2e-test", version: "0.0.1" });
    await this.client.connect(this.transport);
  };
  await engine.connect();

  console.log("Abriendo proyecto nuevo (reemplaza el actual en memoria de AE)...");
  const newProjRes = await engine.call("open_project", { new: true, discard_unsaved: true });
  console.log("Nuevo proyecto:", JSON.stringify(newProjRes).slice(0, 200));

  const { compId } = await buildReel(engine, plan, { onProgress: (m) => console.log("[build]", m) });
  console.log("Comp creada:", compId);

  console.log("Guardando proyecto de prueba como .aep...");
  await engine.call("save_project", { path: path.join(root, "PROJECT", "AFTER_EFFECTS", "restaurante_referencia_test.aep"), overwrite: true });

  const outputDir = path.join(root, "OUTPUT", "FINAL");
  const result = await renderReel(engine, {
    compId,
    outputDir,
    baseName: "reel_test",
    onProgress: (m) => console.log("[render]", m),
  });
  console.log("RESULTADO:", JSON.stringify(result, null, 2));

  await engine.disconnect();
}

main().catch((e) => {
  console.error("FALLO:", e);
  process.exit(1);
});
