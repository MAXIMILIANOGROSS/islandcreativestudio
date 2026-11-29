import os, html
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets','ui')
MID='#07132D'; CY='#00D9FF'; VI='#873DFF'; SU='#FFB52E'; CO='#FF6B47'; INK='#E8F1FF'
FONT="font-family=\"'JetBrains Mono','SF Mono',Menlo,Consolas,monospace\""
DEFS=f'''<defs>
<linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="{CY}"/><stop offset=".55" stop-color="{VI}"/><stop offset="1" stop-color="{SU}"/></linearGradient>
<linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1B3F"/><stop offset="1" stop-color="{MID}"/></linearGradient>
<pattern id="px" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="1" height="1" fill="{CY}" opacity=".18"/></pattern>
<filter id="glow" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>'''
def w(name,s): open(os.path.join(OUT,name),'w').write(s)
def e(t): return html.escape(t)

# NAV buttons
for key,label,col in [('features','FEATURES',CY),('workflow','WORKFLOW',VI),('download','DOWNLOAD',SU),('architecture','ARCHITECTURE',CY),('stack','TECH STACK',VI),('license','LICENSE',CO),
                      ('funciones','FUNCIONES',CY),('flujo','FLUJO',VI),('descarga','DESCARGA',SU),('arquitectura','ARQUITECTURA',CY),('tecnologia','TECNOLOGÍA',VI),('licencia','LICENCIA',CO)]:
    wd=40+len(label)*13
    w(f'nav-{key}.svg',f'''<svg xmlns="http://www.w3.org/2000/svg" width="{wd}" height="44" viewBox="0 0 {wd} 44">{DEFS}
<rect x="1.5" y="1.5" width="{wd-3}" height="41" rx="8" fill="url(#bg)" stroke="{col}" stroke-width="2"/>
<rect x="1.5" y="1.5" width="{wd-3}" height="41" rx="8" fill="url(#px)"/>
<rect x="8" y="35" width="{wd-16}" height="2" fill="{col}" opacity=".6"><animate attributeName="opacity" values=".2;.9;.2" dur="2.4s" repeatCount="indefinite"/></rect>
<text x="{wd/2}" y="27" text-anchor="middle" {FONT} font-size="15" font-weight="700" fill="{INK}" letter-spacing="2">{e(label)}</text></svg>''')

# Section headers
def section(fn,num,title,sub):
    w(fn,f'''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="96" viewBox="0 0 1000 96">{DEFS}
<rect width="1000" height="96" rx="12" fill="url(#bg)"/><rect width="1000" height="96" rx="12" fill="url(#px)"/>
<text x="28" y="62" {FONT} font-size="44" font-weight="800" fill="url(#g)" filter="url(#glow)">{num}</text>
<text x="112" y="46" {FONT} font-size="24" font-weight="800" fill="{INK}" letter-spacing="3">{e(title)}</text>
<text x="112" y="72" {FONT} font-size="14" fill="{CY}" opacity=".85">// {e(sub)}</text>
<rect x="112" y="84" width="860" height="2" fill="url(#g)" opacity=".7"/>
<rect x="112" y="82" width="40" height="6" rx="3" fill="{SU}" filter="url(#glow)"><animate attributeName="x" values="112;932;112" dur="6s" repeatCount="indefinite"/></rect>
<circle cx="965" cy="30" r="5" fill="#2BFF88"><animate attributeName="opacity" values="1;.25;1" dur="1.6s" repeatCount="indefinite"/></circle>
</svg>''')
S_EN=[('01','WHAT IT DOES','raw media in, finished reel out'),('02','INSIDE THE STUDIO','six production modules, one window'),('03','SCREENSHOTS','the real app, in Spanish and English'),('04','WORKFLOW','from your folder to your audience'),('05','DOWNLOAD','free for macOS and Windows'),('06','ARCHITECTURE','how the app drives After Effects'),('07','TECH STACK','what it is built with'),('08','SOURCE & RECOVERY','rebuild everything from this repo'),('09','LICENSE','free to use, your content stays yours')]
S_ES=[('01','QUÉ HACE','entran tus archivos, sale el reel terminado'),('02','DENTRO DEL ESTUDIO','seis módulos de producción, una ventana'),('03','CAPTURAS','la app real, en español y en inglés'),('04','FLUJO','de tu carpeta a tu público'),('05','DESCARGA','gratis para macOS y Windows'),('06','ARQUITECTURA','cómo la app maneja After Effects'),('07','TECNOLOGÍA','con qué está construida'),('08','CÓDIGO Y RECUPERACIÓN','reconstruye todo desde este repositorio'),('09','LICENCIA','uso libre, tu contenido es tuyo')]
for i,(n,t,s) in enumerate(S_EN): section(f'section-en-{i+1}.svg',n,t,s)
for i,(n,t,s) in enumerate(S_ES): section(f'section-es-{i+1}.svg',n,t,s)

