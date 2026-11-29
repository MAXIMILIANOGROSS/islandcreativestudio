// Puente seguro entre el renderer (HTML/JS sin Node) y el proceso principal. contextIsolation
// activo: el renderer solo ve lo que se expone aquí explícitamente, nunca ipcRenderer en crudo.
"use strict";

const { contextBridge, ipcRenderer, webUtils } = require("electron");
const path = require("node:path");

function onProgress(channel, callback) {
  const listener = (_event, msg) => callback(msg);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld("islandAPI", {
  // Resuelve la ruta real en disco de un File soltado en una zona de arrastrar (dragover/drop).
  getPathForFile: (file) => webUtils.getPathForFile(file),

  ae: {
    connect: (onProgressCb) => {
      const off = onProgress("ae:connect:progress", onProgressCb ?? (() => {}));
      return ipcRenderer.invoke("ae:connect").finally(off);
    },
  },

  project: {
    defaultBaseDir: () => ipcRenderer.invoke("project:defaultBaseDir"),
    chooseBaseDir: () => ipcRenderer.invoke("project:chooseBaseDir"),
    create: (baseDir, projectName) => ipcRenderer.invoke("project:create", { baseDir, projectName }),
    addMedia: (projectRoot, sourcePath, slot, onProgressCb) => {
      const off = onProgress("media:copyProgress", (msg) => {
        if (msg.sourcePath === sourcePath) (onProgressCb ?? (() => {}))(msg.percent);
      });
      return ipcRenderer.invoke("project:addMedia", { projectRoot, sourcePath, slot }).finally(off);
    },
    removeMedia: (projectPath) => ipcRenderer.invoke("project:removeMedia", { projectPath }),
    generate: (payload, onProgressCb) => {
      const off = onProgress("generate:progress", onProgressCb ?? (() => {}));
      return ipcRenderer.invoke("project:generate", payload).finally(off);
    },
  },

  media: {
    pickFiles: (slot) => ipcRenderer.invoke("media:pickFiles", slot),
    pickFolder: () => ipcRenderer.invoke("media:pickFolder"),
  },

  youtube: {
    status: () => ipcRenderer.invoke("youtube:status"),
    categories: () => ipcRenderer.invoke("youtube:categories"),
    chooseClientFile: () => ipcRenderer.invoke("youtube:chooseClientFile"),
    connect: (onProgressCb) => {
      const off = onProgress("youtube:connect:progress", onProgressCb ?? (() => {}));
      return ipcRenderer.invoke("youtube:connect").finally(off);
    },
    disconnect: () => ipcRenderer.invoke("youtube:disconnect"),
    chooseThumbnail: () => ipcRenderer.invoke("youtube:chooseThumbnail"),
    upload: (payload, onProgressCb) => {
      const off = onProgress("youtube:upload:progress", onProgressCb ?? (() => {}));
      return ipcRenderer.invoke("youtube:upload", payload).finally(off);
    },
    uploadsToday: () => ipcRenderer.invoke("youtube:uploadsToday"),
  },

  textStudio: {
    styles: () => ipcRenderer.invoke("text:styles"),
    center: () => ipcRenderer.invoke("text:center"),
    lock: () => ipcRenderer.invoke("text:lock"),
    autoLayout: () => ipcRenderer.invoke("text:autoLayout"),
  },

  shellUtil: {
    revealInFinder: (targetPath) => ipcRenderer.invoke("shell:revealInFinder", targetPath),
    fileUrl: (targetPath) => ipcRenderer.invoke("shell:fileUrl", targetPath),
    // path.basename real (no partir por "/" a mano): en Windows las rutas usan "\", partir por "/"
    // deja el nombre de archivo con la ruta entera delante.
    basename: (targetPath) => path.basename(targetPath),
  },
});
