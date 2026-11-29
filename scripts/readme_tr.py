# -*- coding: utf-8 -*-
# Traducciones completas (de, pt, zh, pl, ru) del README de Island Creative Studio.
# Las usan gen_readme.py (textos) y gen_ui.py (SVG de secciones, ticker, pipeline, stats, tarjetas y navegación).
REL = 'https://github.com/maximiliano-olmos-developer/islandcreativestudio/releases'
MZ = REL + '/download/v0.1.0/Island-Creative-Studio-mac-arm64.zip'
WZ = REL + '/download/v0.1.0/Island.Creative.Studio.Setup.0.1.0.exe'
LI = 'https://www.linkedin.com/in/maximiliano-olmos-sanchez/'
ME = f'[Maximiliano Olmos Sánchez]({LI})'

SRC = {
 'de': ('Hauptprozess · AE-Brücke · Reel-Rezept · Text-Engine · Rendering', 'Benutzeroberfläche', 'App-Symbole (.icns · .ico)', 'Abhängigkeiten + Installer-Konfiguration (electron-builder)', 'Architektur und technische Notizen', 'After-Effects-Automations-Engine laden und bauen', 'verschlüsseltes Vollbackup (nur Eigentümer)', 'alles auf einem neuen Mac oder PC wiederherstellen'),
 'pt': ('processo principal · ponte AE · receita do reel · motor de texto · render', 'interface do utilizador', 'ícones da app (.icns · .ico)', 'dependências + configuração do instalador (electron-builder)', 'arquitetura e notas técnicas', 'descarregar e compilar o motor de automação do After Effects', 'cópia de segurança completa cifrada (só o proprietário)', 'reconstruir tudo num Mac ou PC novo'),
 'zh': ('主进程 · AE 桥接 · 短视频配方 · 文字引擎 · 渲染', '用户界面', '应用图标 (.icns · .ico)', '依赖 + 安装程序配置 (electron-builder)', '架构与技术说明', '获取并构建 After Effects 自动化引擎', '加密完整备份（仅所有者）', '在新的 Mac 或 PC 上重建全部内容'),
 'pl': ('proces główny · most AE · przepis na reel · silnik tekstu · render', 'interfejs użytkownika', 'ikony aplikacji (.icns · .ico)', 'zależności + konfiguracja instalatora (electron-builder)', 'architektura i notatki techniczne', 'pobranie i zbudowanie silnika automatyzacji After Effects', 'zaszyfrowana pełna kopia zapasowa (tylko właściciel)', 'odtworzenie wszystkiego na nowym Macu lub PC'),
 'ru': ('главный процесс · мост AE · рецепт ролика · текстовый движок · рендер', 'интерфейс пользователя', 'иконки приложения (.icns · .ico)', 'зависимости + настройки установщика (electron-builder)', 'архитектура и технические заметки', 'загрузка и сборка движка автоматизации After Effects', 'зашифрованная полная резервная копия (только владелец)', 'восстановить всё на новом Mac или ПК'),
}


def src_tree(k):
    a = SRC[k]
    return ("```text\nislandcreativestudio/\n├── app/\n"
            f"│   ├── electron/     {a[0]}\n│   ├── renderer/     {a[1]}\n│   ├── build/        {a[2]}\n│   └── package.json  {a[3]}\n"
            f"├── docs/             {a[4]}\n├── scripts/          {a[5]}\n├── backup/           {a[6]}\n└── RECUPERACION.md   {a[7]}\n```")


def table(h, mac_first, win_first):
    return (f"| {h[0]} | {h[1]} | {h[2]} |\n|---|---|---|\n"
            f"| 🍎 macOS (Apple Silicon) | [Island-Creative-Studio-mac-arm64.zip]({MZ}) | {mac_first} |\n"
            f"| 🪟 Windows 10/11 (x64) | [Island.Creative.Studio.Setup.0.1.0.exe]({WZ}) | {win_first} |")


TR = {}

