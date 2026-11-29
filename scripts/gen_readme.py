M='https://github.com/maximiliano-olmos-developer/islandcreativestudio/releases/download/v0.1.0/Island-Creative-Studio-mac-arm64.zip'
W='https://github.com/maximiliano-olmos-developer/islandcreativestudio/releases/download/v0.1.0/Island.Creative.Studio.Setup.0.1.0.exe'
R='https://github.com/maximiliano-olmos-developer/islandcreativestudio/releases'
def b(label,msg,col,logo=None):
    import urllib.parse as u
    s=f'https://img.shields.io/badge/{u.quote(label,safe="")}-{u.quote(msg,safe="")}-{col}?style=for-the-badge&labelColor=07132D'
    if logo: s+=f'&logo={logo}&logoColor=white'
    return s
L={
'en':dict(lang='en',other='README.es.md',otherlabel='Español',me='English',
 tagline='From raw media to finished video. Faster.',
 sub='A desktop video production studio that turns your photos and footage into finished Reels — and drives Adobe After Effects for you.',
 quote='No timeline wrangling. No scripts. No terminal. One window.',
 nav=[('features','#-inside-the-studio'),('workflow','#-workflow'),('download','#-download'),('architecture','#-architecture'),('stack','#-tech-stack'),('license','#-license')],
 dl_mac='Download for macOS',dl_win='Download for Windows',
 s1='''Island Creative Studio is built for people who make short promotional videos — restaurants, shops, creators and agencies. Drop in your photos, clips, logo and music; the app builds the edit **inside your own copy of Adobe After Effects**, renders it and hands you a vertical video ready for Instagram, TikTok or YouTube Shorts.''',
 steps=['**Connect After Effects** — one click: detect, install panel, enable permissions, real test.','**Create a project** and add media (drag & drop or file picker). Originals are copied, never modified.','**Fill in the essentials** — business name, hook, call to action, duration. Or let AI fill them.','**Generate the Reel** — assembled, animated and rendered in After Effects.','**Publish** — upload to YouTube now or schedule it.'],
 dltable=('| System | File | First launch |\n|---|---|---|\n'
  f'| 🍎 macOS (Apple Silicon) | [Island-Creative-Studio-mac-arm64.zip]({M}) | Unzip and move to Applications. If macOS blocks it: **System Settings → Privacy & Security → Open Anyway** |\n'
  f'| 🪟 Windows 10/11 (x64) | [Island.Creative.Studio.Setup.0.1.0.exe]({W}) | If SmartScreen appears: **More info → Run anyway** |'),
 req='**Requirements:** Adobe After Effects 2022 or later (installed and licensed separately) · macOS on Apple Silicon or Windows 10/11 · no AI subscription needed.',
 allrel=f'All versions: **[Releases]({R})**',
 archtxt='The app never touches After Effects blindly: every action goes through an allowlisted engine and is verified by reading it back from the composition and rendering a frame.',
 arch_details=[('🧩 App layers','`renderer/` UI → `preload.cjs` secure IPC → `main.cjs` orchestrator → `engine-client.cjs` → bundled automation engine (stdio JSON-RPC) → local bridge `127.0.0.1` → panel inside After Effects → composition → `aerender` → MP4.'),
               ('🎞️ Reel recipe 9:16','Deterministic recipe (`recipe-restaurant-9x16.cjs`): hook ≈10 %, rhythmic body ≈55 %, hero shot ≈18 %, closing echo ≈8 %, branded end card ≈15 %. One global grade layer, safe zones for Reels/TikTok UI, no AI required.'),
               ('🔠 Text engine','`text-engine.cjs` + `text-qa.cjs`: real bounding boxes, safe-zone checks and minimum reading time per title, verified on rendered frames.'),
               ('🔒 Privacy & safety','Local-first. No telemetry, no analytics. Originals are never modified. Media only leaves your computer when you publish to your own channel.')],
 stacktxt='',
 src='''```text
islandcreativestudio/
├── app/
│   ├── electron/     main process · AE bridge · reel recipe · text engine · render
│   ├── renderer/     user interface
│   ├── build/        app icons (.icns · .ico)
│   └── package.json  dependencies + installer config (electron-builder)
├── docs/             architecture and technical notes
├── scripts/          fetch & build the After Effects automation engine
├── backup/           encrypted full backup (owner only)
└── RECUPERACION.md   rebuild everything on a new Mac or PC
```''',
 srctxt='Rebuild from scratch: `scripts/fetch-ae-motion` → `npm ci` → `npm start` → `npm run package:mac` / `package:win`. Full guide in **[RECUPERACION.md](RECUPERACION.md)** (Spanish).',
 lic='Free to download and use, for personal and commercial projects. Videos you create are 100 % yours — no watermark. © 2026 [Maximiliano Olmos Sánchez](https://www.linkedin.com/in/maximiliano-olmos-sanchez/) para Island Crew Marketing. See [LICENSE](LICENSE).',
 legal='Adobe and After Effects are either registered trademarks or trademarks of Adobe in the United States and/or other countries. Island Creative Studio is an independent product and is not affiliated with, sponsored or endorsed by Adobe. macOS and Windows are trademarks of their respective owners.',
 contact='Created by **[Maximiliano Olmos Sánchez](https://www.linkedin.com/in/maximiliano-olmos-sanchez/)**<br>Contact · partnerships · press: **hola@islandcrew.es**', made='Made in the Canary Islands 🌴',
 det='Show details'),
'es':dict(lang='es',other='README.md',otherlabel='English',me='Español',
 tagline='De tus archivos al vídeo terminado. Más rápido.',
 sub='Un estudio de producción de vídeo de escritorio que convierte tus fotos y vídeos en Reels terminados, manejando Adobe After Effects por ti.',
 quote='Sin pelearte con la línea de tiempo. Sin scripts. Sin Terminal. Una sola ventana.',
 nav=[('funciones','#-dentro-del-estudio'),('flujo','#-flujo'),('descarga','#-descarga'),('arquitectura','#-arquitectura'),('tecnologia','#-tecnología'),('licencia','#-licencia')],
 dl_mac='Descargar para macOS',dl_win='Descargar para Windows',
 s1='''Island Creative Studio está pensado para quien hace vídeos promocionales cortos: restaurantes, tiendas, creadores y agencias. Añades tus fotos, vídeos, logo y música, y la app monta el vídeo **dentro de tu propio After Effects**, lo renderiza y te entrega un vídeo vertical listo para Instagram, TikTok o YouTube Shorts.''',
 steps=['**Conecta After Effects**: un clic para detectarlo, instalar el panel, activar permisos y hacer una prueba real.','**Crea un proyecto** y añade tus archivos (arrastrando o con el selector). Los originales se copian y nunca se tocan.','**Rellena lo básico**: negocio, gancho, llamada a la acción y duración. O deja que lo rellene la IA.','**Genera el Reel**: montado, animado y renderizado en After Effects.','**Publica**: súbelo a YouTube al momento o prográmalo.'],
 dltable=('| Sistema | Archivo | Primera vez |\n|---|---|---|\n'
  f'| 🍎 macOS (Apple Silicon) | [Island-Creative-Studio-mac-arm64.zip]({M}) | Descomprime y muévelo a Aplicaciones. Si macOS lo bloquea: **Ajustes del Sistema → Privacidad y seguridad → Abrir igualmente** |\n'
  f'| 🪟 Windows 10/11 (x64) | [Island.Creative.Studio.Setup.0.1.0.exe]({W}) | Si aparece SmartScreen: **Más información → Ejecutar de todas formas** |'),
 req='**Requisitos:** Adobe After Effects 2022 o posterior (instalado y con licencia por tu cuenta) · macOS con Apple Silicon o Windows 10/11 · sin suscripción de IA.',
 allrel=f'Todas las versiones: **[Releases]({R})**',
 archtxt='La app nunca toca After Effects a ciegas: cada acción pasa por un motor con lista blanca de operaciones y se verifica leyéndola de vuelta en la composición y renderizando un fotograma.',
 arch_details=[('🧩 Capas de la app','Interfaz `renderer/` → IPC seguro `preload.cjs` → orquestador `main.cjs` → `engine-client.cjs` → motor de automatización incluido (JSON-RPC por stdio) → puente local `127.0.0.1` → panel dentro de After Effects → composición → `aerender` → MP4.'),
               ('🎞️ Receta del Reel 9:16','Receta determinista (`recipe-restaurant-9x16.cjs`): gancho ≈10 %, cuerpo rítmico ≈55 %, plano principal ≈18 %, eco de cierre ≈8 %, tarjeta final con marca ≈15 %. Una sola capa de color global, zonas seguras para la interfaz de Reels/TikTok y sin necesidad de IA.'),
               ('🔠 Motor de texto','`text-engine.cjs` + `text-qa.cjs`: caja real del texto, comprobación de zonas seguras y tiempo mínimo de lectura por título, verificado sobre fotogramas renderizados.'),
               ('🔒 Privacidad y seguridad','Todo en local. Sin telemetría ni analítica. Los originales nunca se modifican. Los vídeos solo salen de tu ordenador cuando los publicas en tu propio canal.')],
 src='''```text
islandcreativestudio/
├── app/
│   ├── electron/     proceso principal · puente AE · receta · texto · render
│   ├── renderer/     interfaz
│   ├── build/        iconos (.icns · .ico)
│   └── package.json  dependencias + configuración de instaladores
├── docs/             arquitectura y notas técnicas
├── scripts/          descarga y compila el motor de automatización de After Effects
├── backup/           copia completa cifrada (solo el propietario)
└── RECUPERACION.md   reconstruir todo en un Mac o PC nuevo
```''',
 srctxt='Reconstruir desde cero: `scripts/fetch-ae-motion` → `npm ci` → `npm start` → `npm run package:mac` / `package:win`. Guía completa en **[RECUPERACION.md](RECUPERACION.md)**.',
 lic='Descarga y uso gratis, también para proyectos comerciales. Los vídeos que crees son 100 % tuyos, sin marca de agua. © 2026 [Maximiliano Olmos Sánchez](https://www.linkedin.com/in/maximiliano-olmos-sanchez/) para Island Crew Marketing. Consulta [LICENSE](LICENSE).',
 legal='Adobe y After Effects son marcas comerciales o marcas registradas de Adobe en Estados Unidos y/o en otros países. Island Creative Studio es un producto independiente y no está afiliado, patrocinado ni respaldado por Adobe. macOS y Windows son marcas de sus respectivos propietarios.',
 contact='Creado por **[Maximiliano Olmos Sánchez](https://www.linkedin.com/in/maximiliano-olmos-sanchez/)**<br>Contacto · colaboraciones · prensa: **hola@islandcrew.es**', made='Hecho en Canarias 🌴',
 det='Ver detalles'),
}
STACK=[('Electron','45','47848F','electron'),('Node.js','22+','339933','nodedotjs'),('JavaScript','ES2023','F7DF1E','javascript'),('ExtendScript','CEP panel','873DFF',None),('electron--builder','installers','00D9FF',None),('FFmpeg','optional','FF6B47','ffmpeg'),('macOS','Apple Silicon','FFB52E','apple'),('Windows','10 / 11','00D9FF',None)]
SEC={'en':['#-what-it-does','#-inside-the-studio','#-screenshots','#-workflow','#-download','#-architecture','#-tech-stack','#-source--recovery','#-license'],
     'es':['#-qué-hace','#-dentro-del-estudio','#-capturas','#-flujo','#-descarga','#-arquitectura','#-tecnología','#-código-y-recuperación','#-licencia']}
