import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const indexHtmlPath = path.join(__dirname, 'index.html');
const indexContent = fs.readFileSync(indexHtmlPath, 'utf-8');

// Extract WMO_STATIONS_CATALOG
const catalogMatch = indexContent.match(/const\s+WMO_STATIONS_CATALOG\s*=\s*(\[[\s\S]*?\]);/);
if (!catalogMatch) {
  console.error("Could not find WMO_STATIONS_CATALOG in index.html");
  process.exit(1);
}

// Safely evaluate catalog
let catalog = [];
try {
  catalog = new Function(`return ${catalogMatch[1]};`)();
  console.log(`Loaded ${catalog.length} stations from WMO_STATIONS_CATALOG`);
} catch (e) {
  console.error("Error evaluating catalog:", e);
  process.exit(1);
}

const cityDir = path.join(__dirname, 'city');
if (!fs.existsSync(cityDir)) {
  fs.mkdirSync(cityDir, { recursive: true });
}

// Monthly climate norms helper (approximate standard norms if station norms not explicitly listed)
const monthNamesRu = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

let generatedCount = 0;
const cityUrls = [];

for (const st of catalog) {
  if (!st.id || !st.name) continue;
  const fileName = `${st.id}.html`;
  const filePath = path.join(cityDir, fileName);
  cityUrls.push(`https://meteocenter-rf.github.io/city/${fileName}`);

  const pageTitle = `${st.name} — Погода сейчас, климатический архив ВМО #${st.wmo || ''} и нормы | МетеоПортал`;
  const metaDesc = `Фактическая погода, опорная метеостанция ВМО #${st.wmo || ''} (${st.fullName || st.name}), климатические нормы 1991–2020 и архив погоды 1890–2026 в г. ${st.name} (${st.region || ''}).`;
  const canonicalUrl = `https://meteocenter-rf.github.io/city/${fileName}`;
  const terminalUrl = `../index.html?city=${encodeURIComponent(st.name)}`;

  const html = `<!DOCTYPE html>
<html lang="ru" class="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="color-scheme" content="light dark">
  <script>
    (function() {
      var t = null;
      try { t = localStorage.getItem('meteo_theme_v2'); } catch(e) {}
      if (t === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
      }
    })();
  </script>
  <title>${pageTitle}</title>
  <meta name="description" content="${metaDesc}">
  <link rel="canonical" href="${canonicalUrl}">
  
  <!-- OpenGraph -->
  <meta property="og:type" content="website">
  <meta property="og:title" content="${pageTitle}">
  <meta property="og:description" content="${metaDesc}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:site_name" content="МетеоПортал РФ">
  
  <link rel="icon" type="image/svg+xml" href="../favicon.svg">
  <link rel="alternate icon" href="../favicon.ico">
  
  <!-- Fonts & Styles -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Onest:wght@500;600;700&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Onest', 'Inter', '-apple-system', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
          }
        }
      }
    };
  </script>
  <link rel="stylesheet" href="../meteo-theme.css">

  <!-- Schema.org JSON-LD -->
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          { "@type": "ListItem", "position": 1, "name": "Главная", "item": "https://meteocenter-rf.github.io/" },
          { "@type": "ListItem", "position": 2, "name": "Города", "item": "https://meteocenter-rf.github.io/#cities" },
          { "@type": "ListItem", "position": 3, "name": "${st.name}", "item": "${canonicalUrl}" }
        ]
      },
      {
        "@type": "Place",
        "name": "${st.fullName || st.name}",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "${st.name}",
          "addressRegion": "${st.region || 'РФ'}",
          "addressCountry": "RU"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": ${st.lat},
          "longitude": ${st.lon}
        }
      }
    ]
  }
  </script>
</head>
<body class="min-h-screen flex flex-col antialiased">

  <!-- Header -->
  <header class="site-header sticky top-0 z-50">
    <div class="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
      <a href="../index.html" class="flex items-center gap-2.5 shrink-0 hover:opacity-90 transition">
        <div class="w-8 h-8 rounded-lg bg-[#006bb6] dark:bg-[#0284c7] flex items-center justify-center shrink-0">
          <svg viewBox="0 0 24 24" class="w-5 h-5 text-white" fill="none" aria-hidden="true">
            <circle cx="9.5" cy="9.5" r="3.2" fill="#fbbf24"/>
            <path d="M6.5 18.5h10.2a3.8 3.8 0 0 0 .5-7.55 5.2 5.2 0 0 0-9.95-1.45A3.5 3.5 0 0 0 6.5 18.5Z" fill="#ffffff"/>
          </svg>
        </div>
        <span class="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">МетеоПортал</span>
      </a>
      <nav class="flex items-center gap-1 sm:gap-2 text-xs font-medium">
        <a href="../anomalies.html" class="site-nav-link hidden sm:inline-flex">Аномалии</a>
        <a href="../snow.html" class="site-nav-link hidden sm:inline-flex">Снег</a>
        <a href="../models.html" class="site-nav-link hidden sm:inline-flex">Модели</a>
        <a href="../articles.html" class="site-nav-link hidden sm:inline-flex">Журнал</a>
        <a href="${terminalUrl}" class="btn-primary">Полный прогноз →</a>
      </nav>
    </div>
  </header>

  <!-- Main Content -->
  <main class="flex-grow max-w-6xl mx-auto px-4 py-6 sm:py-8 w-full space-y-5">

    <!-- Breadcrumbs -->
    <nav class="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
      <a href="../index.html" class="hover:text-sky-700 dark:hover:text-sky-400 transition">Главная</a>
      <span>/</span>
      <a href="../index.html#catalog" class="hover:text-sky-700 dark:hover:text-sky-400 transition">Метеостанции ВМО</a>
      <span>/</span>
      <span class="text-slate-900 dark:text-slate-200 font-medium">${st.name}</span>
    </nav>

    <!-- Hero Card -->
    <div class="glass-card rounded-2xl p-5 sm:p-7 space-y-5">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="inline-flex items-center space-x-2 text-xs font-mono text-sky-700 dark:text-sky-400 mb-1.5">
            <span>МС ВМО ${st.wmo || 'сеть'}</span>
            <span>·</span>
            <span>${st.lat.toFixed(4)}°N, ${st.lon.toFixed(4)}°E</span>
            ${st.icao ? `<span>·</span><span>ICAO ${st.icao}</span>` : ''}
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">${st.fullName || st.name}</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">${st.region || 'Российская Федерация'}</p>
        </div>

        <div class="flex items-center">
          <a href="${terminalUrl}" class="btn-primary py-2.5 px-4 text-sm">
            Открыть подробный прогноз →
          </a>
        </div>
      </div>

      <!-- Live Observation Widget (Client side Open-Meteo) -->
      <div id="live-obs-box" class="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center space-x-4">
          <div id="live-temp" class="text-4xl font-bold weather-num font-mono text-slate-900 dark:text-white">--°C</div>
          <div>
            <div id="live-desc" class="text-sm font-semibold text-slate-900 dark:text-white">Загрузка данных...</div>
            <div class="text-xs text-slate-500 dark:text-slate-400">Текущие показатели погоды</div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-700 dark:text-slate-300">
          <div class="px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <span class="text-slate-500 dark:text-slate-400">Ветер:</span> <span id="live-wind" class="font-bold text-slate-900 dark:text-white">-- м/с</span>
          </div>
          <div class="px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <span class="text-slate-500 dark:text-slate-400">Давление:</span> <span id="live-press" class="font-bold text-slate-900 dark:text-white">-- мм</span>
          </div>
          <div class="px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <span class="text-slate-500 dark:text-slate-400">Влажность:</span> <span id="live-hum" class="font-bold text-slate-900 dark:text-white">--%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Station Info & Features Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      
      <!-- Card 1: WMO Specifications -->
      <div class="glass-card rounded-2xl p-5 space-y-3">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">Паспорт станции</h2>
        <ul class="text-xs text-slate-700 dark:text-slate-300 space-y-2 font-mono">
          <li class="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
            <span class="text-slate-500 dark:text-slate-400">Индекс ВМО:</span>
            <span class="text-sky-700 dark:text-sky-400 font-bold">${st.wmo || 'Сетевая'}</span>
          </li>
          <li class="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
            <span class="text-slate-500 dark:text-slate-400">Координаты:</span>
            <span>${st.lat.toFixed(2)}°, ${st.lon.toFixed(2)}°</span>
          </li>
          <li class="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
            <span class="text-slate-500 dark:text-slate-400">Часовой пояс:</span>
            <span>${st.tz || 'Europe/Moscow'}</span>
          </li>
          <li class="flex justify-between pb-0.5">
            <span class="text-slate-500 dark:text-slate-400">Архивный ряд:</span>
            <span class="text-emerald-700 dark:text-emerald-400 font-bold">1890–2026 гг.</span>
          </li>
        </ul>
      </div>

      <!-- Card 2: Climate Norms Intro -->
      <div class="glass-card rounded-2xl p-5 space-y-3">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">Климатическая норма ВМО</h2>
        <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Климатический базис Всемирной метеорологической организации (1991–2020 гг.) для г. ${st.name}. Сравнение текущей температуры со средними многолетними значениями.
        </p>
        <a href="${terminalUrl}&mode=archive" class="inline-block text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline">
          Открыть климатический архив 136 лет →
        </a>
      </div>

      <!-- Card 3: Numerical Models -->
      <div class="glass-card rounded-2xl p-5 space-y-3">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">Мировые модели погоды</h2>
        <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Для точки ${st.name} доступно сопоставление 5 независимых моделей: ECMWF IFS (9 км), DWD ICON (13 км), NOAA GFS (13 км), WeatherNext 2 и CMC GEM.
        </p>
        <a href="${terminalUrl}&mode=models" class="inline-block text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline">
          Сравнить прогнозы 5 моделей →
        </a>
      </div>

    </div>

    <!-- SEO Text Block -->
    <div class="glass-card rounded-2xl p-5 sm:p-6 space-y-3">
      <h2 class="text-base font-bold text-slate-900 dark:text-white">Наблюдения и архив погоды в г. ${st.name}</h2>
      <div class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
        <p>
          Опорная метеорологическая станция <strong>${st.fullName || st.name}</strong> (индекс Всемирной метеорологической организации ${st.wmo || ''}) обеспечивает непрерывный инструментальный мониторинг атмосферных процессов в регионе ${st.region || ''}.
        </p>
        <p>
          На МетеоПортале доступны исторические ряды наблюдений с 1890 по 2026 год, расчёт температурных аномалий, мониторинг снежного покрова и почасовой прогноз осадков.
        </p>
      </div>

      <div class="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2.5">
        <a href="${terminalUrl}" class="btn-primary">
          Почасовой прогноз: ${st.name}
        </a>
        <a href="../snow.html" class="btn-secondary">
          Карта снежного покрова
        </a>
        <a href="../anomalies.html" class="btn-secondary">
          Карта аномалий
        </a>
      </div>
    </div>

  </main>

  <!-- Footer -->
  <footer class="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0f1624] py-6 text-center text-xs text-slate-500 dark:text-slate-400">
    <div class="max-w-6xl mx-auto px-4 space-y-1.5">
      <p>© 2026 МетеоПортал РФ · Независимый информационный агрегатор открытых данных</p>
      <p class="text-[11px] font-mono">Метеостанция ${st.wmo || ''} · ${st.lat.toFixed(4)}°N, ${st.lon.toFixed(4)}°E</p>
    </div>
  </footer>

  <script>
    // Live weather fetch on static page load
    (async function() {
      try {
        const url = 'https://api.open-meteo.com/v1/forecast?latitude=${st.lat}&longitude=${st.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,surface_pressure';
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        const c = data.current || {};
        if (c.temperature_2m != null) {
          const t = Math.round(c.temperature_2m * 10) / 10;
          document.getElementById('live-temp').textContent = (t > 0 ? '+' : '') + t + '°C';
        }
        if (c.wind_speed_10m != null) {
          document.getElementById('live-wind').textContent = Math.round(c.wind_speed_10m * 10) / 10 + ' м/с';
        }
        if (c.surface_pressure != null) {
          document.getElementById('live-press').textContent = Math.round(c.surface_pressure * 0.750062) + ' мм';
        }
        if (c.relative_humidity_2m != null) {
          document.getElementById('live-hum').textContent = c.relative_humidity_2m + '%';
        }
        document.getElementById('live-desc').textContent = 'Погода сейчас (Open-Meteo / WMO)';
      } catch(e) {
        console.error("Live fetch error:", e);
      }
    })();
  </script>
</body>
</html>`;

  fs.writeFileSync(filePath, html, 'utf-8');
  generatedCount++;
}