TR['de'] = dict(lang='de', me='Deutsch',
 tagline='Vom Rohmaterial zum fertigen Video. Schneller.',
 sub='Ein Desktop-Videostudio, das deine Fotos und Aufnahmen in fertige Reels verwandelt – und Adobe After Effects für dich steuert.',
 quote='Kein Kampf mit der Timeline. Keine Skripte. Kein Terminal. Ein Fenster.',
 dl_mac='Download für macOS', dl_win='Download für Windows',
 s1='Island Creative Studio ist für alle gemacht, die kurze Werbevideos produzieren – Restaurants, Läden, Creator und Agenturen. Zieh deine Fotos, Clips, dein Logo und deine Musik hinein; die App baut den Schnitt **in deiner eigenen Kopie von Adobe After Effects**, rendert ihn und liefert dir ein vertikales Video, bereit für Instagram, TikTok oder YouTube Shorts.',
 steps=['**After Effects verbinden** – ein Klick: erkennen, Panel installieren, Berechtigungen aktivieren, echter Test.',
        '**Projekt anlegen** und Medien hinzufügen (Drag & Drop oder Dateiauswahl). Originale werden kopiert, nie verändert.',
        '**Das Wichtigste ausfüllen** – Firmenname, Hook, Call-to-Action, Dauer. Oder die KI ausfüllen lassen.',
        '**Reel erzeugen** – in After Effects montiert, animiert und gerendert.',
        '**Veröffentlichen** – jetzt auf YouTube hochladen oder planen.'],
 dltable=table(('System', 'Datei', 'Erster Start'), 'Entpacken und in „Programme“ verschieben. Wenn macOS sie blockiert: **Systemeinstellungen → Datenschutz & Sicherheit → Trotzdem öffnen**', 'Wenn SmartScreen erscheint: **Weitere Informationen → Trotzdem ausführen**'),
 req='**Voraussetzungen:** Adobe After Effects 2022 oder neuer (separat installiert und lizenziert) · macOS auf Apple Silicon oder Windows 10/11 · kein KI-Abo nötig.',
 allrel=f'Alle Versionen: **[Releases]({REL})**',
 archtxt='Die App greift nie blind in After Effects ein: Jede Aktion läuft über eine Engine mit Freigabeliste und wird überprüft, indem sie aus der Komposition zurückgelesen und ein Frame gerendert wird.',
 arch_details=[('🧩 App-Schichten', '`renderer/` UI → `preload.cjs` sicheres IPC → `main.cjs` Orchestrator → `engine-client.cjs` → mitgelieferte Automations-Engine (stdio JSON-RPC) → lokale Brücke `127.0.0.1` → Panel in After Effects → Komposition → `aerender` → MP4.'),
               ('🎞️ Reel-Rezept 9:16', 'Deterministisches Rezept (`recipe-restaurant-9x16.cjs`): Hook ≈10 %, rhythmischer Hauptteil ≈55 %, Hero-Shot ≈18 %, Schluss-Echo ≈8 %, Marken-Endkarte ≈15 %. Eine globale Farbkorrektur-Ebene, Sicherheitszonen für die Reels-/TikTok-Oberfläche, keine KI nötig.'),
               ('🔠 Text-Engine', '`text-engine.cjs` + `text-qa.cjs`: echte Begrenzungsrahmen, Prüfung der Sicherheitszonen und Mindestlesezeit pro Titel, an gerenderten Frames verifiziert.'),
               ('🔒 Datenschutz & Sicherheit', 'Lokal zuerst. Keine Telemetrie, keine Analytik. Originale werden nie verändert. Medien verlassen deinen Computer nur, wenn du auf deinem eigenen Kanal veröffentlichst.')],
 src=src_tree('de'),
 srctxt='Von Grund auf neu bauen: `scripts/fetch-ae-motion` → `npm ci` → `npm start` → `npm run package:mac` / `package:win`. Vollständige Anleitung in **[RECUPERACION.md](RECUPERACION.md)** (auf Spanisch).',
 lic=f'Kostenlos herunterladen und nutzen, für private und kommerzielle Projekte. Die Videos, die du erstellst, gehören zu 100 % dir – ohne Wasserzeichen. © 2026 {ME} para Island Crew Marketing. Siehe [LICENSE](LICENSE).',
 legal='Adobe und After Effects sind eingetragene Marken oder Marken von Adobe in den USA und/oder anderen Ländern. Island Creative Studio ist ein unabhängiges Produkt und steht in keiner Verbindung zu Adobe, wird von Adobe weder gesponsert noch unterstützt. macOS und Windows sind Marken ihrer jeweiligen Inhaber.',
 contact=f'Erstellt von **{ME}**<br>Kontakt · Partnerschaften · Presse: **hola@islandcrew.es**',
 made='Made in den Kanaren 🌴', det='Details anzeigen')

TR['pt'] = dict(lang='pt', me='Português',
 tagline='Dos teus ficheiros ao vídeo final. Mais rápido.',
 sub='Um estúdio de produção de vídeo para desktop que transforma as tuas fotos e gravações em Reels prontos — e controla o Adobe After Effects por ti.',
 quote='Sem lutar com a timeline. Sem scripts. Sem terminal. Uma só janela.',
 dl_mac='Descarregar para macOS', dl_win='Descarregar para Windows',
 s1='O Island Creative Studio foi feito para quem cria vídeos promocionais curtos — restaurantes, lojas, criadores e agências. Arrasta as tuas fotos, clips, logótipo e música; a app monta a edição **dentro da tua própria cópia do Adobe After Effects**, renderiza-a e entrega-te um vídeo vertical pronto para Instagram, TikTok ou YouTube Shorts.',
 steps=['**Liga o After Effects** — um clique: deteta, instala o painel, ativa as permissões, teste real.',
        '**Cria um projeto** e adiciona ficheiros (arrastar e largar ou seletor de ficheiros). Os originais são copiados, nunca alterados.',
        '**Preenche o essencial** — nome do negócio, gancho, chamada à ação, duração. Ou deixa a IA preenchê-los.',
        '**Gera o Reel** — montado, animado e renderizado no After Effects.',
        '**Publica** — envia agora para o YouTube ou agenda.'],
 dltable=table(('Sistema', 'Ficheiro', 'Primeira execução'), 'Descomprime e move para Aplicações. Se o macOS a bloquear: **Definições do Sistema → Privacidade e Segurança → Abrir mesmo assim**', 'Se aparecer o SmartScreen: **Mais informações → Executar mesmo assim**'),
 req='**Requisitos:** Adobe After Effects 2022 ou posterior (instalado e licenciado à parte) · macOS em Apple Silicon ou Windows 10/11 · não é preciso subscrição de IA.',
 allrel=f'Todas as versões: **[Releases]({REL})**',
 archtxt='A app nunca mexe no After Effects às cegas: cada ação passa por um motor com lista de operações permitidas e é verificada lendo-a de volta na composição e renderizando um fotograma.',
 arch_details=[('🧩 Camadas da app', '`renderer/` interface → `preload.cjs` IPC seguro → `main.cjs` orquestrador → `engine-client.cjs` → motor de automação incluído (stdio JSON-RPC) → ponte local `127.0.0.1` → painel dentro do After Effects → composição → `aerender` → MP4.'),
               ('🎞️ Receita de reel 9:16', 'Receita determinística (`recipe-restaurant-9x16.cjs`): gancho ≈10 %, corpo rítmico ≈55 %, plano principal ≈18 %, eco de fecho ≈8 %, cartão final com marca ≈15 %. Uma camada global de cor, zonas seguras para a interface de Reels/TikTok, sem IA necessária.'),
               ('🔠 Motor de texto', '`text-engine.cjs` + `text-qa.cjs`: caixas delimitadoras reais, verificação de zonas seguras e tempo mínimo de leitura por título, verificados em fotogramas renderizados.'),
               ('🔒 Privacidade e segurança', 'Local primeiro. Sem telemetria, sem analítica. Os originais nunca são alterados. Os ficheiros só saem do teu computador quando publicas no teu próprio canal.')],
 src=src_tree('pt'),
 srctxt='Reconstruir do zero: `scripts/fetch-ae-motion` → `npm ci` → `npm start` → `npm run package:mac` / `package:win`. Guia completo em **[RECUPERACION.md](RECUPERACION.md)** (em espanhol).',
 lic=f'Download e uso gratuitos, para projetos pessoais e comerciais. Os vídeos que crias são 100 % teus — sem marca de água. © 2026 {ME} para Island Crew Marketing. Ver [LICENSE](LICENSE).',
 legal='Adobe e After Effects são marcas registadas ou marcas comerciais da Adobe nos Estados Unidos e/ou noutros países. O Island Creative Studio é um produto independente e não é afiliado, patrocinado nem apoiado pela Adobe. macOS e Windows são marcas dos respetivos proprietários.',
 contact=f'Criado por **{ME}**<br>Contacto · parcerias · imprensa: **hola@islandcrew.es**',
 made='Feito nas Ilhas Canárias 🌴', det='Mostrar detalhes')

