# Recuperación completa de Island Creative Studio

Cómo reconstruir el software desde este repositorio en un Mac o un PC con Windows nuevos.

## Qué hay en el repositorio

| Carpeta | Contenido |
|---|---|
| `app/electron/` | Proceso principal de la app: conexión con After Effects, receta del reel, motor de texto, render y gestión de proyectos |
| `app/renderer/` | Interfaz (HTML, CSS y JavaScript) |
| `app/build/` | Iconos de la app (`icon.icns` para macOS, `icon.ico` para Windows) |
| `app/package.json` y `app/package-lock.json` | Dependencias exactas y configuración de los instaladores (electron-builder) |
| `docs/` | Arquitectura y notas técnicas |
| `scripts/` | Descarga y compilación del motor de After Effects (ae-motion) |
| `assets/` | Banner y logo |

No están en el repositorio (se regeneran): `node_modules/`, `app/vendor/` (motor ae-motion, se descarga con el script), `app/release/` (instaladores). Los vídeos y fotos de los clientes no van aquí: guárdalos en el disco externo y en una segunda copia.

## Copia completa cifrada

En `backup/` está la copia completa del proyecto (documentos internos y motor incluidos), cifrada. Para abrirla, sigue `backup/LEEME.md` (necesitas la contraseña del propietario). Si la usas, ya tienes el motor y puedes saltarte el paso 3.

## 1. Instalar lo necesario

- **Git**: macOS lo trae con las herramientas de Xcode (`xcode-select --install`); en Windows, desde git-scm.com.
- **Node.js 22.18 o superior** (versión LTS) desde nodejs.org.
- **Adobe After Effects** 2022 o posterior, con tu cuenta de Adobe.

## 2. Descargar el código

```bash
git clone https://github.com/maximiliano-olmos-developer/islandcreativestudio.git
cd islandcreativestudio
```

## 3. Descargar el motor de After Effects (ae-motion v2.27.2)

macOS:
```bash
bash scripts/fetch-ae-motion.sh
```

Windows (PowerShell):
```powershell
powershell -ExecutionPolicy Bypass -File scripts\fetch-ae-motion.ps1
```

## 4. Instalar dependencias y abrir la app

```bash
cd app
npm ci
npm start
```

## 5. Generar los instaladores

- macOS (Apple Silicon): `npm run package:mac` → `app/release/mac-arm64/Island Creative Studio.app`
- Windows (x64): `npm run package:win` → `app/release/Island Creative Studio Setup <versión>.exe`

## 6. Primer uso

1. Abre After Effects.
2. Abre Island Creative Studio y pulsa **Conectar After Effects**. La app instala su panel y activa los permisos.
3. Si te lo pide, en After Effects activa **Ajustes → Scripts y expresiones → "Permitir que los scripts escriban archivos y accedan a la red"**, reinicia After Effects y abre **Ventana → Extensiones → AE Motion MCP**.
4. Crea un proyecto, añade tus archivos y pulsa **Generar reel**.

Contacto: hola@islandcrew.es