TITLES={'en':['What it does','Inside the studio','Screenshots','Workflow','Download','Architecture','Tech stack','Source & recovery','License'],
        'es':['Qué hace','Dentro del estudio','Capturas','Flujo','Descarga','Arquitectura','Tecnología','Código y recuperación','Licencia']}
def _cell(f,c): return f'<td width="50%"><img src="assets/screenshots/{f}.jpg" alt="{c}"><br><sub><b>{c}</b></sub></td>'
GAL={'en':'<table>\n<tr>'+_cell('app-es-inicio','Home in Spanish: banner and After Effects bridge')+_cell('app-en-inicio','The same screen in English (ES | EN switch)')+'</tr>\n<tr>'+_cell('app-en-archivos','Add media: photos, videos, logo and music; reel details with AI')+_cell('app-en-vista-previa','Preview the rendered reel and publish to YouTube')+'</tr>\n<tr>'+_cell('app-en-publicar','Upload settings: description, tags, privacy, thumbnail')+'<td width="50%"></td></tr>\n</table>\n',
     'es':'<table>\n<tr>'+_cell('app-es-inicio','Inicio en español: banner y puente con After Effects')+_cell('app-en-inicio','La misma pantalla en inglés (selector ES | EN)')+'</tr>\n<tr>'+_cell('app-en-archivos','Añadir archivos: fotos, vídeos, logo y música; datos del reel con IA')+_cell('app-en-vista-previa','Vista previa del reel renderizado y publicación en YouTube')+'</tr>\n<tr>'+_cell('app-en-publicar','Datos de subida: descripción, etiquetas, privacidad y miniatura')+'<td width="50%"></td></tr>\n</table>\n'}