TR['zh'] = dict(lang='zh', me='中文',
 tagline='从素材到成片，更快。',
 sub='一款桌面视频制作工作室：把你的照片和视频素材变成完整的短视频（Reels），并替你操控 Adobe After Effects。',
 quote='不用折腾时间线。不用脚本。不用终端。一个窗口。',
 dl_mac='下载 macOS 版', dl_win='下载 Windows 版',
 s1='Island Creative Studio 专为制作短宣传视频的人打造——餐厅、店铺、创作者和代理机构。拖入你的照片、视频片段、标志和音乐；应用会**在你自己的 Adobe After Effects 中**完成剪辑、渲染，并交给你一段可直接发布到 Instagram、TikTok 或 YouTube Shorts 的竖屏视频。',
 steps=['**连接 After Effects**——一键完成：检测、安装面板、开启权限、真实测试。',
        '**创建项目**并添加素材（拖放或文件选择器）。原始文件只会被复制，绝不修改。',
        '**填写关键信息**——商家名称、开场钩子、行动号召、时长。也可以交给 AI 填写。',
        '**生成短视频**——在 After Effects 中完成拼接、动画和渲染。',
        '**发布**——立即上传到 YouTube 或预约发布。'],
 dltable=table(('系统', '文件', '首次启动'), '解压后移动到“应用程序”。如果 macOS 阻止打开：**系统设置 → 隐私与安全性 → 仍要打开**', '如果出现 SmartScreen：**更多信息 → 仍要运行**'),
 req='**系统要求：** Adobe After Effects 2022 或更高版本（需另行安装并授权）· Apple Silicon 芯片的 macOS 或 Windows 10/11 · 无需订阅任何 AI 服务。',
 allrel=f'所有版本：**[Releases]({REL})**',
 archtxt='应用从不盲目操作 After Effects：每个动作都经过一个只允许白名单操作的引擎，并通过从合成中读回结果、渲染一帧来验证。',
 arch_details=[('🧩 应用分层', '`renderer/` 界面 → `preload.cjs` 安全 IPC → `main.cjs` 编排器 → `engine-client.cjs` → 内置自动化引擎（stdio JSON-RPC）→ 本地桥接 `127.0.0.1` → After Effects 内的面板 → 合成 → `aerender` → MP4。'),
               ('🎞️ 9:16 短视频配方', '确定性配方（`recipe-restaurant-9x16.cjs`）：开场钩子约 10 %，节奏主体约 55 %，主镜头约 18 %，结尾回响约 8 %，品牌片尾卡约 15 %。一个全局调色层，为 Reels/TikTok 界面预留安全区，无需 AI。'),
               ('🔠 文字引擎', '`text-engine.cjs` + `text-qa.cjs`：真实的边界框、安全区检查和每个标题的最短阅读时间，均在渲染帧上验证。'),
               ('🔒 隐私与安全', '本地优先。无遥测，无分析。原始文件绝不修改。只有当你发布到自己的频道时，素材才会离开你的电脑。')],
 src=src_tree('zh'),
 srctxt='从零重建：`scripts/fetch-ae-motion` → `npm ci` → `npm start` → `npm run package:mac` / `package:win`。完整指南见 **[RECUPERACION.md](RECUPERACION.md)**（西班牙语）。',
 lic=f'可免费下载和使用，适用于个人和商业项目。你制作的视频 100 % 归你所有——无水印。© 2026 {ME} para Island Crew Marketing。参见 [LICENSE](LICENSE)。',
 legal='Adobe 和 After Effects 是 Adobe 在美国和/或其他国家/地区的注册商标或商标。Island Creative Studio 是独立产品，与 Adobe 无关联，也未获得 Adobe 的赞助或认可。macOS 和 Windows 是其各自所有者的商标。',
 contact=f'作者 **{ME}**<br>联系 · 合作 · 媒体：**hola@islandcrew.es**',
 made='产自加那利群岛 🌴', det='显示详情')

