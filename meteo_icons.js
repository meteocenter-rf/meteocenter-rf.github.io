/**
 * MeteoPortal — Studio-Grade Vector Meteorological Icon & Stepped Ribbon Visualizer
 * - Organic asymmetrical multi-puff cumulus geometry with soft lighting & translucent ambient strokes
 * - Clearly visible sun/moon peeking on codes 1 & 2, dual-layer cloud bank on overcast (3), fog bands on 45/48
 * - Crisp gradient teardrops, 6-branch crystalline snowflakes, glowing lightning & refined blizzard badge
 * - Balanced atmospheric shading for both light (#ffffff) and dark (#131b2b) surfaces
 * - Backward-compatible exports + resolveWmoCode(wmo, desc)
 */

(function (root, factory) {
  if (typeof define === 'function' && define.amd) {
    define([], factory);
  } else if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    const exports = factory();
    root.resolveWmoCode = exports.resolveWmoCode;
    root.getWmoDescription = exports.getWmoDescription;
    root.renderDetailedMeteoIcon = exports.renderDetailedMeteoIcon;
    root.getMeteoIconSvg = exports.getMeteoIconSvg;
    root.buildGismeteoDays = exports.buildGismeteoDays;
    root.buildGismeteoFlawlessDays = exports.buildGismeteoDays;
    root.renderGismeteoFlawless = exports.renderGismeteoFlawless;
    root.renderGismeteoVisualizer = exports.renderGismeteoFlawless;
  }
}(typeof self !== 'undefined' ? self : this, function () {

  let _uidSeq = 0;

  const WMO_DESCRIPTIONS = {
    0: 'Ясно',
    1: 'Преимущественно ясно',
    2: 'Переменная облачность',
    3: 'Пасмурно',
    45: 'Туман',
    48: 'Изморозь',
    51: 'Слабая морось',
    53: 'Умеренная морось',
    55: 'Плотная морось',
    56: 'Ледяная морось',
    57: 'Плотная ледяная морось',
    61: 'Небольшой дождь',
    63: 'Умеренный дождь',
    65: 'Сильный дождь',
    66: 'Ледяной дождь',
    67: 'Сильный ледяной дождь',
    68: 'Небольшой мокрый снег',
    69: 'Мокрый снег',
    71: 'Небольшой снег',
    73: 'Снегопад',
    75: 'Сильный снегопад',
    77: 'Снежные зерна',
    80: 'Слабый ливень',
    81: 'Умеренный ливень',
    82: 'Сильный ливень',
    85: 'Небольшой снегопад',
    86: 'Сильная метель',
    95: 'Гроза',
    96: 'Гроза с градом',
    99: 'Сильная гроза с градом'
  };

  function getWmoDescription(code) {
    return WMO_DESCRIPTIONS[parseInt(code, 10)] || 'Переменная облачность';
  }

  /**
   * Resolves a reliable WMO weather code from an optional numeric code and Russian description string.
   * Ensures Hero & Sticky Ribbon icons always match actual weather text even on cached bundles without `wmo`.
   */
  function resolveWmoCode(wmo, desc) {
    if (wmo !== null && wmo !== undefined && wmo !== '' && !isNaN(Number(wmo))) {
      return Number(wmo);
    }
    const t = String(desc || '').toLowerCase().replace(/ё/g, 'е');
    if (!t) return 2;
    if (t.includes('гроз')) return t.includes('град') ? 96 : 95;
    if (t.includes('метел') || t.includes('сильн') && t.includes('снег')) return 75;
    if (t.includes('ледян') && t.includes('дожд')) return 66;
    if (t.includes('ледян') && t.includes('морос')) return 56;
    if (t.includes('мокр') && t.includes('снег') || (t.includes('дожд') && t.includes('снег'))) return 68;
    if (t.includes('снегопад')) return t.includes('небольш') || t.includes('слаб') ? 71 : 73;
    if (t.includes('снеж') || t.includes('снег')) return t.includes('небольш') || t.includes('слаб') ? 71 : 73;
    if (t.includes('ливен')) return t.includes('сильн') ? 82 : (t.includes('слаб') || t.includes('небольш') ? 80 : 81);
    if (t.includes('дожд')) {
      if (t.includes('сильн')) return 65;
      if (t.includes('небольш') || t.includes('слаб')) return 61;
      return 63;
    }
    if (t.includes('морос')) return t.includes('плотн') || t.includes('сильн') ? 55 : (t.includes('умерен') ? 53 : 51);
    if (t.includes('измор')) return 48;
    if (t.includes('туман') || t.includes('дымк')) return 45;
    if (t.includes('пасмур') || t.includes('сплошн')) return 3;
    if (t.includes('перемен') || t.includes('облачн')) {
      if (t.includes('малообл') || t.includes('преимущ') || t.includes('небольш')) return 1;
      return 2;
    }
    if (t.includes('малообл') || t.includes('преимущ')) return 1;
    if (t.includes('ясн') || t.includes('солнеч')) return 0;
    return 2;
  }

  function escapeAttr(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function ruDaysWord(n) {
    const abs = Math.abs(parseInt(n, 10) || 0) % 100;
    const last = abs % 10;
    if (abs >= 11 && abs <= 19) return `${n} дней`;
    if (last === 1) return `${n} день`;
    if (last >= 2 && last <= 4) return `${n} дня`;
    return `${n} дней`;
  }

  // Organic multi-puff cumulus paths on viewBox="0 0 64 56"
  // Full lush asymmetric cumulus (base y=41, left puff smaller, tall central-left dome, sloped right puff)
  const CLOUD_MAIN = 'M15.5 41.5h30.2c4.9 0 8.8-3.5 8.8-8 0-4.1-3.1-7.4-7.2-7.9-1.1-5.8-6.1-10.1-12.2-10.1-5.1 0-9.6 3.1-11.4 7.7-0.8-0.2-1.7-0.4-2.6-0.4-5.2 0-9.5 4-9.8 9.1-0.2 5.2 3.8 9.6 9.2 9.6z';
  // Compact airy puff for code 1 (tucked lower-left so sun/moon is ~75% visible!)
  const CLOUD_SMALL = 'M14 43.2h22.5c3.8 0 6.8-2.7 6.8-6.2 0-3.1-2.3-5.6-5.4-6-1-4.2-4.7-7.2-9.2-7.2-3.9 0-7.2 2.3-8.6 5.6-.6-.2-1.3-.3-2-.3-4 0-7.3 3.1-7.5 7-.1 3.9 2.9 7.1 7.4 7.1z';
  // Upper-offset cumulus for precipitation/snow/storm icons (leaves room at y=36..54 for crisp drops/flakes)
  const CLOUD_HIGH = 'M15.8 34.8h29.8c4.8 0 8.6-3.4 8.6-7.8 0-4-3.1-7.3-7.1-7.8-1-5.7-6-9.9-12-9.9-5 0-9.4 3-11.2 7.5-.8-.2-1.7-.4-2.6-.4-5.1 0-9.4 3.9-9.6 8.9-.2 5.1 3.7 9.5 9.1 9.5z';
  // Distinct darker rear cumulus shifted upper-right for overcast depth
  const CLOUD_REAR = 'M25.5 31.2h25.4c4.1 0 7.4-2.9 7.4-6.7 0-3.4-2.7-6.2-6.1-6.6-.9-4.8-5.1-8.4-10.2-8.4-4.3 0-8 2.6-9.6 6.4-.7-.2-1.4-.3-2.1-.3-4.4 0-8 3.3-8.2 7.6-.2 4.3 3.1 8 7.6 8z';
  // Mist cloud for fog (45/48)
  const CLOUD_FOG = 'M16.5 30.8h28.8c4.5 0 8.1-3.2 8.1-7.3 0-3.7-2.9-6.8-6.7-7.2-1-5.3-5.6-9.3-11.3-9.3-4.7 0-8.8 2.8-10.5 7-.8-.2-1.6-.3-2.4-.3-4.8 0-8.8 3.6-9 8.3-.2 4.8 3.5 8.8 8.5 8.8z';

  function renderDetailedMeteoIcon(slot, size = 48) {
    const code = resolveWmoCode(slot && slot.code, slot && slot.desc);
    const isDay = (slot && (slot.isDay === 0 || slot.isDay === false)) ? 0 : 1;
    const isBlizz = Boolean(slot && (slot.isBlizzard || (slot.gust >= 13 && (code >= 71 && code <= 86))));
    let stars = (slot && typeof slot.stars === 'number') ? slot.stars : 0;
    let drops = (slot && typeof slot.drops === 'number') ? slot.drops : 0;

    // Auto-derive precip counts if caller didn't pre-populate stars/drops
    if (stars === 0 && drops === 0) {
      if (code === 71 || code === 77) stars = 1;
      else if (code === 73 || code === 85) stars = 2;
      else if (code === 75 || code === 86) stars = 4;
      else if (code === 51 || code === 61) drops = 1;
      else if (code === 53 || code === 63 || code === 80) drops = 2;
      else if (code === 55 || code === 81) drops = 3;
      else if (code === 65 || code === 82) drops = 4;
      else if (code === 56 || code === 57 || code === 66 || code === 67 || code === 68 || code === 69) {
        stars = 1; drops = 1;
      }
    }

    const uid = 'mc' + (++_uidSeq);
    const label = escapeAttr(getWmoDescription(code));
    const width = size;
    const height = Math.round(size * 0.875);

    // Reusable SVG celestial bodies
    function sunMarkup(cx, cy, r, rayCount) {
      const rays = [];
      const inner = r + 3.0;
      const outer = r + 6.2;
      for (let i = 0; i < rayCount; i++) {
        const a = (i * Math.PI * 2) / rayCount;
        const x1 = (cx + Math.cos(a) * inner).toFixed(1);
        const y1 = (cy + Math.sin(a) * inner).toFixed(1);
        const x2 = (cx + Math.cos(a) * outer).toFixed(1);
        const y2 = (cy + Math.sin(a) * outer).toFixed(1);
        rays.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`);
      }
      return `
        <circle cx="${cx}" cy="${cy}" r="${(r * 1.55).toFixed(1)}" fill="url(#sh_${uid})"/>
        <g stroke="#f59e0b" stroke-width="${r >= 10.5 ? 2.3 : 2.0}" stroke-linecap="round" opacity="0.92">${rays.join('')}</g>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#sg_${uid})"/>
      `;
    }

    function moonMarkup(cx, cy, scale) {
      return `
        <g transform="translate(${cx}, ${cy}) scale(${scale})">
          <circle cx="0" cy="0" r="15" fill="url(#mh_${uid})"/>
          <path d="M5.2 -10.8A11.8 11.8 0 1 0 10.6 5.9A9.4 9.4 0 0 1 5.2 -10.8Z" fill="url(#mg_${uid})" stroke="#d97706" stroke-width="0.65" stroke-linejoin="round"/>
          <path d="M12.5 -10.5l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill="#7dd3fc" opacity="0.95"/>
          <path d="M-12.5 -3.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="#bae6fd" opacity="0.85"/>
        </g>
      `;
    }

    function cloudDefs(kind) {
      // kind: 'fair', 'overcast', 'rain', 'snow', 'fog', 'storm'
      const palettes = {
        fair:     { f: ['#ffffff', '#eef4fb', '#cedbe9'], r: ['#dde7f2', '#b9cadc'], sh: '#64748b', op: '0.20', st: 'rgba(132,152,176,0.38)' },
        overcast: { f: ['#fbfdff', '#e1eaf4', '#bdd0e3'], r: ['#b8c8da', '#889db6'], sh: '#475569', op: '0.24', st: 'rgba(100,116,139,0.36)' },
        rain:     { f: ['#edf3f9', '#cbd9e8', '#99b0c8'], r: ['#9eb2c7', '#7187a1'], sh: '#334155', op: '0.26', st: 'rgba(71,85,105,0.34)' },
        snow:     { f: ['#f7fbff', '#e0ecf7', '#bccfe4'], r: ['#c5d7ea', '#9bb3cc'], sh: '#475569', op: '0.22', st: 'rgba(100,126,154,0.36)' },
        fog:      { f: ['#f4f8fc', '#dce6f0', '#b7c8da'], r: ['#cfdbe8', '#a6b9cd'], sh: '#64748b', op: '0.18', st: 'rgba(120,140,162,0.30)' },
        storm:    { f: ['#8296ad', '#4c5f77', '#2b3b50'], r: ['#5d728a', '#314257'], sh: '#0f172a', op: '0.32', st: 'rgba(148,163,184,0.28)' }
      };
      const p = palettes[kind] || palettes.fair;
      return `
        <linearGradient id="cf_${uid}" x1="25%" y1="0%" x2="55%" y2="100%">
          <stop offset="0%" stop-color="${p.f[0]}"/>
          <stop offset="56%" stop-color="${p.f[1]}"/>
          <stop offset="100%" stop-color="${p.f[2]}"/>
        </linearGradient>
        <linearGradient id="cr_${uid}" x1="0%" y1="0%" x2="40%" y2="100%">
          <stop offset="0%" stop-color="${p.r[0]}"/>
          <stop offset="100%" stop-color="${p.r[1]}"/>
        </linearGradient>
        <radialGradient id="cl_${uid}" cx="38%" cy="28%" r="52%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="${kind === 'storm' ? '0.24' : '0.82'}"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
        <filter id="cs_${uid}" x="-15%" y="-15%" width="130%" height="145%">
          <feDropShadow dx="0" dy="2.6" stdDeviation="2.3" flood-color="${p.sh}" flood-opacity="${p.op}"/>
        </filter>
        <filter id="csr_${uid}" x="-15%" y="-15%" width="130%" height="140%">
          <feDropShadow dx="0" dy="1.8" stdDeviation="1.6" flood-color="${p.sh}" flood-opacity="0.16"/>
        </filter>
      `;
    }

    const commonCelestialDefs = `
      <radialGradient id="sg_${uid}" cx="36%" cy="32%" r="68%">
        <stop offset="0%" stop-color="#fff9db"/>
        <stop offset="38%" stop-color="#fde047"/>
        <stop offset="76%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#f59e0b"/>
      </radialGradient>
      <radialGradient id="sh_${uid}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.34"/>
        <stop offset="65%" stop-color="#fbbf24" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="mg_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fef9c3"/>
        <stop offset="55%" stop-color="#fde047"/>
        <stop offset="100%" stop-color="#f59e0b"/>
      </linearGradient>
      <radialGradient id="mh_${uid}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fde047" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="#fde047" stop-opacity="0"/>
      </radialGradient>
    `;

    // Specular pillow highlight inside a cloud path
    function cloudHighlight(cx, cy, rx, ry, opacity = 0.72) {
      return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#ffffff" opacity="${opacity}" pointer-events="none"/>`;
    }

    // Glossy tilted teardrop
    function mkDroplet(cx, cy, sc = 1) {
      return `
        <g transform="translate(${cx}, ${cy}) rotate(14) scale(${sc})">
          <path d="M0 -4.8 C2.4 -1.0 3.3 1.4 3.3 2.9 A3.3 3.3 0 0 1 -3.3 2.9 C-3.3 1.4 -2.4 -1.0 0 -4.8 Z" fill="url(#dp_${uid})"/>
          <ellipse cx="-1.05" cy="1.8" rx="0.7" ry="1.4" transform="rotate(-12 -1.05 1.8)" fill="#e0f2fe" opacity="0.82"/>
        </g>
      `;
    }

    // Crisp 6-branch crystalline snowflake (visible on both light and dark surfaces)
    function mkSnowflake(cx, cy, r = 4.2) {
      const a = r * 0.866;
      const b = r * 0.5;
      const branch = (ang) => `
        <g transform="rotate(${ang})">
          <line x1="0" y1="${-r}" x2="0" y2="${r}" stroke="#0ea5e9" stroke-width="1.35" stroke-linecap="round"/>
          <polyline points="${(-r*0.28).toFixed(1)},${(-r*0.72).toFixed(1)} 0,${(-r*0.50).toFixed(1)} ${(r*0.28).toFixed(1)},${(-r*0.72).toFixed(1)}" fill="none" stroke="#38bdf8" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="${(-r*0.28).toFixed(1)},${(r*0.72).toFixed(1)} 0,${(r*0.50).toFixed(1)} ${(r*0.28).toFixed(1)},${(r*0.72).toFixed(1)}" fill="none" stroke="#38bdf8" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      `;
      return `
        <g transform="translate(${cx}, ${cy})">
          ${branch(0)}${branch(60)}${branch(120)}
          <circle cx="0" cy="0" r="${(r * 0.25).toFixed(2)}" fill="#e0f2fe" stroke="#0284c7" stroke-width="0.7"/>
        </g>
      `;
    }

    let defs = '';
    let base = '';
    let precip = '';
    let badge = '';

    // 1. Base Sky & Cloud Layers
    if (code === 0) {
      defs = commonCelestialDefs;
      if (isDay) {
        base = sunMarkup(32, 28, 11.2, 8);
      } else {
        base = moonMarkup(31, 28, 1.18) +
          `<circle cx="48" cy="36" r="1.3" fill="#bae6fd" opacity="0.85"/>`;
      }
    } else if (code === 1) {
      // Mostly clear: ~75% visible prominent Sun or Moon upper-right + compact airy cloud puff lower-left
      defs = commonCelestialDefs + cloudDefs('fair');
      const celestial = isDay ? sunMarkup(39.5, 19.5, 10.0, 8) : moonMarkup(40.5, 19.0, 0.96);
      base = `
        ${celestial}
        <g filter="url(#cs_${uid})">
          <path d="${CLOUD_SMALL}" fill="url(#cf_${uid})" stroke="rgba(132,152,176,0.38)" stroke-width="0.75"/>
          ${cloudHighlight(23.5, 31.0, 7.6, 3.6, 0.80)}
          ${cloudHighlight(34.5, 35.8, 4.4, 2.2, 0.55)}
        </g>
      `;
    } else if (code === 2) {
      // Partly cloudy: bold Sun or Moon clearly ~50% peeking upper-right behind sculpted cumulus
      defs = commonCelestialDefs + cloudDefs('fair');
      const celestial = isDay ? sunMarkup(43.5, 18.0, 9.6, 8) : moonMarkup(43.5, 17.5, 0.92);
      const warmRim = isDay
        ? `<radialGradient id="wr_${uid}" cx="78%" cy="22%" r="48%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.34"/><stop offset="100%" stop-color="#fef08a" stop-opacity="0"/></radialGradient>`
        : '';
      defs += warmRim;
      base = `
        ${celestial}
        <g filter="url(#cs_${uid})">
          <path d="${CLOUD_MAIN}" fill="url(#cf_${uid})" stroke="rgba(132,152,176,0.38)" stroke-width="0.75"/>
          ${isDay ? `<path d="${CLOUD_MAIN}" fill="url(#wr_${uid})"/>` : ''}
          ${cloudHighlight(32.5, 22.8, 9.2, 4.2, 0.78)}
          ${cloudHighlight(19.5, 29.8, 5.2, 2.6, 0.58)}
        </g>
      `;
    } else if (code === 3) {
      // Overcast: distinct dual-layer cloud bank (cool-slate rear + plush silver front)
      defs = cloudDefs('overcast');
      base = `
        <g filter="url(#csr_${uid})">
          <path d="${CLOUD_REAR}" fill="url(#cr_${uid})" stroke="rgba(100,116,139,0.28)" stroke-width="0.65"/>
        </g>
        <g filter="url(#cs_${uid})">
          <path d="${CLOUD_MAIN}" fill="url(#cf_${uid})" stroke="rgba(100,116,139,0.38)" stroke-width="0.75"/>
          ${cloudHighlight(32.5, 22.8, 9.5, 4.0, 0.72)}
          ${cloudHighlight(19.5, 29.8, 5.0, 2.5, 0.50)}
        </g>
      `;
    } else if (code === 45 || code === 48) {
      // Fog / Rime: soft misty cloud over 3 staggered gradient fog bands (+ icy crystal for 48)
      defs = cloudDefs('fog') + `
        <linearGradient id="fg_${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.20"/>
          <stop offset="25%" stop-color="${code === 48 ? '#38bdf8' : '#94a3b8'}" stop-opacity="0.88"/>
          <stop offset="75%" stop-color="${code === 48 ? '#7dd3fc' : '#64748b'}" stop-opacity="0.82"/>
          <stop offset="100%" stop-color="#94a3b8" stop-opacity="0.18"/>
        </linearGradient>
      `;
      base = `
        <g filter="url(#cs_${uid})">
          <path d="${CLOUD_FOG}" fill="url(#cf_${uid})" stroke="rgba(120,140,162,0.30)" stroke-width="0.7"/>
          ${cloudHighlight(32.5, 14.5, 8.8, 3.6, 0.65)}
        </g>
        <rect x="10" y="35.5" width="38" height="3.2" rx="1.6" fill="url(#fg_${uid})"/>
        <rect x="17" y="41.2" width="36" height="3.2" rx="1.6" fill="url(#fg_${uid})" opacity="0.85"/>
        <rect x="12" y="46.9" width="30" height="3.2" rx="1.6" fill="url(#fg_${uid})" opacity="0.65"/>
        ${code === 48 ? mkSnowflake(49.5, 36.5, 3.6) : ''}
      `;
    } else if (code >= 95) {
      // Thunderstorm / Hail: dramatic layered storm cumulus + glowing bolt + streaks / hail
      defs = cloudDefs('storm') + `
        <linearGradient id="blt_${uid}" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stop-color="#fef9c3"/>
          <stop offset="45%" stop-color="#fde047"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
        <filter id="bglow_${uid}" x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="0" stdDeviation="2.0" flood-color="#fbbf24" flood-opacity="0.65"/>
        </filter>
        <linearGradient id="dp_${uid}" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stop-color="#7dd3fc"/>
          <stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
      `;
      base = `
        <g filter="url(#csr_${uid})">
          <path d="${CLOUD_REAR}" fill="url(#cr_${uid})" stroke="rgba(148,163,184,0.22)" stroke-width="0.6"/>
        </g>
        <g filter="url(#cs_${uid})">
          <path d="${CLOUD_HIGH}" fill="url(#cf_${uid})" stroke="rgba(148,163,184,0.32)" stroke-width="0.7"/>
          ${cloudHighlight(32.5, 16.5, 8.8, 3.4, 0.28)}
        </g>
      `;
      precip = `
        ${mkDroplet(18.5, 42.5, 0.85)}
        ${code >= 96 ? `<circle cx="44.5" cy="42.5" r="2.6" fill="#f0f9ff" stroke="#7dd3fc" stroke-width="0.9"/><circle cx="40.5" cy="49.2" r="2.1" fill="#e0f2fe" stroke="#38bdf8" stroke-width="0.8"/>` : mkDroplet(44.5, 43.0, 0.85)}
        <polygon points="35.2,29.5 26.2,42.5 32.0,42.5 28.4,53.2 40.6,38.4 34.6,38.4" fill="url(#blt_${uid})" stroke="#d97706" stroke-width="0.65" stroke-linejoin="round" filter="url(#bglow_${uid})"/>
      `;
    } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
      // Snow / Snowfall / Blizzard
      defs = cloudDefs('snow');
      base = `
        <g filter="url(#csr_${uid})">
          <path d="${CLOUD_REAR}" fill="url(#cr_${uid})" stroke="rgba(100,126,154,0.26)" stroke-width="0.65"/>
        </g>
        <g filter="url(#cs_${uid})">
          <path d="${CLOUD_HIGH}" fill="url(#cf_${uid})" stroke="rgba(100,126,154,0.36)" stroke-width="0.75"/>
          ${cloudHighlight(32.5, 16.5, 9.2, 3.6, 0.78)}
        </g>
      `;
    } else {
      // Rain, drizzle, freezing rain, sleet, convective showers (80/81 get sun peeking on daytime!)
      const isShowers = (code === 80 || code === 81) && isDay;
      const isHeavy = (code === 65 || code === 82 || code === 55);
      defs = (isShowers ? commonCelestialDefs : '') + cloudDefs(isHeavy ? 'storm' : 'rain') + `
        <linearGradient id="dp_${uid}" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
      `;
      const rearOrSun = isShowers
        ? sunMarkup(44.5, 13.5, 7.6, 7)
        : `<g filter="url(#csr_${uid})"><path d="${CLOUD_REAR}" fill="url(#cr_${uid})" stroke="rgba(71,85,105,0.25)" stroke-width="0.6"/></g>`;
      base = `
        ${rearOrSun}
        <g filter="url(#cs_${uid})">
          <path d="${CLOUD_HIGH}" fill="url(#cf_${uid})" stroke="rgba(100,116,139,0.34)" stroke-width="0.75"/>
          ${cloudHighlight(32.5, 16.5, 9.0, 3.4, isHeavy ? 0.25 : 0.62)}
        </g>
      `;
    }

    // 2. Precipitation Layer (when not already rendered by thunderstorm)
    if (code < 95 && code !== 45 && code !== 48 && code > 2) {
      if (stars >= 1 && drops >= 1) {
        // Mixed sleet / freezing rain: raindrop + snowflake side-by-side
        precip = mkDroplet(24.5, 43.0, 1.05) + mkSnowflake(39.5, 43.5, 4.4);
      } else if (stars >= 4) {
        precip = mkSnowflake(19.5, 41.5, 3.7) + mkSnowflake(32.5, 42.5, 4.1) + mkSnowflake(45.5, 41.5, 3.7) + mkSnowflake(26.0, 50.0, 3.2) + mkSnowflake(39.0, 50.0, 3.2);
      } else if (stars === 3) {
        precip = mkSnowflake(20.5, 42.0, 3.9) + mkSnowflake(32.5, 46.5, 4.1) + mkSnowflake(44.5, 42.0, 3.9);
      } else if (stars === 2) {
        precip = mkSnowflake(24.5, 43.5, 4.4) + mkSnowflake(39.5, 43.5, 4.4);
      } else if (stars === 1) {
        precip = mkSnowflake(32.0, 44.0, 4.8);
      } else if (drops >= 4) {
        precip = mkDroplet(18.5, 41.2, 0.92) + mkDroplet(28.5, 45.2, 1.0) + mkDroplet(38.0, 41.2, 0.92) + mkDroplet(46.5, 45.6, 0.92);
      } else if (drops === 3) {
        precip = mkDroplet(21.5, 42.0, 0.98) + mkDroplet(32.0, 45.5, 1.04) + mkDroplet(42.5, 42.0, 0.98);
      } else if (drops === 2) {
        const sc = (code >= 51 && code <= 55) ? 0.85 : 1.02;
        precip = mkDroplet(25.5, 43.2, sc) + mkDroplet(38.0, 43.2, sc);
      } else if (drops === 1) {
        const sc = (code >= 51 && code <= 55) ? 0.86 : 1.08;
        precip = mkDroplet(31.8, 43.5, sc);
      }
    }

    // 3. Refined Blizzard Warning Triangle Badge
    if (isBlizz) {
      badge = `
        <g transform="translate(2, 2.5)">
          <path d="M9.5 1.2 C10.3 1.2 11.0 1.7 11.4 2.4 L18.2 14.6 C18.6 15.4 18.6 16.3 18.2 17.0 C17.8 17.7 17.0 18.1 16.2 18.1 L2.8 18.1 C2.0 18.1 1.2 17.7 0.8 17.0 C0.4 16.3 0.4 15.4 0.8 14.6 L7.6 2.4 C8.0 1.7 8.7 1.2 9.5 1.2 Z" fill="#f59e0b" stroke="#ffffff" stroke-width="1.2"/>
          <path d="M5.8 11.4h5.4c1.2 0 1.9-.7 1.9-1.6 0-.9-.7-1.6-1.6-1.6-.6 0-1.1.3-1.4.8" fill="none" stroke="#ffffff" stroke-width="1.45" stroke-linecap="round"/>
          <path d="M6.4 14.1h4.1c.9 0 1.5.5 1.5 1.2 0 .6-.4 1.1-1.0 1.2" fill="none" stroke="#fffbeb" stroke-width="1.35" stroke-linecap="round"/>
        </g>
      `;
    }

    return `<svg width="${width}" height="${height}" viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" class="inline-block select-none overflow-visible"><defs>${defs}</defs>${base}${precip}${badge}</svg>`;
  }

  /**
   * Standard WMO code icon resolver.
   */
  function getMeteoIconSvg(code, isDay, size = 32) {
    const c = resolveWmoCode(code, '');
    const d = (isDay === 0 || isDay === false) ? 0 : 1;
    let stars = 0, drops = 0;
    if (c === 71 || c === 77) stars = 1;
    else if (c === 73 || c === 85) stars = 2;
    else if (c === 75 || c === 86) stars = 4;
    else if (c === 51 || c === 61) drops = 1;
    else if (c === 53 || c === 63 || c === 80) drops = 2;
    else if (c === 55 || c === 81) drops = 3;
    else if (c === 65 || c === 82) drops = 4;
    else if (c === 56 || c === 57 || c === 66 || c === 67 || c === 68 || c === 69) { stars = 1; drops = 1; }

    return renderDetailedMeteoIcon({
      code: c,
      isDay: d,
      stars,
      drops,
      isBlizzard: (c === 86)
    }, size);
  }

  /**
   * Transforms raw API hourly data into N days x 4 synoptic periods with meteorological indicators.
   */
  function buildGismeteoDays(d, maxDays) {
    if (!d) return [];
    const limit = (typeof maxDays === 'number' && maxDays > 0)
      ? maxDays
      : ((typeof window !== 'undefined' && window.gismeteoDaysCount) ? window.gismeteoDaysCount : 14);
    const raw = d.hourly_raw || {};
    const hTimes = raw.time || [];
    const hTemps = raw.temperature_2m || [];
    const hCodes = raw.weather_code || [];
    const hWinds = raw.wind_speed_10m || [];
    const hGusts = raw.wind_gusts_10m || [];
    const hDirs = raw.wind_direction_10m || [];
    const hPrecips = raw.precipitation || [];
    const hIsDay = raw.is_day || [];

    if (!hTimes.length) return [];

    const daysMap = {};
    const periods = [
      { name: 'Ночь', targetH: 3, label: '03:00' },
      { name: 'Утро', targetH: 9, label: '09:00' },
      { name: 'День', targetH: 15, label: '15:00' },
      { name: 'Вечер', targetH: 21, label: '21:00' }
    ];

    for (let i = 0; i < hTimes.length; i++) {
      const tStr = hTimes[i];
      const datePart = tStr.split('T')[0];
      const hourPart = parseInt(tStr.split('T')[1].split(':')[0], 10);

      if (!daysMap[datePart]) {
        if (Object.keys(daysMap).length >= limit) break;
        const dt = new Date(datePart + 'T12:00:00');
        const dayOfWeek = dt.getDay();
        const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
        const dayNames = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
        const monthNames = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
        const dateStr = `${dayNames[dayOfWeek]}, ${dt.getDate()} ${monthNames[dt.getMonth()]}`;

        daysMap[datePart] = {
          dateStr,
          isWeekend,
          slots: {}
        };
      }

      for (const p of periods) {
        if (hourPart === p.targetH) {
          const temp = Math.round(hTemps[i] != null ? hTemps[i] : 0);
          const wind = Math.round(hWinds[i] != null ? hWinds[i] : 0);
          const gust = Math.round(hGusts[i] != null ? hGusts[i] : (wind * 1.3));
          const code = hCodes[i] != null ? hCodes[i] : 0;
          const wDir = hDirs[i] != null ? hDirs[i] : 0;
          const isDaySlot = (hIsDay[i] != null) ? hIsDay[i] : (p.targetH >= 6 && p.targetH <= 18 ? 1 : 0);
          const precip = hPrecips[i] != null ? hPrecips[i] : 0;

          const dirs = ['С', 'СВ', 'В', 'ЮВ', 'Ю', 'ЮЗ', 'З', 'СЗ'];
          const dirName = dirs[Math.round(wDir / 45) % 8];

          const isBlizzard = (gust >= 13 && ((code >= 71 && code <= 86) || (temp <= 0 && precip >= 0.2)));
          let stars = 0, drops = 0;
          if (isBlizzard || code === 75 || code === 86) {
            stars = 4;
          } else if (code === 73 || code === 85) {
            stars = 2;
          } else if (code === 71 || code === 77) {
            stars = 1;
          } else if (code === 56 || code === 57 || code === 66 || code === 67 || code === 68 || code === 69) {
            stars = 1; drops = 1;
          } else if (code === 65 || code === 82) {
            drops = 4;
          } else if (code === 63 || code === 81) {
            drops = 2;
          } else if (code === 51 || code === 53 || code === 55 || code === 61 || code === 80) {
            drops = 1;
          }

          daysMap[datePart].slots[p.name] = {
            name: p.name,
            hour: p.label,
            temp,
            code,
            isDay: isDaySlot,
            wind,
            gust,
            dir: wDir,
            dirName,
            isBlizzard,
            stars,
            drops
          };
        }
      }
    }

    const resultDays = [];
    for (const dObj of Object.values(daysMap)) {
      const ordered = [];
      for (const sName of ['Ночь', 'Утро', 'День', 'Вечер']) {
        if (dObj.slots[sName]) ordered.push(dObj.slots[sName]);
      }
      if (ordered.length === 4) {
        resultDays.push({
          dateStr: dObj.dateStr,
          isWeekend: dObj.isWeekend,
          slots: ordered
        });
      }
    }

    return resultDays;
  }

  /**
   * 100% Mathematical Continuous Stepped SVG Ribbon Visualizer.
   */
  function renderGismeteoFlawless(city, region, days) {
    if (!days || !days.length) return '';

    const allSlots = [];
    days.forEach(d => d.slots.forEach(s => allSlots.push(s)));
    const N = allSlots.length;
    const slotWidth = (N <= 12) ? 94 : 76;
    const totalW = N * slotWidth;
    const ribbonH = 80;
    const bandH = 34;

    const allTemps = allSlots.map(s => s.temp);
    const minT = Math.min(...allTemps);
    const maxT = Math.max(...allTemps);
    const rangeT = Math.max(1, maxT - minT);
    const availH = ribbonH - bandH - 12;

    const steps = allSlots.map(s => {
      const norm = (s.temp - minT) / rangeT;
      const topY = Math.round((1 - norm) * availH + 6);
      const bottomY = topY + bandH;
      const midY = topY + bandH / 2;
      return { temp: s.temp, topY, bottomY, midY };
    });

    let pathD = `M 0 ${steps[0].topY}`;
    for (let i = 0; i < N; i++) {
      const xEnd = (i + 1) * slotWidth;
      pathD += ` L ${xEnd} ${steps[i].topY}`;
      if (i < N - 1) pathD += ` L ${xEnd} ${steps[i + 1].topY}`;
    }
    pathD += ` L ${totalW} ${steps[N - 1].bottomY}`;
    for (let i = N - 1; i >= 0; i--) {
      const xStart = i * slotWidth;
      pathD += ` L ${xStart} ${steps[i].bottomY}`;
      if (i > 0) pathD += ` L ${xStart} ${steps[i - 1].bottomY}`;
    }
    pathD += ' Z';

    const isDark = (typeof document !== 'undefined') && document.documentElement.classList.contains('dark');
    const avgTemp = allTemps.reduce((a, b) => a + b, 0) / Math.max(1, allTemps.length);
    const isWarmBand = avgTemp > 2;
    const gradTop = isWarmBand
      ? (isDark ? '#b45309' : '#fef08a')
      : (isDark ? '#0369a1' : '#d6eeff');
    const gradBot = isWarmBand
      ? (isDark ? '#92400e' : '#fde047')
      : (isDark ? '#075985' : '#b2dcfb');
    const strokeCol = isWarmBand
      ? (isDark ? '#f59e0b' : '#eab308')
      : (isDark ? '#38bdf8' : '#7bc1f2');
    const tempInk = isDark ? '#f8fafc' : (isWarmBand ? '#713f12' : '#0c4a6e');

    const tempTexts = steps.map((st, i) => {
      const cx = i * slotWidth + slotWidth / 2;
      const sign = st.temp > 0 ? `+${st.temp}` : `${st.temp}`;
      return `<text x="${cx}" y="${st.midY}" text-anchor="middle" dominant-baseline="central" font-family="'Onest', 'Inter', system-ui, sans-serif" font-weight="700" font-size="14" fill="${tempInk}" class="select-none pointer-events-none weather-num">${sign}°</text>`;
    }).join('');

    const daysColumnsHtml = days.map((d, dIdx) => {
      const dayHeaderColor = d.isWeekend ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100';
      const dayBorder = (dIdx > 0) ? 'border-l border-slate-200 dark:border-slate-800' : '';

      const slotsHtml = d.slots.map(s => `
        <div style="width: ${slotWidth}px;" class="shrink-0 flex flex-col items-center">
          <div class="py-1 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400 select-none">
            ${s.name}
          </div>
          <div class="py-1 flex items-center justify-center h-12" title="${s.name} (${s.hour}): ${s.temp > 0 ? '+' : ''}${s.temp}°C, ${getWmoDescription(s.code)}">
            ${renderDetailedMeteoIcon(s, 46)}
          </div>
        </div>
      `).join('');

      return `
        <div style="width: ${d.slots.length * slotWidth}px;" class="shrink-0 ${dayBorder} px-0 flex flex-col">
          <div class="px-3 py-2 text-[13px] font-semibold tracking-tight ${dayHeaderColor} border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30">
            ${d.dateStr}
          </div>
          <div class="flex">
            ${slotsHtml}
          </div>
        </div>
      `;
    }).join('');

    const windsHtml = allSlots.map(s => {
      let gustCls = 'bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300';
      if (s.gust >= 15) {
        gustCls = 'bg-rose-100 dark:bg-rose-950/70 text-rose-700 dark:text-rose-300 font-semibold';
      } else if (s.gust >= 10) {
        gustCls = 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 font-semibold';
      }

      return `
        <div style="width: ${slotWidth}px;" class="shrink-0 px-1 py-1">
          <div class="text-center rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/60 overflow-hidden">
            <div class="pt-1.5 pb-1 px-0.5">
              <div class="weather-num font-semibold text-xs sm:text-[13px] text-slate-900 dark:text-slate-100 leading-none">${s.wind}</div>
              <div class="flex items-center justify-center gap-1 text-[10px] mt-1 text-slate-500 dark:text-slate-400">
                <svg style="transform: rotate(${s.dir}deg)" class="w-2.5 h-2.5 text-sky-600 dark:text-sky-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 19V5m0 0l-4 4m4-4l4 4"/>
                </svg>
                <span>${s.dirName}</span>
              </div>
            </div>
            <div class="py-0.5 px-0.5 weather-num text-[11px] ${gustCls}" title="Порывы ветра, м/с">
              ${s.gust}
            </div>
          </div>
        </div>
      `;
    }).join('');

    const randId = 'grib_' + (++_uidSeq);
    const daysWord = ruDaysWord(days.length);

    return `
      <div class="w-full glass-card rounded-xl p-4 overflow-hidden mb-4">
        <div class="flex flex-wrap items-center justify-between pb-3 gap-2 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">
              Погода в г. ${city ? city.replace(/^г\.\s*/i, '') : 'Москва'} на ${daysWord}
            </h2>
            <div class="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              По времени суток: ночь, утро, день, вечер · температура, ветер и порывы
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="seg-control text-xs">
              <button type="button" onclick="if(typeof switchTab==='function'){switchTab('3days')}else if(window.setGismeteoDays){window.setGismeteoDays(3)}" class="seg-btn ${days.length === 3 ? 'is-active' : ''}">3 дня</button>
              <button type="button" onclick="if(typeof switchTab==='function'){switchTab('week')}else if(window.setGismeteoDays){window.setGismeteoDays(7)}" class="seg-btn ${days.length === 7 ? 'is-active' : ''}">7 дней</button>
              <button type="button" onclick="if(typeof switchTab==='function'){switchTab('14days')}else if(window.setGismeteoDays){window.setGismeteoDays(14)}" class="seg-btn ${days.length >= 10 ? 'is-active' : ''}">14 дней</button>
            </div>
            ${N > 12 ? `
            <div class="flex items-center gap-1">
              <button type="button" onclick="document.getElementById('${randId}').scrollBy({left: -300, behavior: 'smooth'})" class="btn-secondary !px-2 !min-h-[30px]" aria-label="Прокрутить назад" title="Назад">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
              </button>
              <button type="button" onclick="document.getElementById('${randId}').scrollBy({left: 300, behavior: 'smooth'})" class="btn-secondary !px-2 !min-h-[30px]" aria-label="Прокрутить вперед" title="Вперёд">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/></svg>
              </button>
            </div>
            ` : ''}
          </div>
        </div>

        <div class="relative w-full mt-2">
          <div id="${randId}" class="overflow-x-auto pb-1 scroll-smooth">
            <div style="min-width: ${totalW}px;" class="flex flex-col select-none">
              <div class="flex w-full">
                ${daysColumnsHtml}
              </div>

              <div class="px-2 pt-3 pb-1 text-xs font-semibold text-slate-600 dark:text-slate-400">
                Температура воздуха, °C
              </div>

              <div class="w-full relative" style="height: ${ribbonH}px;">
                <svg width="${totalW}" height="${ribbonH}" viewBox="0 0 ${totalW} ${ribbonH}" fill="none" xmlns="http://www.w3.org/2000/svg" class="overflow-visible block">
                  <defs>
                    <linearGradient id="tempRibbonGrad_${randId}" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stop-color="${gradTop}"/>
                      <stop offset="100%" stop-color="${gradBot}"/>
                    </linearGradient>
                  </defs>
                  <path d="${pathD}" fill="url(#tempRibbonGrad_${randId})" stroke="${strokeCol}" stroke-width="1.25" stroke-linejoin="miter"/>
                  ${tempTexts}
                </svg>
              </div>

              <div class="px-2 pt-3 pb-1 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
                <span>Ветер и порывы, м/с</span>
                <span class="text-[11px] font-normal text-slate-500">верх — скорость, низ — порывы</span>
              </div>

              <div class="flex w-full">
                ${windsHtml}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return {
    resolveWmoCode,
    getWmoDescription,
    renderDetailedMeteoIcon,
    getMeteoIconSvg,
    buildGismeteoDays,
    renderGismeteoFlawless
  };

}));