def build(k):
    d=L[k]; o=[]
    a=lambda x:o.append(x)
    a('<div align="center">\n')
    a(f'<p>🌐 <a href="README.md"><img src="https://img.shields.io/badge/English-{"00D9FF" if k=="en" else "161B22"}?style=flat-square&labelColor=07132D" alt="English"></a> <a href="README.es.md"><img src="https://img.shields.io/badge/Espa%C3%B1ol-{"00D9FF" if k=="es" else "161B22"}?style=flat-square&labelColor=07132D" alt="Español"></a></p>\n')
    a('<img src="assets/banner/island-creative-studio-banner.jpg" alt="Island Creative Studio" width="100%">\n')
    a(' '.join(f'<a href="{h}"><img src="assets/ui/nav-{n}.svg" alt="{n.upper()}" height="44"></a>' for n,h in d['nav'])+'\n')
    a(f'<h3>{d["tagline"]}</h3>\n\n{d["sub"]}\n\n<sub><i>{d["quote"]}</i></sub>\n')
    a(f'<br><br>\n<a href="{M}"><img src="{b(d["dl_mac"],"Apple Silicon","00D9FF","apple")}" alt="{d["dl_mac"]}"></a>&nbsp;<a href="{W}"><img src="{b(d["dl_win"],"10 / 11","873DFF")}" alt="{d["dl_win"]}"></a>\n')
    a(f'<br><br>\n<img src="assets/ui/ticker-{k}.svg" alt="status" width="100%">\n<img src="assets/ui/pulse.svg" alt="" width="100%">\n\n</div>\n')
    def sec(i): 
        a(f'\n<a id="{SEC[k][i][2:]}"></a>\n## {"🎬✨⚡⬇️🧩🛠️🧑‍💻⚖️".split()[0] if False else ""}'.rstrip()) 
    icons=['🎬','✨','📸','⚡','📥','🧩','🔧','💾','📜']
    for i in range(8):
        pass
    # sections
    def H(i): a(f'\n<img src="assets/ui/section-{k}-{i+1}.svg" alt="{TITLES[k][i]}" width="100%">\n\n## {icons[i]} {TITLES[k][i]}\n')
    H(0); a(d['s1']+'\n\n<img src="assets/ui/stats-'+k+'.svg" alt="stats" width="100%">\n')
    H(1); a('<table>\n<tr><td width="50%"><img src="assets/ui/feature-'+k+'-1.svg" width="100%"></td><td width="50%"><img src="assets/ui/feature-'+k+'-2.svg" width="100%"></td></tr>\n<tr><td><img src="assets/ui/feature-'+k+'-3.svg" width="100%"></td><td><img src="assets/ui/feature-'+k+'-4.svg" width="100%"></td></tr>\n<tr><td><img src="assets/ui/feature-'+k+'-5.svg" width="100%"></td><td><img src="assets/ui/feature-'+k+'-6.svg" width="100%"></td></tr>\n</table>\n')
    H(2); a(GAL[k])
    H(3); a(f'<img src="assets/ui/pipeline-{k}.svg" alt="pipeline" width="100%">\n\n'+'\n'.join(f'{n+1}. {s}' for n,s in enumerate(d['steps']))+'\n')
    H(4); a(f'<p align="center"><a href="{M}"><img src="{b(d["dl_mac"],"Apple Silicon","00D9FF","apple")}"></a>&nbsp;<a href="{W}"><img src="{b(d["dl_win"],"10 / 11","873DFF")}"></a></p>\n\n{d["dltable"]}\n\n{d["req"]}<br>{d["allrel"]}\n')
    H(5); a(d['archtxt']+'\n\n```mermaid\nflowchart LR\n    U([👤 User]) --> UI[🖥️ Island Creative Studio<br>Electron app]\n    UI --> REC[🎞️ Reel recipe<br>+ text engine]\n    REC --> ENG[⚙️ Automation engine<br>allowlisted operations]\n    ENG -->|local bridge 127.0.0.1| PANEL[🧩 Panel in<br>After Effects]\n    PANEL --> COMP[🎬 Composition<br>layers · FX · titles]\n    COMP --> RENDER[🚀 aerender]\n    RENDER --> MP4[📱 MP4 1080×1920]\n    MP4 --> QA{✅ Frame QA}\n    QA --> YT[📤 YouTube]\n```\n')
    for t,body in d['arch_details']: a(f'<details>\n<summary><b>{t}</b></summary>\n<br>\n\n{body}\n\n</details>\n')
    H(6); a('<p align="center">\n'+'\n'.join(f'<img src="{b(n,m,c,l)}" alt="{n}">' for n,m,c,l in STACK)+'\n</p>\n')
    H(7); a(d['src']+'\n\n'+d['srctxt']+'\n')
    H(8); a(d['lic']+f'\n\n<sub>{d["legal"]}</sub>\n')
    a(f'\n<img src="assets/ui/pulse.svg" alt="" width="100%">\n\n<div align="center">\n\n<img src="assets/branding/island-creative-studio-logo.png" alt="Island Creative Studio" width="200">\n\n{d["contact"]}<br>\n<b>{d["made"]}</b>\n\n</div>\n')
    return ''.join(o)