TR['pl'] = dict(lang='pl', me='Polski',
 tagline='Od surowych materiałów do gotowego wideo. Szybciej.',
 sub='Desktopowe studio produkcji wideo, które zamienia twoje zdjęcia i nagrania w gotowe Reelsy — i steruje za ciebie programem Adobe After Effects.',
 quote='Bez walki z osią czasu. Bez skryptów. Bez terminala. Jedno okno.',
 dl_mac='Pobierz na macOS', dl_win='Pobierz na Windows',
 s1='Island Creative Studio powstało dla osób, które tworzą krótkie filmy promocyjne — restauracji, sklepów, twórców i agencji. Wrzuć swoje zdjęcia, klipy, logo i muzykę; aplikacja buduje montaż **we własnej kopii Adobe After Effects**, renderuje go i oddaje ci pionowe wideo gotowe na Instagram, TikTok lub YouTube Shorts.',
 steps=['**Połącz After Effects** — jedno kliknięcie: wykrycie, instalacja panelu, włączenie uprawnień, prawdziwy test.',
        '**Utwórz projekt** i dodaj materiały (przeciągnij i upuść lub wybór plików). Oryginały są kopiowane, nigdy nie są zmieniane.',
        '**Uzupełnij najważniejsze** — nazwa firmy, hook, wezwanie do działania, długość. Albo pozwól uzupełnić je AI.',
        '**Wygeneruj Reel** — zmontowany, animowany i wyrenderowany w After Effects.',
        '**Opublikuj** — wyślij teraz na YouTube albo zaplanuj publikację.'],
 dltable=table(('System', 'Plik', 'Pierwsze uruchomienie'), 'Rozpakuj i przenieś do Aplikacji. Jeśli macOS ją zablokuje: **Ustawienia systemowe → Prywatność i ochrona → Otwórz mimo to**', 'Jeśli pojawi się SmartScreen: **Więcej informacji → Uruchom mimo to**'),
 req='**Wymagania:** Adobe After Effects 2022 lub nowszy (instalowany i licencjonowany osobno) · macOS na Apple Silicon lub Windows 10/11 · bez subskrypcji AI.',
 allrel=f'Wszystkie wersje: **[Releases]({REL})**',
 archtxt='Aplikacja nigdy nie działa w After Effects na ślepo: każda akcja przechodzi przez silnik z listą dozwolonych operacji i jest weryfikowana przez odczytanie jej z kompozycji i wyrenderowanie klatki.',
 arch_details=[('🧩 Warstwy aplikacji', '`renderer/` interfejs → `preload.cjs` bezpieczne IPC → `main.cjs` orkiestrator → `engine-client.cjs` → dołączony silnik automatyzacji (stdio JSON-RPC) → lokalny most `127.0.0.1` → panel w After Effects → kompozycja → `aerender` → MP4.'),
               ('🎞️ Przepis na reel 9:16', 'Deterministyczny przepis (`recipe-restaurant-9x16.cjs`): hook ≈10 %, rytmiczna część główna ≈55 %, ujęcie główne ≈18 %, echo zamknięcia ≈8 %, plansza końcowa z marką ≈15 %. Jedna globalna warstwa koloru, strefy bezpieczne dla interfejsu Reels/TikTok, bez potrzeby AI.'),
               ('🔠 Silnik tekstu', '`text-engine.cjs` + `text-qa.cjs`: prawdziwe ramki ograniczające, sprawdzanie stref bezpiecznych i minimalny czas czytania każdego tytułu, weryfikowane na wyrenderowanych klatkach.'),
               ('🔒 Prywatność i bezpieczeństwo', 'Najpierw lokalnie. Bez telemetrii, bez analityki. Oryginały nigdy nie są zmieniane. Materiały opuszczają twój komputer tylko wtedy, gdy publikujesz na własnym kanale.')],
 src=src_tree('pl'),
 srctxt='Odbudowa od zera: `scripts/fetch-ae-motion` → `npm ci` → `npm start` → `npm run package:mac` / `package:win`. Pełny przewodnik w **[RECUPERACION.md](RECUPERACION.md)** (po hiszpańsku).',
 lic=f'Darmowe pobieranie i używanie, do projektów prywatnych i komercyjnych. Filmy, które tworzysz, są w 100 % twoje — bez znaku wodnego. © 2026 {ME} para Island Crew Marketing. Zobacz [LICENSE](LICENSE).',
 legal='Adobe i After Effects są zastrzeżonymi znakami towarowymi lub znakami towarowymi firmy Adobe w Stanach Zjednoczonych i/lub innych krajach. Island Creative Studio jest niezależnym produktem i nie jest powiązane z Adobe, sponsorowane ani popierane przez Adobe. macOS i Windows są znakami towarowymi ich właścicieli.',
 contact=f'Autor: **{ME}**<br>Kontakt · partnerstwa · prasa: **hola@islandcrew.es**',
 made='Stworzone na Wyspach Kanaryjskich 🌴', det='Pokaż szczegóły')

