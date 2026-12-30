import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const indexHtmlPath = path.join(__dirname, 'index.html');
const indexContent = fs.readFileSync(indexHtmlPath, 'utf-8');

const catalogMatch = indexContent.match(/const\s+WMO_STATIONS_CATALOG\s*=\s*(\[[\s\S]*?\]);/);
if (!catalogMatch) {
  console.error("Could not find WMO_STATIONS_CATALOG in index.html");
  process.exit(1);
}

let catalog = [];
try {
  catalog = new Function(`return ${catalogMatch[1]};`)();
  console.log(`Loaded ${catalog.length} stations from WMO_STATIONS_CATALOG`);
} catch (e) {
  console.error("Error evaluating catalog:", e);
  process.exit(1);
}

const validCatalog = catalog.filter(s => s && s.id && s.name);

const cityDir = path.join(__dirname, 'city');
if (!fs.existsSync(cityDir)) {
  fs.mkdirSync(cityDir, { recursive: true });
}

function escapeHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

let generatedCount = 0;
const cityUrls = [];

for (let idx = 0; idx < validCatalog.length; idx++) {
  const st = validCatalog[idx];
  const fileName = `${st.id}.html`;
  const filePath = path.join(cityDir, fileName);
  cityUrls.push(`https://meteocenter-rf.github.io/city/${fileName}`);

  const safeName = escapeHtml(st.name);
  const safeFull = escapeHtml(st.fullName || st.name);
  const safeRegion = escapeHtml(st.region || 'Российская Федерация');
  const pageTitle = `${safeName} — Погода сейчас, прогноз на 5 дней и архив ВМО #${st.wmo || ''} | МетеоПортал`;
  const metaDesc = `Фактическая погода и прогноз на 5 дней, опорная метеостанция ВМО #${st.wmo || ''} (${safeFull}), климатические нормы 1991–2020 и архив погоды 1890–2026 в г. ${safeName} (${safeRegion}).`;
  const canonicalUrl = `https://meteocenter-rf.github.io/city/${fileName}`;
  const terminalUrl = `../index.html?city=${encodeURIComponent(st.name)}`;

  // 8 rotating cross-linked neighboring/other city pages for internal SEO depth
  const crossLinks = [];
  for (let k = 1; k <= 8; k++) {
    const other = validCatalog[(idx + k * 7) % validCatalog.length];
    if (other && other.id !== st.id) {
      crossLinks.push(`<a href="${other.id}.html" class="px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-500 hover:text-sky-700 dark:hover:text-sky-300 transition text-xs font-medium">${escapeHtml(other.name)}</a>`);
    }
  }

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
  <meta property="og:image" content="https://meteocenter-rf.github.io/og-preview.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:site_name" content="МетеоПортал РФ">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="https://meteocenter-rf.github.io/og-preview.png">

  <link rel="icon" type="image/svg+xml" href="../favicon.svg">
  <link rel="alternate icon" href="../favicon.ico">

  <!-- Fonts & Styles -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&family=JetBrains+Mono:wght@400;600&family=Onest:wght@500;600;700;800&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      darkMode: 'class',
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'Onest', '-apple-system', 'sans-serif'],
            display: ['Onest', 'Inter', '-apple-system', 'sans-serif'],
            mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
          }
        }
      }
    };
  </script>
  <link rel="stylesheet" href="../meteo-theme.css?v=3">
  <script src="../meteo_icons.js?v=3"></script>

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
          { "@type": "ListItem", "position": 3, "name": ${JSON.stringify(st.name)}, "item": ${JSON.stringify(canonicalUrl)} }
        ]
      },
      {
        "@type": "Place",
        "name": ${JSON.stringify(st.fullName || st.name)},
        "address": {
          "@type": "PostalAddress",
          "addressLocality": ${JSON.stringify(st.name)},
          "addressRegion": ${JSON.stringify(st.region || 'РФ')},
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
          <svg viewBox="0 0 32 32" class="w-6 h-6" fill="none" aria-hidden="true">
            <circle cx="20.5" cy="11.5" r="5.2" fill="#fde047"/>
            <path d="M8.5 23h14.3a4.1 4.1 0 0 0 .3-8.2 5.9 5.9 0 0 0-11.2-1.8 4.6 4.6 0 0 0-3.4 10Z" fill="#ffffff"/>
          </svg>
        </div>
        <span class="text-[15px] font-bold tracking-tight text-slate-900 dark:text-white">МетеоПортал</span>
      </a>
      <nav aria-label="Основная навигация" class="flex items-center gap-1 sm:gap-1.5 text-xs font-medium">
        <a href="../anomalies.html" class="site-nav-link hidden md:inline-flex">Аномалии</a>
        <a href="../snow.html" class="site-nav-link hidden md:inline-flex">Снег</a>
        <a href="../models.html" class="site-nav-link hidden md:inline-flex">Модели</a>
        <a href="../articles.html" class="site-nav-link hidden lg:inline-flex">Журнал</a>
        <a href="../services.html?city=${encodeURIComponent(st.name)}" class="site-nav-link hidden sm:inline-flex">Услуги</a>
        <button type="button" data-sky-motion-toggle onclick="if(window.toggleMeteoSkyMotion) toggleMeteoSkyMotion()" class="header-icon-btn header-icon-btn-bordered hidden sm:inline-flex" aria-label="Пауза анимации облаков" title="Остановить движение облаков">
          <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor"/></svg>
        </button>
        <a href="${terminalUrl}" class="btn-primary !min-h-[34px] !py-1.5 !px-3">Полный прогноз →</a>
      </nav>
    </div>
  </header>

  <!-- Main Content -->
  <main class="flex-grow max-w-6xl mx-auto px-4 py-6 sm:py-8 w-full space-y-5">

    <!-- Breadcrumbs -->
    <nav aria-label="Хлебные крошки" class="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
      <a href="../index.html" class="hover:text-sky-700 dark:hover:text-sky-400 transition">Главная</a>
      <span>/</span>
      <a href="../index.html#catalog" class="hover:text-sky-700 dark:hover:text-sky-400 transition">Метеостанции ВМО</a>
      <span>/</span>
      <span class="text-slate-900 dark:text-slate-200 font-medium">${safeName}</span>
    </nav>

    <!-- Hero Card -->
    <div class="glass-card hero-sky-cloudy rounded-2xl p-5 sm:p-7 space-y-5">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div class="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono text-sky-700 dark:text-sky-400 mb-1.5">
            <span>МС ВМО ${st.wmo || 'сеть'}</span>
            <span>·</span>
            <span>${st.lat.toFixed(4)}°N, ${st.lon.toFixed(4)}°E</span>
            ${st.icao ? `<span>·</span><span>ICAO ${escapeHtml(st.icao)}</span>` : ''}
          </div>
          <h1 class="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">${safeFull}</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">${safeRegion}</p>
        </div>

        <div class="flex items-center gap-2">
          <a href="${terminalUrl}" class="btn-primary py-2.5 px-4 text-sm">
            Открыть подробный прогноз →
          </a>
        </div>
      </div>

      <!-- Live Observation Widget (Frosted Glass + Sculpted Living SVG Icons) -->
      <div id="live-obs-box" class="p-4 sm:p-5 rounded-2xl glass-tile flex flex-wrap items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div id="live-icon" class="w-20 h-[72px] flex items-center justify-center shrink-0"></div>
          <div>
            <div id="live-temp" class="hero-temp-display weather-num text-slate-900 dark:text-white">--°C</div>
            <div id="live-desc" class="text-sm font-semibold text-slate-800 dark:text-slate-100 mt-1">Загрузка данных...</div>
            <div class="text-[11px] text-slate-600 dark:text-slate-300">Open-Meteo / ECMWF · обновление онлайн</div>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 text-xs font-mono text-slate-700 dark:text-slate-200">
          <div class="px-3.5 py-2.5 rounded-xl glass-pill">
            <span class="text-slate-500 dark:text-slate-400">Ветер:</span> <span id="live-wind" class="font-bold text-slate-900 dark:text-white">-- м/с</span>
          </div>
          <div class="px-3.5 py-2.5 rounded-xl glass-pill">
            <span class="text-slate-500 dark:text-slate-400">Давление:</span> <span id="live-press" class="font-bold text-slate-900 dark:text-white">-- мм</span>
          </div>
          <div class="px-3.5 py-2.5 rounded-xl glass-pill">
            <span class="text-slate-500 dark:text-slate-400">Влажность:</span> <span id="live-hum" class="font-bold text-slate-900 dark:text-white">--%</span>
          </div>
        </div>
      </div>

      <!-- Live 5-Day Mini Forecast Strip -->
      <div id="live-5d-wrap" class="space-y-2.5">
        <div class="text-xs font-semibold text-slate-700 dark:text-slate-200">Прогноз на 5 дней</div>
        <div id="live-5d-grid" class="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          ${Array.from({ length: 5 }).map(() => `<div class="min-h-[126px] rounded-2xl glass-tile animate-pulse"></div>`).join('')}
        </div>
      </div>
    </div>

    <!-- RSYA Ad Slot (Zero-CLS, collapsed until enabled in monetization.js) -->
    <div class="rsya-slot" data-meteo-rsya="cityBanner" aria-label="Рекламный блок"></div>

    <!-- Station Info & Features Grid -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <span>${escapeHtml(st.tz || 'Europe/Moscow')}</span>
          </li>
          <li class="flex justify-between pb-0.5">
            <span class="text-slate-500 dark:text-slate-400">Архивный ряд:</span>
            <span class="text-emerald-700 dark:text-emerald-400 font-bold">1890–2026 гг.</span>
          </li>
        </ul>
      </div>

      <div class="glass-card rounded-2xl p-5 space-y-3">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">Климатическая норма ВМО</h2>
        <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Климатический базис Всемирной метеорологической организации (1991–2020 гг.) для г. ${safeName}. Сравнение текущей температуры со средними многолетними значениями.
        </p>
        <a href="${terminalUrl}&mode=archive" class="inline-block text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline">
          Открыть климатический архив 136 лет →
        </a>
      </div>

      <div class="glass-card rounded-2xl p-5 space-y-3">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">Мировые модели погоды</h2>
        <p class="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
          Для точки ${safeName} доступно сопоставление 5 независимых моделей: ECMWF IFS (9 км), DWD ICON (13 км), NOAA GFS (13 км), WeatherNext 2 и CMC GEM.
        </p>
        <a href="${terminalUrl}&mode=models" class="inline-block text-xs font-semibold text-sky-700 dark:text-sky-400 hover:underline">
          Сравнить прогнозы 5 моделей →
        </a>
      </div>
    </div>

    <!-- Monetization & Commercial Services Hub -->
    <div data-meteo-monetize="city" data-city="${safeName}"></div>

    <!-- SEO Text & Internal Linking Block -->
    <div class="glass-card rounded-2xl p-5 sm:p-6 space-y-4">
      <div class="space-y-2">
        <h2 class="text-base font-bold text-slate-900 dark:text-white">Наблюдения и архив погоды в г. ${safeName}</h2>
        <div class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
          <p>
            Опорная метеорологическая станция <strong>${safeFull}</strong> (индекс Всемирной метеорологической организации ${st.wmo || ''}) обеспечивает непрерывный инструментальный мониторинг атмосферных процессов в регионе ${safeRegion}.
          </p>
          <p>
            На МетеоПортале доступны исторические ряды наблюдений с 1890 по 2026 год, расчёт температурных аномалий, мониторинг снежного покрова и почасовой прогноз осадков.
          </p>
        </div>
      </div>

      <div class="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
        <div class="text-xs font-semibold text-slate-600 dark:text-slate-300">Погода в других городах</div>
        <div class="flex flex-wrap gap-1.5">
          ${crossLinks.join('\n          ')}
        </div>
      </div>

      <div class="pt-3 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-2.5">
        <a href="${terminalUrl}" class="btn-primary">Почасовой прогноз: ${safeName}</a>
        <a href="../snow.html" class="btn-secondary">Карта снежного покрова</a>
        <a href="../anomalies.html" class="btn-secondary">Карта аномалий</a>
        <a href="../services.html?pkg=archive&city=${encodeURIComponent(st.name)}" class="btn-secondary">Заказать архив Excel</a>
      </div>
    </div>

  </main>

  <!-- Footer -->
  <footer class="site-footer py-6 text-center text-xs text-slate-600 dark:text-slate-300">
    <div class="max-w-6xl mx-auto px-4 space-y-1.5">
      <p>© 2026 МетеоПортал РФ · Независимый информационный агрегатор открытых данных</p>
      <p class="text-[11px] font-mono">Метеостанция ${st.wmo || ''} · ${st.lat.toFixed(4)}°N, ${st.lon.toFixed(4)}°E</p>
    </div>
  </footer>

  <script>
    (async function() {
      try {
        const url = 'https://api.open-meteo.com/v1/forecast?latitude=${st.lat}&longitude=${st.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,surface_pressure,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&forecast_days=5&timezone=${encodeURIComponent(st.tz || 'auto')}&wind_speed_unit=ms';
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        const c = data.current || {};
        const wmo = c.weather_code != null ? Number(c.weather_code) : 2;
        const isDay = c.is_day != null ? Number(c.is_day) : 1;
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
        const iconEl = document.getElementById('live-icon');
        if (iconEl && typeof getMeteoIconSvg === 'function') {
          iconEl.innerHTML = getMeteoIconSvg(wmo, isDay, 82);
        }
        if (typeof window.setMeteoAtmosphere === 'function') {
          window.setMeteoAtmosphere(wmo, isDay);
        }
        const descEl = document.getElementById('live-desc');
        if (descEl && typeof getWmoDescription === 'function') {
          descEl.textContent = getWmoDescription(wmo);
        }

        const daily = data.daily || {};
        const grid = document.getElementById('live-5d-grid');
        if (grid && Array.isArray(daily.time) && daily.time.length) {
          const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
          grid.innerHTML = daily.time.slice(0, 5).map((ds, i) => {
            const dt = new Date(ds + 'T12:00:00');
            const label = i === 0 ? 'Сегодня' : (i === 1 ? 'Завтра' : dayNames[dt.getDay()]);
            const dateNum = ds.slice(8, 10) + '.' + ds.slice(5, 7);
            const dw = daily.weather_code && daily.weather_code[i] != null ? Number(daily.weather_code[i]) : 2;
            const tmax = daily.temperature_2m_max && daily.temperature_2m_max[i] != null ? Math.round(daily.temperature_2m_max[i]) : 0;
            const tmin = daily.temperature_2m_min && daily.temperature_2m_min[i] != null ? Math.round(daily.temperature_2m_min[i]) : 0;
            const pr = daily.precipitation_sum && daily.precipitation_sum[i] != null ? Number(daily.precipitation_sum[i]).toFixed(1) : '0.0';
            const ic = typeof getMeteoIconSvg === 'function' ? getMeteoIconSvg(dw, 1, 44) : '';
            const fmt = v => (v > 0 ? '+' + v : '' + v) + '°';
            return '<div class="rounded-2xl glass-tile glass-tile-interactive p-3 text-center flex flex-col items-center gap-1.5">' +
              '<div class="text-xs font-semibold text-slate-800 dark:text-slate-100">' + label + ' <span class="text-[11px] font-normal text-slate-500 dark:text-slate-400">' + dateNum + '</span></div>' +
              '<div class="min-h-[46px] flex items-center justify-center">' + ic + '</div>' +
              '<div class="text-[15px] font-bold font-mono text-slate-900 dark:text-white">' + fmt(tmax) + ' <span class="text-xs font-medium text-slate-500 dark:text-slate-300">' + fmt(tmin) + '</span></div>' +
              '<div class="text-[11px] font-mono text-sky-700 dark:text-sky-300">' + (Number(pr) >= 0.1 ? pr + ' мм' : 'сухо') + '</div>' +
            '</div>';
          }).join('');
        }
      } catch(e) {
        console.warn("Live fetch error:", e);
      }
    })();
  </script>
  <script src="../monetization.js?v=3" defer></script>
</body>
</html>`;

  fs.writeFileSync(filePath, html, 'utf-8');
  generatedCount++;
}

console.log(`Successfully generated ${generatedCount} static city pages in /city/`);

// Update sitemap.xml (including services.html)
const sitemapPath = path.join(__dirname, 'sitemap.xml');
const todayStr = new Date().toISOString().split('T')[0];

const corePages = [
  { url: 'https://meteocenter-rf.github.io/', priority: '1.0', changefreq: 'hourly' },
  { url: 'https://meteocenter-rf.github.io/index.html', priority: '1.0', changefreq: 'hourly' },
  { url: 'https://meteocenter-rf.github.io/anomalies.html', priority: '0.9', changefreq: 'hourly' },
  { url: 'https://meteocenter-rf.github.io/snow.html', priority: '0.9', changefreq: 'hourly' },
  { url: 'https://meteocenter-rf.github.io/models.html', priority: '0.9', changefreq: 'daily' },
  { url: 'https://meteocenter-rf.github.io/articles.html', priority: '0.8', changefreq: 'weekly' },
  { url: 'https://meteocenter-rf.github.io/services.html', priority: '0.8', changefreq: 'weekly' },
  { url: 'https://meteocenter-rf.github.io/card.html', priority: '0.7', changefreq: 'daily' }
];

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

for (const p of corePages) {
  xml += `  <url>\n    <loc>${p.url}</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>\n`;
}

for (const u of cityUrls) {
  xml += `  <url>\n    <loc>${u}</loc>\n    <lastmod>${todayStr}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
}

xml += `</urlset>\n`;

fs.writeFileSync(sitemapPath, xml, 'utf-8');
console.log(`Successfully updated sitemap.xml with ${corePages.length + cityUrls.length} clean URLs!`);