import os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
sys.path.insert(0, 'scripts')
from readme_tr import TR, TITLES_TR, GAL_TR, MER_TR
def slug(t): return '#'+re.sub(r'[^\w\- ]','',t.lower()).replace(' ','-')
_IC=['🎬','✨','📸','⚡','📥','🧩','🔧','💾','📜']
_shots=['app-es-inicio','app-en-inicio','app-en-archivos','app-en-vista-previa','app-en-publicar']
for k,d in TR.items():
    L[k]={**L['en'],**d,'other':'README.md','otherlabel':'English'}
    TITLES[k]=TITLES_TR[k]
    L[k]['nav']=[(f'{k}-{n+1}',slug(f'{_IC[j]} {TITLES[k][j]}')) for n,j in enumerate([1,3,4,5,6,8])]
    c=[_cell(f,t) for f,t in zip(_shots,GAL_TR[k])]
    GAL[k]='<table>\n<tr>'+c[0]+c[1]+'</tr>\n<tr>'+c[2]+c[3]+'</tr>\n<tr>'+c[4]+'<td width="50%"></td></tr>\n</table>\n'
open('README.md','w').write(build('en'))
s=build('es').replace('U([👤 User])','U([👤 Usuario])').replace('Reel recipe<br>+ text engine','Receta del reel<br>+ motor de texto').replace('Automation engine<br>allowlisted operations','Motor de automatización<br>operaciones permitidas').replace('local bridge 127.0.0.1','puente local 127.0.0.1').replace('Panel in<br>After Effects','Panel en<br>After Effects').replace('Composition<br>layers · FX · titles','Composición<br>capas · FX · títulos').replace('Frame QA','Control de fotogramas')
open('README.es.md','w').write(s)
for k in TR:
    s=build(k)
    for a,b2 in MER_TR[k].items(): s=s.replace(a,b2)
    open(f'README.{k}.md','w').write(s)