TR['ru'] = dict(lang='ru', me='Русский',
 tagline='От исходников к готовому видео. Быстрее.',
 sub='Настольная видеостудия, которая превращает твои фото и видео в готовые Reels — и управляет Adobe After Effects за тебя.',
 quote='Никакой возни с таймлайном. Никаких скриптов. Никакого терминала. Одно окно.',
 dl_mac='Скачать для macOS', dl_win='Скачать для Windows',
 s1='Island Creative Studio создан для тех, кто делает короткие рекламные ролики — ресторанов, магазинов, авторов и агентств. Перетащи свои фото, клипы, логотип и музыку; приложение собирает монтаж **в твоей собственной копии Adobe After Effects**, рендерит его и отдаёт вертикальное видео, готовое для Instagram, TikTok или YouTube Shorts.',
 steps=['**Подключи After Effects** — один клик: поиск, установка панели, включение разрешений, реальный тест.',
        '**Создай проект** и добавь материалы (перетаскиванием или через выбор файлов). Оригиналы копируются и никогда не изменяются.',
        '**Заполни главное** — название бизнеса, хук, призыв к действию, длительность. Или доверь это ИИ.',
        '**Сгенерируй ролик** — он собирается, анимируется и рендерится в After Effects.',
        '**Опубликуй** — загрузи на YouTube сейчас или запланируй.'],
 dltable=table(('Система', 'Файл', 'Первый запуск'), 'Распакуй и перемести в «Программы». Если macOS блокирует запуск: **Системные настройки → Конфиденциальность и безопасность → Всё равно открыть**', 'Если появится SmartScreen: **Подробнее → Выполнить в любом случае**'),
 req='**Требования:** Adobe After Effects 2022 или новее (устанавливается и лицензируется отдельно) · macOS на Apple Silicon или Windows 10/11 · подписка на ИИ не нужна.',
 allrel=f'Все версии: **[Releases]({REL})**',
 archtxt='Приложение никогда не действует в After Effects вслепую: каждое действие проходит через движок с белым списком операций и проверяется — оно считывается обратно из композиции, а затем рендерится кадр.',
 arch_details=[('🧩 Слои приложения', '`renderer/` интерфейс → `preload.cjs` защищённый IPC → `main.cjs` оркестратор → `engine-client.cjs` → встроенный движок автоматизации (stdio JSON-RPC) → локальный мост `127.0.0.1` → панель внутри After Effects → композиция → `aerender` → MP4.'),
               ('🎞️ Рецепт ролика 9:16', 'Детерминированный рецепт (`recipe-restaurant-9x16.cjs`): хук ≈10 %, ритмичная основная часть ≈55 %, главный кадр ≈18 %, финальное эхо ≈8 %, брендированная концовка ≈15 %. Один общий слой цветокоррекции, безопасные зоны для интерфейса Reels/TikTok, ИИ не нужен.'),
               ('🔠 Текстовый движок', '`text-engine.cjs` + `text-qa.cjs`: реальные ограничивающие рамки, проверка безопасных зон и минимальное время чтения каждого титра, подтверждённые на отрендеренных кадрах.'),
               ('🔒 Конфиденциальность и безопасность', 'Сначала локально. Без телеметрии и аналитики. Оригиналы никогда не изменяются. Материалы покидают твой компьютер только тогда, когда ты публикуешь их на своём канале.')],
 src=src_tree('ru'),
 srctxt='Сборка с нуля: `scripts/fetch-ae-motion` → `npm ci` → `npm start` → `npm run package:mac` / `package:win`. Полное руководство — в **[RECUPERACION.md](RECUPERACION.md)** (на испанском).',
 lic=f'Бесплатно для скачивания и использования, в личных и коммерческих проектах. Созданные тобой видео на 100 % принадлежат тебе — без водяных знаков. © 2026 {ME} para Island Crew Marketing. См. [LICENSE](LICENSE).',
 legal='Adobe и After Effects являются зарегистрированными товарными знаками или товарными знаками Adobe в США и/или других странах. Island Creative Studio — независимый продукт, не связанный с Adobe, не спонсируемый и не одобренный Adobe. macOS и Windows являются товарными знаками их владельцев.',
 contact=f'Автор: **{ME}**<br>Контакты · партнёрство · пресса: **hola@islandcrew.es**',
 made='Сделано на Канарских островах 🌴', det='Показать подробности')

TITLES_TR = {
 'de': ['Was es macht', 'Im Studio', 'Screenshots', 'Ablauf', 'Download', 'Architektur', 'Technologie', 'Quellcode & Wiederherstellung', 'Lizenz'],
 'pt': ['O que faz', 'Dentro do estúdio', 'Capturas de ecrã', 'Fluxo', 'Download', 'Arquitetura', 'Tecnologia', 'Código e recuperação', 'Licença'],
 'zh': ['功能简介', '工作室内部', '截图', '工作流程', '下载', '架构', '技术栈', '源码与恢复', '许可'],
 'pl': ['Co robi', 'Wewnątrz studia', 'Zrzuty ekranu', 'Przebieg pracy', 'Pobieranie', 'Architektura', 'Technologie', 'Kod i odtwarzanie', 'Licencja'],
 'ru': ['Что делает', 'Внутри студии', 'Скриншоты', 'Процесс', 'Загрузка', 'Архитектура', 'Технологии', 'Исходники и восстановление', 'Лицензия'],
}