# pulse divider
w('pulse.svg',f'''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="22" viewBox="0 0 1000 22">{DEFS}
<path d="M0 11 H380 L395 3 L410 19 L425 7 L440 15 L455 11 H1000" fill="none" stroke="url(#g)" stroke-width="2"/>
<circle r="4" fill="{SU}" filter="url(#glow)"><animateMotion dur="4s" repeatCount="indefinite" path="M0 11 H380 L395 3 L410 19 L425 7 L440 15 L455 11 H1000"/></circle></svg>''')

# ticker
def ticker(fn,items):
    txt='   ◆   '.join(items)
    seg=e(txt+'   ◆   ')
    w(fn,f'''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="40" viewBox="0 0 1000 40">{DEFS}
<rect width="1000" height="40" rx="8" fill="url(#bg)" stroke="{CY}" stroke-opacity=".35"/>
<clipPath id="c"><rect x="120" y="0" width="870" height="40"/></clipPath>
<rect x="8" y="8" width="104" height="24" rx="5" fill="{CO}"/><text x="60" y="25" text-anchor="middle" {FONT} font-size="12" font-weight="800" fill="{MID}">LIVE</text>
<g clip-path="url(#c)"><text y="26" {FONT} font-size="14" fill="{INK}">
<tspan x="0">{seg}{seg}</tspan>
<animate attributeName="x" from="130" to="-1900" dur="28s" repeatCount="indefinite"/></text></g></svg>''')
ticker('ticker-en.svg',['v0.1.0 RELEASED','macOS · WINDOWS','AFTER EFFECTS BRIDGE: ONLINE','OUTPUT 1080×1920 · 25 FPS','0 TELEMETRY','PRICE: €0','MADE IN THE CANARY ISLANDS'])
ticker('ticker-es.svg',['v0.1.0 PUBLICADA','macOS · WINDOWS','PUENTE AFTER EFFECTS: ONLINE','SALIDA 1080×1920 · 25 FPS','0 TELEMETRÍA','PRECIO: 0 €','HECHO EN CANARIAS'])

# pipeline
def pipeline(fn,labels,subs):
    n=len(labels); xs=[90+i*(820/(n-1)) for i in range(n)]
    nodes=''
    for i,(x,l,s) in enumerate(zip(xs,labels,subs)):
        col=[CY,VI,SU,CO,CY,SU][i%6]
        nodes+=f'''<g><rect x="{x-62}" y="70" width="124" height="74" rx="10" fill="url(#bg)" stroke="{col}" stroke-width="2"><animate attributeName="stroke-opacity" values=".3;1;.3" dur="{n*0.8}s" begin="{i*0.8}s" repeatCount="indefinite"/></rect>
<text x="{x}" y="100" text-anchor="middle" {FONT} font-size="13" font-weight="800" fill="{INK}">{e(l)}</text>
<text x="{x}" y="122" text-anchor="middle" {FONT} font-size="10.5" fill="{col}">{e(s)}</text>
<text x="{x}" y="58" text-anchor="middle" {FONT} font-size="11" fill="{INK}" opacity=".5">0{i+1}</text></g>'''
    path='M'+' L'.join(f'{x} 107' for x in xs)
    w(fn,f'''<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="190" viewBox="0 0 1000 190">{DEFS}
<rect width="1000" height="190" rx="14" fill="url(#bg)"/><rect width="1000" height="190" rx="14" fill="url(#px)"/>
<path d="{path}" stroke="{CY}" stroke-opacity=".8" stroke-width="3" stroke-dasharray="6 6" fill="none"><animate attributeName="stroke-dashoffset" from="24" to="0" dur="1s" repeatCount="indefinite"/></path>
{nodes}
<circle r="6" fill="{SU}" filter="url(#glow)"><animateMotion dur="{n*0.8}s" repeatCount="indefinite" path="{path}"/></circle>
<text x="500" y="172" text-anchor="middle" {FONT} font-size="11" fill="{INK}" opacity=".55">{e(subs[-1] and '')}</text></svg>''')
pipeline('pipeline-en.svg',['IMPORT','ANALYZE','ASSEMBLE','FX + TEXT','RENDER','PUBLISH'],['photos · clips','recipe 9:16','After Effects','looks · titles','MP4 1080×1920','YouTube'])
pipeline('pipeline-es.svg',['IMPORTAR','ANALIZAR','MONTAR','FX + TEXTO','RENDER','PUBLICAR'],['fotos · vídeos','receta 9:16','After Effects','looks · títulos','MP4 1080×1920','YouTube'])