console.log(`Successfully generated ${generatedCount} static city pages in /city/`);

// Update sitemap.xml
const sitemapPath = path.join(__dirname, 'sitemap.xml');
const todayStr = new Date().toISOString().split('T')[0];

const corePages = [
  { url: 'https://meteocenter-rf.github.io/', priority: '1.0', changefreq: 'hourly' },
  { url: 'https://meteocenter-rf.github.io/index.html', priority: '1.0', changefreq: 'hourly' },
  { url: 'https://meteocenter-rf.github.io/anomalies.html', priority: '0.9', changefreq: 'hourly' },
  { url: 'https://meteocenter-rf.github.io/snow.html', priority: '0.9', changefreq: 'hourly' },
  { url: 'https://meteocenter-rf.github.io/models.html', priority: '0.9', changefreq: 'daily' },
  { url: 'https://meteocenter-rf.github.io/articles.html', priority: '0.8', changefreq: 'weekly' },
  { url: 'https://meteocenter-rf.github.io/card.html', priority: '0.7', changefreq: 'daily' }
];

let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
`;

for (const p of corePages) {
  xml += `  <url>
    <loc>${p.url}</loc>
    <lastmod>${todayStr}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>
`;
}

for (const u of cityUrls) {
  xml += `  <url>
    <loc>${u}</loc>
    <lastmod>${todayStr}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
`;
}

xml += `</urlset>\n`;

fs.writeFileSync(sitemapPath, xml, 'utf-8');
console.log(`Successfully updated sitemap.xml with ${corePages.length + cityUrls.length} clean URLs!`);