# Pies de las capturas: inicio ES, inicio EN, archivos, vista previa, publicar
GAL_TR = {
 'de': ['Startseite auf Spanisch: Banner und After-Effects-Brücke', 'Derselbe Bildschirm auf Englisch (Umschalter ES | EN)', 'Medien hinzufügen: Fotos, Videos, Logo und Musik; Reel-Daten mit KI', 'Vorschau des gerenderten Reels und Veröffentlichung auf YouTube', 'Upload-Daten: Beschreibung, Tags, Sichtbarkeit, Vorschaubild'],
 'pt': ['Início em espanhol: banner e ponte com o After Effects', 'O mesmo ecrã em inglês (seletor ES | EN)', 'Adicionar ficheiros: fotos, vídeos, logótipo e música; dados do reel com IA', 'Pré-visualização do reel renderizado e publicação no YouTube', 'Dados de envio: descrição, etiquetas, privacidade, miniatura'],
 'zh': ['西班牙语首页：横幅与 After Effects 桥接', '同一界面的英文版（ES | EN 切换）', '添加素材：照片、视频、标志和音乐；用 AI 填写短视频信息', '预览渲染好的短视频并发布到 YouTube', '上传设置：描述、标签、隐私、缩略图'],
 'pl': ['Ekran startowy po hiszpańsku: baner i most z After Effects', 'Ten sam ekran po angielsku (przełącznik ES | EN)', 'Dodawanie materiałów: zdjęcia, wideo, logo i muzyka; dane reela z AI', 'Podgląd wyrenderowanego reela i publikacja na YouTube', 'Ustawienia wysyłki: opis, tagi, prywatność, miniatura'],
 'ru': ['Главный экран на испанском: баннер и мост с After Effects', 'Тот же экран на английском (переключатель ES | EN)', 'Добавление материалов: фото, видео, логотип и музыка; данные ролика с ИИ', 'Предпросмотр готового ролика и публикация на YouTube', 'Настройки загрузки: описание, теги, приватность, обложка'],
}

# Etiquetas del diagrama mermaid (sustituyen al texto inglés)
MER_TR = {
 'de': {'U([👤 User])': 'U([👤 Nutzer])', 'Electron app': 'Electron-App', 'Reel recipe<br>+ text engine': 'Reel-Rezept<br>+ Text-Engine', 'Automation engine<br>allowlisted operations': 'Automations-Engine<br>freigegebene Operationen', 'local bridge 127.0.0.1': 'lokale Brücke 127.0.0.1', 'Panel in<br>After Effects': 'Panel in<br>After Effects', 'Composition<br>layers · FX · titles': 'Komposition<br>Ebenen · FX · Titel', 'Frame QA': 'Frame-Prüfung'},
 'pt': {'U([👤 User])': 'U([👤 Utilizador])', 'Electron app': 'app Electron', 'Reel recipe<br>+ text engine': 'Receita do reel<br>+ motor de texto', 'Automation engine<br>allowlisted operations': 'Motor de automação<br>operações permitidas', 'local bridge 127.0.0.1': 'ponte local 127.0.0.1', 'Panel in<br>After Effects': 'Painel no<br>After Effects', 'Composition<br>layers · FX · titles': 'Composição<br>camadas · FX · títulos', 'Frame QA': 'Controlo de fotogramas'},
 'zh': {'U([👤 User])': 'U([👤 用户])', 'Electron app': 'Electron 应用', 'Reel recipe<br>+ text engine': '短视频配方<br>+ 文字引擎', 'Automation engine<br>allowlisted operations': '自动化引擎<br>白名单操作', 'local bridge 127.0.0.1': '本地桥接 127.0.0.1', 'Panel in<br>After Effects': 'After Effects<br>内的面板', 'Composition<br>layers · FX · titles': '合成<br>图层 · 特效 · 标题', 'Frame QA': '帧检查'},
 'pl': {'U([👤 User])': 'U([👤 Użytkownik])', 'Electron app': 'aplikacja Electron', 'Reel recipe<br>+ text engine': 'Przepis na reel<br>+ silnik tekstu', 'Automation engine<br>allowlisted operations': 'Silnik automatyzacji<br>dozwolone operacje', 'local bridge 127.0.0.1': 'lokalny most 127.0.0.1', 'Panel in<br>After Effects': 'Panel w<br>After Effects', 'Composition<br>layers · FX · titles': 'Kompozycja<br>warstwy · FX · tytuły', 'Frame QA': 'Kontrola klatek'},
 'ru': {'U([👤 User])': 'U([👤 Пользователь])', 'Electron app': 'приложение Electron', 'Reel recipe<br>+ text engine': 'Рецепт ролика<br>+ текстовый движок', 'Automation engine<br>allowlisted operations': 'Движок автоматизации<br>разрешённые операции', 'local bridge 127.0.0.1': 'локальный мост 127.0.0.1', 'Panel in<br>After Effects': 'Панель в<br>After Effects', 'Composition<br>layers · FX · titles': 'Композиция<br>слои · FX · титры', 'Frame QA': 'Проверка кадров'},
}