# stats
def stats(fn,cards):
    g=''
    for i,(big,small,col) in enumerate(cards):
        x=10+i*247
        g+=f'''<rect x="{x}" y="10" width="233" height="110" rx="12" fill="url(#bg)" stroke="{col}" stroke-width="2"/>
<rect x="{x}" y="10" width="233" height="110" rx="12" fill="url(#px)"/>
<text x="{x+116}" y="66" text-anchor="middle" {FONT} font-size="32" font-weight="800" fill="{col}" filter="url(#glow)">{e(big)}</text>
<text x="{x+116}" y="96" text-anchor="middle" {FONT} font-size="12" fill="{INK}" letter-spacing="1.5">{e(small)}</text>'''
    w(fn,f'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="130" viewBox="0 0 1000 130">{DEFS}{g}</svg>')
stats('stats-en.svg',[('€0','PRICE',SU),('2','PLATFORMS',CY),('1080×1920','REEL OUTPUT',VI),('0','TELEMETRY',CO)])
stats('stats-es.svg',[('0 €','PRECIO',SU),('2','PLATAFORMAS',CY),('1080×1920','SALIDA DEL REEL',VI),('0','TELEMETRÍA',CO)])

# feature cards with pixel icons
ICONS={
'reel':[ "XX..XX..XX","XXXXXXXXXX","..........","XXXXXXXXXX","X........X","X..X.....X","X..XXX...X","X..XXXXX.X","X..XXX...X","XXXXXXXXXX"],
'plug':[ "..X....X..","..X....X..",".XXXXXXXX.",".X......X.",".X......X.","..X....X..","...XXXX...","....XX....","....XX....","....XX...."],
'fx':  [ "....X.....","...XXX....","XXXXXXXXX.",".XXXXXXX..","..XXXXX...",".XXX.XXX..",".XX...XX..","X.......X.","..........",".........."],
'text':[ "XXXXXXXXXX","XXXXXXXXXX","....XX....","....XX....","....XX....","....XX....","....XX....","....XX....","...XXXX...",".........."],
'up':  [ "....XX....","...XXXX...","..XXXXXX..",".XX.XX.XX.","....XX....","....XX....","....XX....","X...XX...X","X........X","XXXXXXXXXX"],
'out': [ "XXXXXXXX..","X......XX.","X..XX..X.X","X..XXX.XXX","X..XX....X","X........X","X.XXXXXX.X","X........X","X........X","XXXXXXXXXX"],
}
def card(fn,icon,title,lines,col):
    px=''.join(f'<rect x="{30+c*7}" y="{36+r*7}" width="7" height="7" fill="{col}"/>' for r,row in enumerate(ICONS[icon]) for c,ch in enumerate(row) if ch=='X')
    t=''.join(f'<text x="128" y="{88+i*22}" {FONT} font-size="13.5" fill="{INK}" opacity=".85">{e(l)}</text>' for i,l in enumerate(lines))
    w(fn,f'''<svg xmlns="http://www.w3.org/2000/svg" width="480" height="170" viewBox="0 0 480 170">{DEFS}
<rect x="1.5" y="1.5" width="477" height="167" rx="14" fill="url(#bg)" stroke="{col}" stroke-width="2"/><rect x="1.5" y="1.5" width="477" height="167" rx="14" fill="url(#px)"/>
<g filter="url(#glow)">{px}<animate attributeName="opacity" values="1;.6;1" dur="3s" repeatCount="indefinite"/></g>
<text x="128" y="54" {FONT} font-size="19" font-weight="800" fill="{col}" letter-spacing="1">{e(title)}</text>{t}</svg>''')
F_EN=[('reel','AUTOMATED REELS',['Hook, rhythm, hero shot and a','branded ending, built shot by','shot in After Effects.'],CY),
('plug','ONE-CLICK AE BRIDGE',['Finds After Effects, installs its','panel, enables permissions and','runs a real connection test.'],VI),
('fx','VISUAL FX & COLOR',['Production looks, glow, grain,','vignette, motion blur and','transitions from the app.'],SU),
('text','MOTION TYPOGRAPHY',['Titles that stay centred, inside','safe zones and on screen long','enough to read.'],CO),
('up','PUBLISH TO YOUTUBE',['Connect your channel and upload','now or schedule the release,','with title and thumbnail.'],CY),
('out','RENDER & EXPORT',['1080×1920 MP4 for Reels, TikTok','and Shorts, organised per client','and project.'],VI)]
F_ES=[('reel','REELS AUTOMÁTICOS',['Gancho, ritmo, plano principal y','cierre con tu marca, montado','plano a plano en After Effects.'],CY),
('plug','PUENTE AE EN UN CLIC',['Encuentra After Effects, instala','su panel, activa los permisos y','hace una prueba real.'],VI),
('fx','EFECTOS Y COLOR',['Looks de producción, glow, grano,','viñeta, desenfoque y','transiciones desde la app.'],SU),
('text','TIPOGRAFÍA ANIMADA',['Títulos centrados, dentro de las','zonas seguras y en pantalla el','tiempo justo para leerlos.'],CO),
('up','PUBLICA EN YOUTUBE',['Conecta tu canal y sube al','momento o programa la','publicación, con miniatura.'],CY),
('out','RENDER Y EXPORTACIÓN',['MP4 1080×1920 para Reels, TikTok','y Shorts, ordenado por cliente','y proyecto.'],VI)]
for i,a in enumerate(F_EN): card(f'feature-en-{i+1}.svg',*a)
for i,a in enumerate(F_ES): card(f'feature-es-{i+1}.svg',*a)

