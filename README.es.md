<p align="center">
  <img src="assets/banner/island-creative-studio-banner.jpg" alt="Island Creative Studio — De tus archivos al vídeo terminado" width="100%">
</p>

<h1 align="center">ISLAND CREATIVE STUDIO</h1>

<p align="center">
  <b>De tus archivos al vídeo terminado, sin montar a mano.</b><br>
  Un estudio de producción de vídeo de escritorio que convierte tus fotos y vídeos en Reels terminados,<br>
  manejando Adobe After Effects por ti.
</p>

<p align="center">
  <img alt="Descarga gratis" src="https://img.shields.io/badge/descarga-gratis-FFB52E?style=for-the-badge">
  <img alt="macOS" src="https://img.shields.io/badge/macOS-Apple%20Silicon-00D9FF?style=for-the-badge">
  <img alt="Windows" src="https://img.shields.io/badge/Windows-10%20%2F%2011-873DFF?style=for-the-badge">
  <img alt="Licencia" src="https://img.shields.io/badge/licencia-uso%20libre-FF6B47?style=for-the-badge">
</p>

<p align="center">
  <a href="#-qué-hace">Qué hace</a> ·
  <a href="#-cómo-funciona">Cómo funciona</a> ·
  <a href="#-dentro-del-estudio">Funciones</a> ·
  <a href="#️-descarga">Descarga</a> ·
  <a href="#-requisitos">Requisitos</a> ·
  <a href="#-licencia">Licencia</a> ·
  <a href="README.md">🇬🇧 English</a>
</p>

---

## 🎬 Qué hace

Island Creative Studio es una aplicación de escritorio para quien hace vídeos promocionales cortos: restaurantes, tiendas, creadores y agencias. Añades tus fotos, vídeos, logo y música, y la app monta el vídeo **dentro de tu propio After Effects**, lo renderiza y te entrega un vídeo vertical listo para Instagram, TikTok o YouTube Shorts.

Sin pelearte con la línea de tiempo, sin scripts y sin Terminal. Todo desde la app.

## ⚡ Cómo funciona

```mermaid
flowchart LR
    A[📁 Tus fotos, vídeos,<br>logo y música] --> B[🧩 Island Creative Studio]
    B --> C[🔌 Conectar After Effects<br>con un clic]
    C --> D[🎞️ Montaje automático<br>del Reel]
    D --> E[🚀 Render]
    E --> F[📱 MP4 terminado<br>1080×1920]
    F --> G[📤 YouTube<br>al momento o programado]
```

1. **Conecta After Effects**: la app encuentra tu instalación, prepara su panel y hace una prueba real.
2. **Crea un proyecto** y añade tus archivos (arrastrando o con el selector). Tus originales se copian y nunca se modifican.
3. **Rellena lo básico**: nombre del negocio, texto de gancho, llamada a la acción y duración.
4. **Genera el Reel**: la app lo monta, lo anima y lo renderiza en After Effects.
5. **Publica**: súbelo a YouTube al momento o prográmalo.

## ✨ Dentro del estudio

<table>
<tr>
<td width="50%" valign="top">

### 🎞️ Reels automáticos
Añade tus archivos y recibe un montaje vertical terminado: gancho, ritmo, plano principal y cierre con tu marca, construido plano a plano en After Effects.

### 🔌 Conexión con After Effects en un clic
La app encuentra tu instalación, prepara su panel y hace una prueba de conexión real. Sin scripts ni ajustes que buscar.

### 🎨 Efectos y corrección de color
Looks de producción, glow, grano de película, viñeta, desenfoque de movimiento y transiciones, activados y ajustados desde la app.

</td>
<td width="50%" valign="top">

### 🔠 Tipografía en movimiento
Títulos cinematográficos que se quedan centrados, dentro de las zonas seguras y en pantalla el tiempo justo para leerlos.

### 📤 Publicación en YouTube
Conecta tu canal y sube el vídeo al momento o prográmalo, con título, descripción y miniatura.

### 🚀 Render y exportación
MP4 a 1080×1920 para Reels, TikTok y Shorts, ordenado por cliente y proyecto.

</td>
</tr>
</table>

## ⬇️ Descarga

<p align="center">
  <a href="https://github.com/MAXIMILIANOGROSS/islandcreativestudio/releases/download/v0.1.0/Island-Creative-Studio-mac-arm64.zip"><img alt="Descargar para macOS" src="https://img.shields.io/badge/Descargar%20para-macOS%20(Apple%20Silicon)-00D9FF?style=for-the-badge"></a>
  <a href="https://github.com/MAXIMILIANOGROSS/islandcreativestudio/releases/download/v0.1.0/Island.Creative.Studio.Setup.0.1.0.exe"><img alt="Descargar para Windows" src="https://img.shields.io/badge/Descargar%20para-Windows%2010%2F11-873DFF?style=for-the-badge"></a>
</p>

Island Creative Studio es **gratis**. Descarga los instaladores más recientes en la **[página de Releases](https://github.com/MAXIMILIANOGROSS/islandcreativestudio/releases)**:

| Sistema | Archivo | Primera vez que lo abres |
|---|---|---|
| macOS (Apple Silicon) | [Island-Creative-Studio-mac-arm64.zip](https://github.com/MAXIMILIANOGROSS/islandcreativestudio/releases/download/v0.1.0/Island-Creative-Studio-mac-arm64.zip) | Descomprime y muévelo a Aplicaciones. Si macOS lo bloquea: **Ajustes del Sistema → Privacidad y seguridad → Abrir igualmente** |
| Windows 10/11 (x64) | [Island.Creative.Studio.Setup.0.1.0.exe](https://github.com/MAXIMILIANOGROSS/islandcreativestudio/releases/download/v0.1.0/Island.Creative.Studio.Setup.0.1.0.exe) | Si aparece SmartScreen: **Más información** → **Ejecutar de todas formas** |

¿Prefieres compilarlo tú? Sigue [RECUPERACION.md](RECUPERACION.md).

## 🧰 Requisitos

- **Adobe After Effects** (2022 o posterior), instalado y con licencia por tu cuenta.
- macOS (Apple Silicon) o Windows 10/11.
- No necesitas suscripción de IA. La IA es opcional: sin IA, con un modelo local gratuito o con tu propio proveedor.

## 🔒 Privacidad

Todo en local. Tus archivos y proyectos se quedan en tu ordenador. La app no tiene telemetría ni analítica. Los vídeos solo salen de tu ordenador cuando los publicas en tu propio canal de YouTube.

## 🧑‍💻 Código fuente

El código completo de la app está en [`app/`](app/). Para reconstruirlo desde cero en un Mac o PC nuevo, sigue [RECUPERACION.md](RECUPERACION.md).

## 📬 Contacto

Dudas, acceso anticipado o colaboraciones: **hola@islandcrew.es**

## ⚖️ Licencia

Descarga y uso gratis, para proyectos personales y comerciales. © 2026 Maximiliano Olmos Sánchez para Island Crew Marketing. Consulta [LICENSE](LICENSE).

<sub>Adobe y After Effects son marcas comerciales o marcas registradas de Adobe en Estados Unidos y/o en otros países. Island Creative Studio es un producto independiente y no está afiliado, patrocinado ni respaldado por Adobe. macOS y Windows son marcas de sus respectivos propietarios.</sub>

<p align="center"><img src="assets/branding/island-creative-studio-logo.png" alt="Logo de Island Creative Studio" width="220"></p>

<p align="center"><b>Hecho en Canarias 🌴</b></p>