# Textos de los SVG (gen_ui.py)
UI_TR = {
 'de': dict(
  nav=['FUNKTIONEN', 'ABLAUF', 'DOWNLOAD', 'ARCHITEKTUR', 'TECHNOLOGIE', 'LIZENZ'],
  sec=['Rohmaterial rein, fertiges Reel raus', 'sechs Produktionsmodule, ein Fenster', 'die echte App, auf Spanisch und Englisch', 'von deinem Ordner zu deinem Publikum', 'kostenlos für macOS und Windows', 'wie die App After Effects steuert', 'womit sie gebaut ist', 'alles aus diesem Repo neu bauen', 'frei nutzbar, deine Inhalte gehören dir'],
  ticker=['v0.1.0 VERÖFFENTLICHT', 'macOS · WINDOWS', 'AFTER-EFFECTS-BRÜCKE: ONLINE', 'AUSGABE 1080×1920 · 25 FPS', '0 TELEMETRIE', 'PREIS: 0 €', 'MADE IN DEN KANAREN'],
  pipe=(['IMPORT', 'ANALYSE', 'MONTAGE', 'FX + TEXT', 'RENDER', 'VERÖFFENTL.'], ['Fotos · Clips', 'Rezept 9:16', 'After Effects', 'Looks · Titel', 'MP4 1080×1920', 'YouTube']),
  stats=[('0 €', 'PREIS'), ('2', 'PLATTFORMEN'), ('1080×1920', 'REEL-AUSGABE'), ('0', 'TELEMETRIE')],
  feat=[('AUTOMATISCHE REELS', ['Hook, Rhythmus, Hero-Shot und', 'Marken-Abspann, Einstellung für', 'Einstellung in After Effects.']),
        ('AE-BRÜCKE PER KLICK', ['Findet After Effects, installiert', 'das Panel, aktiviert Rechte und', 'macht einen echten Verbindungstest.']),
        ('EFFEKTE & FARBE', ['Produktions-Looks, Glow, Körnung,', 'Vignette, Bewegungsunschärfe und', 'Übergänge direkt aus der App.']),
        ('ANIMIERTE TYPOGRAFIE', ['Titel bleiben zentriert, in den', 'Sicherheitszonen und lange genug', 'im Bild, um sie zu lesen.']),
        ('AUF YOUTUBE POSTEN', ['Kanal verbinden und sofort', 'hochladen oder planen, mit', 'Titel und Vorschaubild.']),
        ('RENDERN & EXPORT', ['MP4 1080×1920 für Reels, TikTok', 'und Shorts, sortiert nach Kunde', 'und Projekt.'])]),
 'pt': dict(
  nav=['FUNÇÕES', 'FLUXO', 'DOWNLOAD', 'ARQUITETURA', 'TECNOLOGIA', 'LICENÇA'],
  sec=['entram os teus ficheiros, sai o reel pronto', 'seis módulos de produção, uma janela', 'a app real, em espanhol e inglês', 'da tua pasta ao teu público', 'grátis para macOS e Windows', 'como a app controla o After Effects', 'com que é construída', 'reconstrói tudo a partir deste repositório', 'uso livre, o teu conteúdo é teu'],
  ticker=['v0.1.0 PUBLICADA', 'macOS · WINDOWS', 'PONTE AFTER EFFECTS: ONLINE', 'SAÍDA 1080×1920 · 25 FPS', '0 TELEMETRIA', 'PREÇO: 0 €', 'FEITO NAS CANÁRIAS'],
  pipe=(['IMPORTAR', 'ANALISAR', 'MONTAR', 'FX + TEXTO', 'RENDER', 'PUBLICAR'], ['fotos · vídeos', 'receita 9:16', 'After Effects', 'looks · títulos', 'MP4 1080×1920', 'YouTube']),
  stats=[('0 €', 'PREÇO'), ('2', 'PLATAFORMAS'), ('1080×1920', 'SAÍDA DO REEL'), ('0', 'TELEMETRIA')],
  feat=[('REELS AUTOMÁTICOS', ['Gancho, ritmo, plano principal e', 'final com a tua marca, montado', 'plano a plano no After Effects.']),
        ('PONTE AE NUM CLIQUE', ['Encontra o After Effects, instala', 'o painel, ativa as permissões e', 'faz um teste de ligação real.']),
        ('EFEITOS E COR', ['Looks de produção, glow, grão,', 'vinheta, desfoque de movimento e', 'transições a partir da app.']),
        ('TIPOGRAFIA ANIMADA', ['Títulos centrados, dentro das', 'zonas seguras e no ecrã o', 'tempo certo para os ler.']),
        ('PUBLICA NO YOUTUBE', ['Liga o teu canal e envia', 'já ou agenda a publicação,', 'com título e miniatura.']),
        ('RENDER E EXPORTAÇÃO', ['MP4 1080×1920 para Reels, TikTok', 'e Shorts, organizado por cliente', 'e projeto.'])]),
 'zh': dict(
  nav=['功能', '流程', '下载', '架构', '技术栈', '许可'],
  sec=['素材进，成片出', '六个制作模块，一个窗口', '真实应用界面，西班牙语和英语', '从你的文件夹到你的观众', 'macOS 和 Windows 免费', '应用如何操控 After Effects', '用什么构建', '从本仓库重建一切', '免费使用，内容归你'],
  ticker=['v0.1.0 已发布', 'macOS · WINDOWS', 'AFTER EFFECTS 桥接：在线', '输出 1080×1920 · 25 FPS', '0 遥测', '价格：0 €', '产自加那利群岛'],
  pipe=(['导入', '分析', '拼接', '特效 + 文字', '渲染', '发布'], ['照片 · 片段', '9:16 配方', 'After Effects', '调色 · 标题', 'MP4 1080×1920', 'YouTube']),
  stats=[('0 €', '价格'), ('2', '平台'), ('1080×1920', '短视频输出'), ('0', '遥测')],
  feat=[('自动短视频', ['开场钩子、节奏、主镜头和', '品牌结尾，在 After Effects', '中逐个镜头搭建。']),
        ('一键 AE 桥接', ['自动找到 After Effects，', '安装面板、开启权限，', '并进行真实连接测试。']),
        ('视觉特效与调色', ['制作级调色、辉光、颗粒、', '暗角、运动模糊和转场，', '都在应用里完成。']),
        ('动态文字', ['标题保持居中，位于安全区内，', '并在画面上停留足够的', '阅读时间。']),
        ('发布到 YouTube', ['连接你的频道，立即上传', '或预约发布，', '附带标题和缩略图。']),
        ('渲染与导出', ['适用于 Reels、TikTok 和', 'Shorts 的 1080×1920 MP4，', '按客户和项目整理。'])]),
 'pl': dict(
  nav=['FUNKCJE', 'PRZEBIEG', 'POBIERZ', 'ARCHITEKTURA', 'TECHNOLOGIE', 'LICENCJA'],
  sec=['wchodzą materiały, wychodzi gotowy reel', 'sześć modułów produkcji, jedno okno', 'prawdziwa aplikacja, po hiszpańsku i angielsku', 'z twojego folderu do twoich odbiorców', 'za darmo na macOS i Windows', 'jak aplikacja steruje After Effects', 'z czego jest zbudowana', 'odbuduj wszystko z tego repozytorium', 'wolne użycie, twoje treści są twoje'],
  ticker=['v0.1.0 WYDANA', 'macOS · WINDOWS', 'MOST AFTER EFFECTS: ONLINE', 'WYJŚCIE 1080×1920 · 25 FPS', '0 TELEMETRII', 'CENA: 0 €', 'STWORZONE NA KANARACH'],
  pipe=(['IMPORT', 'ANALIZA', 'MONTAŻ', 'FX + TEKST', 'RENDER', 'PUBLIKACJA'], ['zdjęcia · klipy', 'przepis 9:16', 'After Effects', 'looki · tytuły', 'MP4 1080×1920', 'YouTube']),
  stats=[('0 €', 'CENA'), ('2', 'PLATFORMY'), ('1080×1920', 'WYJŚCIE REELA'), ('0', 'TELEMETRIA')],
  feat=[('AUTOMATYCZNE REELSY', ['Hook, rytm, ujęcie główne i', 'zakończenie z marką, ujęcie po', 'ujęciu w After Effects.']),
        ('MOST AE JEDNYM KLIKIEM', ['Znajduje After Effects, instaluje', 'panel, włącza uprawnienia i', 'robi prawdziwy test połączenia.']),
        ('EFEKTY I KOLOR', ['Produkcyjne looki, glow, ziarno,', 'winieta, rozmycie ruchu i', 'przejścia prosto z aplikacji.']),
        ('ANIMOWANA TYPOGRAFIA', ['Tytuły zostają wyśrodkowane, w', 'strefach bezpiecznych i na', 'ekranie tyle, by je przeczytać.']),
        ('PUBLIKUJ NA YOUTUBE', ['Połącz kanał i wyślij od razu', 'albo zaplanuj publikację,', 'z tytułem i miniaturą.']),
        ('RENDER I EKSPORT', ['MP4 1080×1920 dla Reels, TikTok', 'i Shorts, uporządkowane według', 'klienta i projektu.'])]),
 'ru': dict(
  nav=['ФУНКЦИИ', 'ПРОЦЕСС', 'ЗАГРУЗКА', 'АРХИТЕКТУРА', 'ТЕХНОЛОГИИ', 'ЛИЦЕНЗИЯ'],
  sec=['на входе материалы, на выходе готовый ролик', 'шесть модулей производства, одно окно', 'настоящее приложение, на испанском и английском', 'из твоей папки к твоей аудитории', 'бесплатно для macOS и Windows', 'как приложение управляет After Effects', 'на чём построено', 'пересобери всё из этого репозитория', 'свободное использование, контент — твой'],
  ticker=['v0.1.0 ВЫПУЩЕНА', 'macOS · WINDOWS', 'МОСТ AFTER EFFECTS: ОНЛАЙН', 'ВЫВОД 1080×1920 · 25 FPS', '0 ТЕЛЕМЕТРИИ', 'ЦЕНА: 0 €', 'СДЕЛАНО НА КАНАРАХ'],
  pipe=(['ИМПОРТ', 'АНАЛИЗ', 'МОНТАЖ', 'FX + ТЕКСТ', 'РЕНДЕР', 'ПУБЛИКАЦИЯ'], ['фото · клипы', 'рецепт 9:16', 'After Effects', 'луки · титры', 'MP4 1080×1920', 'YouTube']),
  stats=[('0 €', 'ЦЕНА'), ('2', 'ПЛАТФОРМЫ'), ('1080×1920', 'ВЫВОД РОЛИКА'), ('0', 'ТЕЛЕМЕТРИЯ')],
  feat=[('АВТОМАТИЧЕСКИЕ РОЛИКИ', ['Хук, ритм, главный кадр и', 'брендированная концовка, кадр', 'за кадром в After Effects.']),
        ('МОСТ AE В ОДИН КЛИК', ['Находит After Effects, ставит', 'панель, включает разрешения и', 'проводит реальный тест связи.']),
        ('ЭФФЕКТЫ И ЦВЕТ', ['Продакшн-луки, свечение, зерно,', 'виньетка, размытие движения и', 'переходы прямо из приложения.']),
        ('АНИМИРОВАННЫЕ ТИТРЫ', ['Титры по центру, в безопасных', 'зонах и на экране ровно', 'столько, чтобы их прочитать.']),
        ('ПУБЛИКАЦИЯ НА YOUTUBE', ['Подключи канал и загрузи', 'сразу или запланируй выход,', 'с названием и обложкой.']),
        ('РЕНДЕР И ЭКСПОРТ', ['MP4 1080×1920 для Reels, TikTok', 'и Shorts, по клиентам', 'и проектам.'])]),
}