# --- de, pt, zh, pl, ru (readme_tr.py) ---
import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from readme_tr import UI_TR, TITLES_TR
_COLS=[CY,VI,SU,CY,VI,CO]
for _k,_u in UI_TR.items():
    for _i,_lab in enumerate(_u['nav']):
        _wd=40+len(_lab)*(22 if _k=='zh' else 13); _col=_COLS[_i]
        w(f'nav-{_k}-{_i+1}.svg',f'''<svg xmlns="http://www.w3.org/2000/svg" width="{_wd}" height="44" viewBox="0 0 {_wd} 44">{DEFS}
<rect x="1.5" y="1.5" width="{_wd-3}" height="41" rx="8" fill="url(#bg)" stroke="{_col}" stroke-width="2"/>
<rect x="1.5" y="1.5" width="{_wd-3}" height="41" rx="8" fill="url(#px)"/>
<rect x="8" y="35" width="{_wd-16}" height="2" fill="{_col}" opacity=".6"><animate attributeName="opacity" values=".2;.9;.2" dur="2.4s" repeatCount="indefinite"/></rect>
<text x="{_wd/2}" y="27" text-anchor="middle" {FONT} font-size="15" font-weight="700" fill="{INK}" letter-spacing="2">{e(_lab)}</text></svg>''')
    for _i,(_t,_s) in enumerate(zip(TITLES_TR[_k],_u['sec'])): section(f'section-{_k}-{_i+1}.svg',f'0{_i+1}',_t.upper(),_s)
    ticker(f'ticker-{_k}.svg',_u['ticker'])
    pipeline(f'pipeline-{_k}.svg',*_u['pipe'])
    stats(f'stats-{_k}.svg',[(b,sm,c) for (b,sm),c in zip(_u['stats'],[SU,CY,VI,CO])])
    for _i,((_t,_l),_f) in enumerate(zip(_u['feat'],F_EN)): card(f'feature-{_k}-{_i+1}.svg',_f[0],_t,_l,_f[3])
print(len(os.listdir(OUT)),'svgs')
