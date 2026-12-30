/**
 * MeteoPortal v3 — Ultra-Retina Living Volumetric Clouds & Atmospheric Sky Engine
 * - Multi-puff clipped volumetric SVG icons with crown specular bloom & ambient occlusion
 * - GPU-composited living micro-animations (respecting prefers-reduced-motion & pause toggle)
 * - Global 3-strata parallax living sky backdrop automatically mounted on EVERY page
 * - 100% backward-compatible exports + setMeteoAtmosphere, toggleMeteoSkyMotion, mountLivingSky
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
    root.setMeteoAtmosphere = exports.setMeteoAtmosphere;
    root.toggleMeteoSkyMotion = exports.toggleMeteoSkyMotion;
    root.mountLivingSky = exports.mountLivingSky;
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

  function resolveWmoCode(wmo, desc) {
    if (wmo !== null && wmo !== undefined && wmo !== '' && !isNaN(Number(wmo))) {
      return Number(wmo);
    }
    const t = String(desc || '').toLowerCase().replace(/ё/g, 'е');
    if (!t) return 2;
    if (t.includes('гроз')) return t.includes('град') ? 96 : 95;
    if (t.includes('метел') || (t.includes('сильн') && t.includes('снег'))) return 75;
    if (t.includes('ледян') && t.includes('дожд')) return 66;
    if (t.includes('ледян') && t.includes('морос')) return 56;
    if ((t.includes('мокр') && t.includes('снег')) || (t.includes('дожд') && t.includes('снег'))) return 68;
    if (t.includes('снегопад') || t.includes('снеж') || t.includes('снег')) {
      return (t.includes('небольш') || t.includes('слаб')) ? 71 : 73;
    }
    if (t.includes('ливен')) return t.includes('сильн') ? 82 : ((t.includes('слаб') || t.includes('небольш')) ? 80 : 81);
    if (t.includes('дожд')) {
      if (t.includes('сильн')) return 65;
      if (t.includes('небольш') || t.includes('слаб')) return 61;
      return 63;
    }
    if (t.includes('морос')) return (t.includes('плотн') || t.includes('сильн')) ? 55 : (t.includes('умерен') ? 53 : 51);
    if (t.includes('измор')) return 48;
    if (t.includes('туман') || t.includes('дымк')) return 45;
    if (t.includes('пасмур') || t.includes('сплошн')) return 3;
    if (t.includes('перемен') || t.includes('облачн')) {
      return (t.includes('малообл') || t.includes('преимущ') || t.includes('небольш')) ? 1 : 2;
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

  // Organic multi-puff cumulus silhouettes on viewBox="0 0 64 56"
  const CLOUD_MAIN = 'M15.4 42.0h30.8c5.0 0 9.0-3.6 9.0-8.2 0-4.2-3.2-7.6-7.4-8.1-1.1-5.9-6.2-10.3-12.4-10.3-5.2 0-9.8 3.2-11.6 7.9-.8-.2-1.7-.4-2.6-.4-5.3 0-9.6 4.1-9.9 9.3-.2 5.3 3.8 9.8 9.1 9.8z';
  const CLOUD_SMALL = 'M13.6 43.4h22.8c3.9 0 7.0-2.8 7.0-6.4 0-3.2-2.4-5.8-5.6-6.2-1.0-4.3-4.8-7.4-9.4-7.4-4.0 0-7.3 2.4-8.8 5.8-.6-.2-1.3-.3-2.0-.3-4.1 0-7.4 3.2-7.6 7.2-.1 4.0 3.0 7.3 7.6 7.3z';
  const CLOUD_HIGH = 'M15.6 35.0h30.2c4.9 0 8.8-3.5 8.8-8.0 0-4.1-3.1-7.4-7.2-7.9-1.1-5.8-6.1-10.0-12.2-10.0-5.1 0-9.5 3.1-11.3 7.6-.8-.2-1.7-.4-2.6-.4-5.2 0-9.5 4.0-9.7 9.1-.2 5.2 3.7 9.6 9.0 9.6z';
  const CLOUD_REAR = 'M25.6 31.4h25.6c4.2 0 7.5-3.0 7.5-6.8 0-3.5-2.7-6.3-6.2-6.7-.9-4.9-5.2-8.5-10.4-8.5-4.3 0-8.1 2.6-9.7 6.5-.7-.2-1.4-.3-2.1-.3-4.4 0-8.1 3.4-8.3 7.7-.2 4.4 3.1 8.1 7.6 8.1z';
  const CLOUD_FOG = 'M16.2 31.0h29.4c4.6 0 8.3-3.3 8.3-7.4 0-3.8-3.0-6.9-6.8-7.3-1.0-5.4-5.7-9.4-11.5-9.4-4.8 0-9.0 2.9-10.7 7.1-.8-.2-1.6-.3-2.4-.3-4.9 0-8.9 3.7-9.1 8.4-.2 4.9 3.5 8.9 8.8 8.9z';

  function renderDetailedMeteoIcon(slot, size = 48) {
    const code = resolveWmoCode(slot && slot.code, slot && slot.desc);
    const isDay = (slot && (slot.isDay === 0 || slot.isDay === false)) ? 0 : 1;
    const isBlizz = Boolean(slot && (slot.isBlizzard || (slot.gust >= 13 && (code >= 71 && code <= 86))));
    let stars = (slot && typeof slot.stars === 'number') ? slot.stars : 0;
    let drops = (slot && typeof slot.drops === 'number') ? slot.drops : 0;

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

    const uid = 'mv' + (++_uidSeq);
    const label = escapeAttr(getWmoDescription(code));
    const width = size;
    const height = Math.round(size * 0.875);

    const celestialDefs = `
      <radialGradient id="sg_${uid}" cx="34%" cy="30%" r="72%">
        <stop offset="0%" stop-color="#fffef2"/>
        <stop offset="32%" stop-color="#fef08a"/>
        <stop offset="68%" stop-color="#fbbf24"/>
        <stop offset="100%" stop-color="#ea580c" stop-opacity="0.95"/>
      </radialGradient>
      <radialGradient id="sh_${uid}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fde047" stop-opacity="0.52"/>
        <stop offset="48%" stop-color="#fbbf24" stop-opacity="0.20"/>
        <stop offset="100%" stop-color="#f59e0b" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="mg_${uid}" x1="12%" y1="0%" x2="88%" y2="100%">
        <stop offset="0%" stop-color="#fffde7"/>
        <stop offset="50%" stop-color="#fde047"/>
        <stop offset="100%" stop-color="#f59e0b"/>
      </linearGradient>
      <radialGradient id="mh_${uid}" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fef08a" stop-opacity="0.40"/>
        <stop offset="60%" stop-color="#7dd3fc" stop-opacity="0.14"/>
        <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
      </radialGradient>
    `;

    function cloudDefs(kind) {
      const palettes = {
        fair:     { f: ['#ffffff', '#eef5fd', '#c2d6ea'], ao: '#92acc8', r: ['#dde9f6', '#b1c5dc'], sh: '#335073', op: '0.24', rim: 'rgba(130,156,184,0.34)', bOp: '0.92' },
        overcast: { f: ['#fcfdff', '#e0eaf5', '#adc2d9'], ao: '#7d96b3', r: ['#b5c7dc', '#7d96b2'], sh: '#243a56', op: '0.26', rim: 'rgba(98,122,150,0.34)',  bOp: '0.82' },
        rain:     { f: ['#eef5fc', '#c7d9ec', '#8ca7c4'], ao: '#5d7a99', r: ['#9eb5cd', '#637e9c'], sh: '#1e324a', op: '0.30', rim: 'rgba(71,94,120,0.34)',   bOp: '0.66' },
        snow:     { f: ['#f9fcff', '#dfecf9', '#b1c9e2'], ao: '#84a2c2', r: ['#c2d7ec', '#8faac8'], sh: '#2d4766', op: '0.24', rim: 'rgba(100,130,162,0.32)', bOp: '0.88' },
        fog:      { f: ['#f6faff', '#dae6f3', '#aec2d7'], ao: '#87a0bc', r: ['#ccdbe9', '#9ab0c7'], sh: '#3f5670', op: '0.20', rim: 'rgba(116,138,162,0.28)', bOp: '0.72' },
        storm:    { f: ['#8297b0', '#455a75', '#213147'], ao: '#0f1b2b', r: ['#5a708a', '#283950'], sh: '#091220', op: '0.38', rim: 'rgba(186,214,245,0.26)', bOp: '0.34' }
      };
      const p = palettes[kind] || palettes.fair;
      return `
        <linearGradient id="cf_${uid}" x1="22%" y1="0%" x2="55%" y2="100%">
          <stop offset="0%" stop-color="${p.f[0]}"/>
          <stop offset="52%" stop-color="${p.f[1]}"/>
          <stop offset="100%" stop-color="${p.f[2]}"/>
        </linearGradient>
        <linearGradient id="cr_${uid}" x1="10%" y1="0%" x2="45%" y2="100%">
          <stop offset="0%" stop-color="${p.r[0]}"/>
          <stop offset="100%" stop-color="${p.r[1]}"/>
        </linearGradient>
        <radialGradient id="cb_${uid}" cx="42%" cy="32%" r="55%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="${p.bOp}"/>
          <stop offset="62%" stop-color="#ffffff" stop-opacity="${(parseFloat(p.bOp) * 0.25).toFixed(2)}"/>
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="cao_${uid}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="${p.ao}" stop-opacity="0"/>
          <stop offset="100%" stop-color="${p.ao}" stop-opacity="${kind === 'storm' ? '0.68' : '0.46'}"/>
        </linearGradient>
        <filter id="cs_${uid}" x="-18%" y="-18%" width="136%" height="150%">
          <feDropShadow dx="0" dy="2.8" stdDeviation="2.5" flood-color="${p.sh}" flood-opacity="${p.op}"/>
        </filter>
        <filter id="csr_${uid}" x="-16%" y="-16%" width="132%" height="142%">
          <feDropShadow dx="0" dy="1.8" stdDeviation="1.7" flood-color="${p.sh}" flood-opacity="0.18"/>
        </filter>
      `;
    }

    // Volumetric clipped cloud renderer with inner specular puffs & bottom ambient occlusion
    function volumetricCloud(pathD, kind, bloomCx, bloomCy, bloomRx, bloomRy, aoY, warmBounce = false) {
      const cpId = `cp_${uid}_${++_uidSeq}`;
      const strokeCol = kind === 'storm' ? 'rgba(191,219,254,0.28)' : 'rgba(116,142,170,0.30)';
      const bounce = warmBounce
        ? `<radialGradient id="wb_${cpId}" cx="82%" cy="18%" r="52%"><stop offset="0%" stop-color="#fef08a" stop-opacity="0.52"/><stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/></radialGradient><rect x="0" y="0" width="64" height="56" fill="url(#wb_${cpId})"/>`
        : '';
      return `
        <clipPath id="${cpId}"><path d="${pathD}"/></clipPath>
        <g filter="url(#cs_${uid})">
          <path d="${pathD}" fill="url(#cf_${uid})"/>
          <g clip-path="url(#${cpId})" pointer-events="none">
            <rect x="0" y="${aoY}" width="64" height="16" fill="url(#cao_${uid})"/>
            <ellipse cx="${bloomCx}" cy="${bloomCy}" rx="${bloomRx}" ry="${bloomRy}" fill="url(#cb_${uid})"/>
            <ellipse cx="${(bloomCx - 11.5).toFixed(1)}" cy="${(bloomCy + 6.8).toFixed(1)}" rx="${(bloomRx * 0.62).toFixed(1)}" ry="${(bloomRy * 0.66).toFixed(1)}" fill="url(#cb_${uid})" opacity="0.82"/>
            ${bounce}
            <ellipse cx="${(bloomCx + 1.5).toFixed(1)}" cy="${(bloomCy - 3.6).toFixed(1)}" rx="${(bloomRx * 0.52).toFixed(1)}" ry="1.8" fill="#ffffff" opacity="${kind === 'storm' ? '0.26' : '0.82'}"/>
          </g>
          <path d="${pathD}" fill="none" stroke="${strokeCol}" stroke-width="0.68"/>
        </g>
      `;
    }

    function sunMarkup(cx, cy, r, rayCount) {
      const rays = [];
      const inner = r + 3.0;
      const outer = r + 6.4;
      for (let i = 0; i < rayCount; i++) {
        const a = (i * Math.PI * 2) / rayCount;
        rays.push(`<line x1="${(cx + Math.cos(a) * inner).toFixed(1)}" y1="${(cy + Math.sin(a) * inner).toFixed(1)}" x2="${(cx + Math.cos(a) * outer).toFixed(1)}" y2="${(cy + Math.sin(a) * outer).toFixed(1)}"/>`);
      }
      return `
        <circle cx="${cx}" cy="${cy}" r="${(r * 1.72).toFixed(1)}" fill="url(#sh_${uid})"/>
        <g class="mc-sun-rays" stroke="#f59e0b" stroke-width="${r >= 10 ? 2.25 : 1.95}" stroke-linecap="round" opacity="0.92">${rays.join('')}</g>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#sg_${uid})"/>
        <ellipse cx="${(cx - r * 0.26).toFixed(1)}" cy="${(cy - r * 0.30).toFixed(1)}" rx="${(r * 0.34).toFixed(1)}" ry="${(r * 0.20).toFixed(1)}" transform="rotate(-28 ${(cx - r * 0.26).toFixed(1)} ${(cy - r * 0.30).toFixed(1)})" fill="#ffffff" opacity="0.52"/>
      `;
    }

    function moonMarkup(cx, cy, scale) {
      return `
        <g transform="translate(${cx}, ${cy}) scale(${scale})">
          <circle cx="0" cy="0" r="16.5" fill="url(#mh_${uid})"/>
          <path d="M5.4 -11.0A12.0 12.0 0 1 0 10.8 6.0A9.5 9.5 0 0 1 5.4 -11.0Z" fill="url(#mg_${uid})" stroke="#d97706" stroke-width="0.55" stroke-linejoin="round"/>
          <circle cx="-4.2" cy="4.2" r="2.0" fill="#d97706" opacity="0.16"/>
          <circle cx="-1.0" cy="-2.2" r="1.2" fill="#d97706" opacity="0.12"/>
          <path class="mc-star-twinkle mc-d1" d="M12.6 -10.8l.95 2.5 2.5.95-2.5.95-.95 2.5-.95-2.5-2.5-.95 2.5-.95z" fill="#7dd3fc"/>
          <path class="mc-star-twinkle mc-d2" d="M-12.5 -3.6l.65 1.7 1.7.65-1.7.65-.65 1.7-.65-1.7-1.7-.65 1.7-.65z" fill="#e0f2fe"/>
        </g>
      `;
    }

    function mkDroplet(cx, cy, sc = 1, delayCls = 'mc-d1') {
      return `
        <g class="mc-rain-drop ${delayCls}">
          <g transform="translate(${cx}, ${cy}) rotate(14) scale(${sc})">
            <path d="M0 -5.0 C2.6 -1.0 3.5 1.4 3.5 3.0 A3.5 3.5 0 0 1 -3.5 3.0 C-3.5 1.4 -2.6 -1.0 0 -5.0 Z" fill="url(#dp_${uid})"/>
            <ellipse cx="-1.1" cy="1.8" rx="0.75" ry="1.45" transform="rotate(-12 -1.1 1.8)" fill="#e0f2fe" opacity="0.9"/>
          </g>
        </g>
      `;
    }

    function mkSnowflake(cx, cy, r = 4.3, delayCls = 'mc-d1') {
      const arm = (ang) => `
        <g transform="rotate(${ang})">
          <line x1="0" y1="${-r}" x2="0" y2="${r}" stroke="#0ea5e9" stroke-width="1.35" stroke-linecap="round"/>
          <polyline points="${(-r*0.30).toFixed(1)},${(-r*0.72).toFixed(1)} 0,${(-r*0.48).toFixed(1)} ${(r*0.30).toFixed(1)},${(-r*0.72).toFixed(1)}" fill="none" stroke="#7dd3fc" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round"/>
          <polyline points="${(-r*0.30).toFixed(1)},${(r*0.72).toFixed(1)} 0,${(r*0.48).toFixed(1)} ${(r*0.30).toFixed(1)},${(r*0.72).toFixed(1)}" fill="none" stroke="#7dd3fc" stroke-width="1.0" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      `;
      return `
        <g class="mc-snow-flake ${delayCls}">
          <g transform="translate(${cx}, ${cy})">
            ${arm(0)}${arm(60)}${arm(120)}
            <circle cx="0" cy="0" r="${(r * 0.28).toFixed(2)}" fill="#ffffff" stroke="#0284c7" stroke-width="0.65"/>
          </g>
        </g>
      `;
    }

    let defs = '';
    let base = '';
    let precip = '';
    let badge = '';

    if (code === 0) {
      defs = celestialDefs;
      if (isDay) {
        base = sunMarkup(32, 28, 11.4, 8);
      } else {
        base = moonMarkup(31, 28, 1.2) +
          `<circle class="mc-star-twinkle mc-d3" cx="48.5" cy="36.5" r="1.4" fill="#bae6fd"/>`;
      }
    } else if (code === 1) {
      defs = celestialDefs + cloudDefs('fair');
      const celestial = isDay ? sunMarkup(39.5, 19.2, 10.2, 8) : moonMarkup(40.5, 19.0, 0.96);
      base = `
        ${celestial}
        <g class="mc-cloud-front">
          ${volumetricCloud(CLOUD_SMALL, 'fair', 25.0, 31.2, 9.5, 5.2, 34.0, Boolean(isDay))}
        </g>
      `;
    } else if (code === 2) {
      defs = celestialDefs + cloudDefs('fair');
      const celestial = isDay ? sunMarkup(43.8, 17.8, 9.6, 8) : moonMarkup(43.5, 17.5, 0.92);
      base = `
        ${celestial}
        <g class="mc-cloud-front">
          ${volumetricCloud(CLOUD_MAIN, 'fair', 33.0, 23.2, 12.2, 6.2, 32.0, Boolean(isDay))}
        </g>
      `;
    } else if (code === 3) {
      defs = cloudDefs('overcast');
      base = `
        <g class="mc-cloud-rear" filter="url(#csr_${uid})">
          <path d="${CLOUD_REAR}" fill="url(#cr_${uid})" stroke="rgba(98,122,150,0.28)" stroke-width="0.6"/>
        </g>
        <g class="mc-cloud-front">
          ${volumetricCloud(CLOUD_MAIN, 'overcast', 33.0, 23.2, 12.2, 6.0, 32.0, false)}
        </g>
      `;
    } else if (code === 45 || code === 48) {
      defs = cloudDefs('fog') + `
        <linearGradient id="fg_${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#94a3b8" stop-opacity="0.16"/>
          <stop offset="28%" stop-color="${code === 48 ? '#38bdf8' : '#8ea4bd'}" stop-opacity="0.90"/>
          <stop offset="72%" stop-color="${code === 48 ? '#7dd3fc' : '#647d99'}" stop-opacity="0.82"/>
          <stop offset="100%" stop-color="#94a3b8" stop-opacity="0.14"/>
        </linearGradient>
      `;
      base = `
        <g class="mc-cloud-front">
          ${volumetricCloud(CLOUD_FOG, 'fog', 32.8, 15.0, 11.4, 5.2, 22.0, false)}
        </g>
        <rect class="mc-fog-band mc-d1" x="10" y="35.6" width="38" height="3.2" rx="1.6" fill="url(#fg_${uid})"/>
        <rect class="mc-fog-band mc-d2" x="17" y="41.2" width="36" height="3.2" rx="1.6" fill="url(#fg_${uid})" opacity="0.86"/>
        <rect class="mc-fog-band mc-d3" x="12" y="46.8" width="30" height="3.2" rx="1.6" fill="url(#fg_${uid})" opacity="0.68"/>
        ${code === 48 ? mkSnowflake(49.5, 36.6, 3.8, 'mc-d2') : ''}
      `;
    } else if (code >= 95) {
      defs = cloudDefs('storm') + `
        <linearGradient id="blt_${uid}" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stop-color="#fffef2"/>
          <stop offset="40%" stop-color="#fde047"/>
          <stop offset="100%" stop-color="#f59e0b"/>
        </linearGradient>
        <filter id="bglow_${uid}" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="0" stdDeviation="2.4" flood-color="#fbbf24" flood-opacity="0.78"/>
        </filter>
        <linearGradient id="dp_${uid}" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stop-color="#7dd3fc"/>
          <stop offset="100%" stop-color="#0284c7"/>
        </linearGradient>
      `;
      base = `
        <g class="mc-cloud-rear" filter="url(#csr_${uid})">
          <path d="${CLOUD_REAR}" fill="url(#cr_${uid})" stroke="rgba(186,214,245,0.22)" stroke-width="0.55"/>
        </g>
        <g class="mc-cloud-front">
          ${volumetricCloud(CLOUD_HIGH, 'storm', 33.0, 17.0, 11.8, 5.4, 24.5, false)}
        </g>
      `;
      precip = `
        ${mkDroplet(18.5, 42.5, 0.85, 'mc-d1')}
        ${code >= 96
          ? `<g class="mc-snow-flake mc-d3"><circle cx="44.8" cy="42.4" r="2.7" fill="#f8fafc" stroke="#7dd3fc" stroke-width="0.9"/><circle cx="40.6" cy="49.4" r="2.1" fill="#e0f2fe" stroke="#38bdf8" stroke-width="0.8"/></g>`
          : mkDroplet(44.5, 43.0, 0.85, 'mc-d2')}
        <polygon class="mc-bolt-glow" points="35.2,29.5 26.0,42.6 31.9,42.6 28.2,53.4 40.8,38.2 34.6,38.2" fill="url(#blt_${uid})" stroke="#d97706" stroke-width="0.6" stroke-linejoin="round" filter="url(#bglow_${uid})"/>
      `;
    } else if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
      defs = cloudDefs('snow');
      base = `
        <g class="mc-cloud-rear" filter="url(#csr_${uid})">
          <path d="${CLOUD_REAR}" fill="url(#cr_${uid})" stroke="rgba(100,130,162,0.24)" stroke-width="0.6"/>
        </g>
        <g class="mc-cloud-front">
          ${volumetricCloud(CLOUD_HIGH, 'snow', 33.0, 17.0, 11.8, 5.6, 25.0, false)}
        </g>
      `;
    } else {
      const isShowers = (code === 80 || code === 81) && isDay;
      const isHeavy = (code === 65 || code === 82 || code === 55);
      defs = (isShowers ? celestialDefs : '') + cloudDefs(isHeavy ? 'storm' : 'rain') + `
        <linearGradient id="dp_${uid}" x1="30%" y1="0%" x2="70%" y2="100%">
          <stop offset="0%" stop-color="#7dd3fc"/>
          <stop offset="50%" stop-color="#0ea5e9"/>
          <stop offset="100%" stop-color="#0369a1"/>
        </linearGradient>
      `;
      const rearOrSun = isShowers
        ? sunMarkup(44.5, 13.8, 7.8, 7)
        : `<g class="mc-cloud-rear" filter="url(#csr_${uid})"><path d="${CLOUD_REAR}" fill="url(#cr_${uid})" stroke="rgba(71,94,120,0.24)" stroke-width="0.55"/></g>`;
      base = `
        ${rearOrSun}
        <g class="mc-cloud-front">
          ${volumetricCloud(CLOUD_HIGH, isHeavy ? 'storm' : 'rain', 33.0, 17.0, 11.8, 5.5, 25.0, isShowers)}
        </g>
      `;
    }

    if (code < 95 && code !== 45 && code !== 48 && code > 2) {
      if (stars >= 1 && drops >= 1) {
        precip = mkDroplet(24.5, 43.0, 1.04, 'mc-d1') + mkSnowflake(39.5, 43.5, 4.4, 'mc-d2');
      } else if (stars >= 4) {
        precip = mkSnowflake(19.5, 41.5, 3.7, 'mc-d1') + mkSnowflake(32.5, 42.5, 4.2, 'mc-d2') + mkSnowflake(45.5, 41.5, 3.7, 'mc-d3') + mkSnowflake(26.0, 50.0, 3.2, 'mc-d4') + mkSnowflake(39.0, 50.0, 3.2, 'mc-d5');
      } else if (stars === 3) {
        precip = mkSnowflake(20.5, 42.0, 3.9, 'mc-d1') + mkSnowflake(32.5, 46.5, 4.1, 'mc-d2') + mkSnowflake(44.5, 42.0, 3.9, 'mc-d3');
      } else if (stars === 2) {
        precip = mkSnowflake(24.5, 43.5, 4.4, 'mc-d1') + mkSnowflake(39.5, 43.5, 4.4, 'mc-d2');
      } else if (stars === 1) {
        precip = mkSnowflake(32.0, 44.0, 4.8, 'mc-d1');
      } else if (drops >= 4) {
        precip = mkDroplet(18.5, 41.2, 0.92, 'mc-d1') + mkDroplet(28.5, 45.2, 1.0, 'mc-d2') + mkDroplet(38.0, 41.2, 0.92, 'mc-d3') + mkDroplet(46.5, 45.6, 0.92, 'mc-d4');
      } else if (drops === 3) {
        precip = mkDroplet(21.5, 42.0, 0.98, 'mc-d1') + mkDroplet(32.0, 45.5, 1.04, 'mc-d2') + mkDroplet(42.5, 42.0, 0.98, 'mc-d3');
      } else if (drops === 2) {
        const sc = (code >= 51 && code <= 55) ? 0.85 : 1.02;
        precip = mkDroplet(25.5, 43.2, sc, 'mc-d1') + mkDroplet(38.0, 43.2, sc, 'mc-d2');
      } else if (drops === 1) {
        const sc = (code >= 51 && code <= 55) ? 0.86 : 1.08;
        precip = mkDroplet(31.8, 43.5, sc, 'mc-d1');
      }
    }

    if (isBlizz) {
      badge = `
        <g transform="translate(2, 2.5)">
          <path d="M9.5 1.2 C10.3 1.2 11.0 1.7 11.4 2.4 L18.2 14.6 C18.6 15.4 18.6 16.3 18.2 17.0 C17.8 17.7 17.0 18.1 16.2 18.1 L2.8 18.1 C2.0 18.1 1.2 17.7 0.8 17.0 C0.4 16.3 0.4 15.4 0.8 14.6 L7.6 2.4 C8.0 1.7 8.7 1.2 9.5 1.2 Z" fill="#f59e0b" stroke="#ffffff" stroke-width="1.2"/>
          <path d="M5.8 11.4h5.4c1.2 0 1.9-.7 1.9-1.6 0-.9-.7-1.6-1.6-1.6-.6 0-1.1.3-1.4.8" fill="none" stroke="#ffffff" stroke-width="1.45" stroke-linecap="round"/>
          <path d="M6.4 14.1h4.1c.9 0 1.5.5 1.5 1.2 0 .6-.4 1.1-1.0 1.2" fill="none" stroke="#fffbeb" stroke-width="1.35" stroke-linecap="round"/>
        </g>
      `;
    }

    return `<svg width="${width}" height="${height}" viewBox="0 0 64 56" fill="none" shape-rendering="geometricPrecision" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}" class="mc-icon-svg inline-block select-none overflow-visible"><defs>${defs}</defs>${base}${precip}${badge}</svg>`;
  }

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

    return renderDetailedMeteoIcon({ code: c, isDay: d, stars, drops, isBlizzard: (c === 86) }, size);
  }

  // =========================================================================
  // GLOBAL LIVING RETINA ATMOSPHERIC SKY & DRIFTING VOLUMETRIC CLOUDS
  // =========================================================================
  function buildCloudPanoramaSvg(layer, suffix) {
    // Seamless 2-tile repeating 1440px SVG panorama (pair side-by-side => 200% track)
    if (layer === 'far') {
      return `<svg viewBox="0 0 1440 360" preserveAspectRatio="xMidYMin slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="skyCFar_${suffix}" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="var(--cloud-top)" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="var(--cloud-bot)" stop-opacity="0.30"/>
          </linearGradient>
          <filter id="blurFar_${suffix}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>
        </defs>
        <g filter="url(#blurFar_${suffix})" fill="url(#skyCFar_${suffix})">
          <path d="M40 155c18-32 62-44 102-32 24-44 86-56 132-26 32-12 72 6 88 38 36 0 64 20 68 48H18c-8-14 4-24 22-28z"/>
          <path d="M510 120c22-36 74-48 118-34 30-52 104-64 156-28 40-10 86 12 104 46 44 2 76 24 78 52H480c-10-16 8-28 30-36z"/>
          <path d="M1040 165c20-28 60-38 96-26 26-40 84-50 126-22 34-8 74 10 88 38 32 0 58 18 62 42h-394c-8-14 4-24 22-32z"/>
        </g>
      </svg>`;
    }
    if (layer === 'mid') {
      return `<svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="skyCMid_${suffix}" x1="25%" y1="0%" x2="45%" y2="100%">
            <stop offset="0%" stop-color="var(--cloud-top)" stop-opacity="0.98"/>
            <stop offset="56%" stop-color="var(--cloud-mid)" stop-opacity="0.82"/>
            <stop offset="100%" stop-color="var(--cloud-bot)" stop-opacity="0.46"/>
          </linearGradient>
          <filter id="blurMid_${suffix}" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation="3.5"/></filter>
        </defs>
        <g filter="url(#blurMid_${suffix})" fill="url(#skyCMid_${suffix})">
          <path d="M-20 265c22-46 78-62 128-44 28-68 108-92 174-52 44-22 104 2 130 48 52-6 96 22 106 66 28 8 44 28 40 48H-40z"/>
          <path d="M490 225c18-38 66-52 108-36 30-60 98-76 154-40 42-14 88 10 108 50 42-2 78 20 84 54H468c-8-12 4-22 22-28z"/>
          <path d="M980 285c24-44 76-58 122-40 28-64 102-84 164-46 42-16 98 6 122 48 42-2 78 18 84 56H956c-10-10 4-14 24-18z"/>
        </g>
      </svg>`;
    }
    return `<svg viewBox="0 0 1440 360" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="skyCNear_${suffix}" x1="30%" y1="0%" x2="55%" y2="100%">
          <stop offset="0%" stop-color="var(--cloud-top)" stop-opacity="0.96"/>
          <stop offset="64%" stop-color="var(--cloud-mid)" stop-opacity="0.68"/>
          <stop offset="100%" stop-color="var(--cloud-bot)" stop-opacity="0.08"/>
        </linearGradient>
        <filter id="blurNear_${suffix}" x="-8%" y="-8%" width="116%" height="116%"><feGaussianBlur stdDeviation="5.5"/></filter>
      </defs>
      <g filter="url(#blurNear_${suffix})" fill="url(#skyCNear_${suffix})">
        <path d="M100 340c24-56 92-80 156-56 38-80 138-106 220-58 58-28 134 2 164 62 66-8 122 26 134 78H70z"/>
        <path d="M840 355c26-62 96-88 164-62 42-86 150-112 238-60 64-24 142 8 174 70 46-4 88 22 96 68H808z"/>
      </g>
    </svg>`;
  }

  function detectDefaultSky() {
    const p = (typeof window !== 'undefined' && window.location && window.location.pathname || '').toLowerCase();
    if (p.includes('snow')) return 'snow';
    if (p.includes('anomal')) return 'cloudy';
    return 'partly';
  }

  function skyKeyFromWmo(wmo, isDay) {
    const code = resolveWmoCode(wmo, '');
    const day = !(isDay === 0 || isDay === false);
    if (code >= 95) return 'storm';
    if ((code >= 71 && code <= 77) || code === 85 || code === 86 || code === 68 || code === 69) return 'snow';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return 'rain';
    if (!day) return 'night';
    if (code === 0) return 'clear';
    if (code === 1 || code === 2) return 'partly';
    return 'cloudy';
  }

  function syncSkyToggleButtons() {
    if (typeof document === 'undefined') return;
    const paused = document.documentElement.classList.contains('meteo-motion-paused');
    const buttons = document.querySelectorAll('[data-sky-motion-toggle]');
    buttons.forEach(btn => {
      btn.setAttribute('aria-label', paused ? 'Включить анимацию облаков' : 'Пауза анимации облаков');
      btn.setAttribute('title', paused ? 'Включить движение облаков' : 'Остановить движение облаков');
      btn.innerHTML = paused
        ? '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></svg>'
        : '<svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/></svg>';
    });
  }

  function mountLivingSky(initialSky) {
    if (typeof document === 'undefined' || !document.body) return null;
    try {
      if (localStorage.getItem('meteo_sky_motion') === 'paused') {
        document.documentElement.classList.add('meteo-motion-paused');
      }
    } catch (e) {}

    let sky = document.getElementById('meteo-living-sky');
    if (sky) {
      if (initialSky) sky.setAttribute('data-sky', initialSky);
      syncSkyToggleButtons();
      return sky;
    }

    const chosen = initialSky || detectDefaultSky();
    sky = document.createElement('div');
    sky.id = 'meteo-living-sky';
    sky.className = 'meteo-living-sky';
    sky.setAttribute('data-sky', chosen);
    sky.setAttribute('aria-hidden', 'true');

    sky.innerHTML = `
      <div class="meteo-sky-gradient"></div>
      <div class="meteo-sky-sun-glow"></div>
      <div class="meteo-sky-stars"></div>
      <div class="meteo-sky-layer meteo-sky-layer-far"><div class="meteo-cloud-tile">${buildCloudPanoramaSvg('far', 'a')}</div><div class="meteo-cloud-tile">${buildCloudPanoramaSvg('far', 'b')}</div></div>
      <div class="meteo-sky-layer meteo-sky-layer-mid"><div class="meteo-cloud-tile">${buildCloudPanoramaSvg('mid', 'a')}</div><div class="meteo-cloud-tile">${buildCloudPanoramaSvg('mid', 'b')}</div></div>
      <div class="meteo-sky-layer meteo-sky-layer-near"><div class="meteo-cloud-tile">${buildCloudPanoramaSvg('near', 'a')}</div><div class="meteo-cloud-tile">${buildCloudPanoramaSvg('near', 'b')}</div></div>
      <div class="meteo-sky-precip"></div>
    `;

    document.body.insertBefore(sky, document.body.firstChild);
    syncSkyToggleButtons();
    return sky;
  }

  function setMeteoAtmosphere(wmo, isDay) {
    if (typeof document === 'undefined') return;
    const sky = mountLivingSky();
    if (!sky) return;
    sky.setAttribute('data-sky', skyKeyFromWmo(wmo, isDay));
  }

  function toggleMeteoSkyMotion() {
    if (typeof document === 'undefined') return false;
    const rootEl = document.documentElement;
    const isPaused = rootEl.classList.toggle('meteo-motion-paused');
    try { localStorage.setItem('meteo_sky_motion', isPaused ? 'paused' : 'play'); } catch (e) {}
    syncSkyToggleButtons();
    return !isPaused;
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => mountLivingSky());
    } else {
      mountLivingSky();
    }
  }

  // =========================================================================
  // GISMETEO-STYLE CONTINUOUS STEPPED TEMPERATURE RIBBON
  // =========================================================================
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
        daysMap[datePart] = { dateStr: `${dayNames[dayOfWeek]}, ${dt.getDate()} ${monthNames[dt.getMonth()]}`, isWeekend, slots: {} };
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
          if (isBlizzard || code === 75 || code === 86) stars = 4;
          else if (code === 73 || code === 85) stars = 2;
          else if (code === 71 || code === 77) stars = 1;
          else if (code === 56 || code === 57 || code === 66 || code === 67 || code === 68 || code === 69) { stars = 1; drops = 1; }
          else if (code === 65 || code === 82) drops = 4;
          else if (code === 63 || code === 81) drops = 2;
          else if (code === 51 || code === 53 || code === 55 || code === 61 || code === 80) drops = 1;

          daysMap[datePart].slots[p.name] = {
            name: p.name, hour: p.label, temp, code, isDay: isDaySlot,
            wind, gust, dir: wDir, dirName, isBlizzard, stars, drops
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
      if (ordered.length === 4) resultDays.push({ dateStr: dObj.dateStr, isWeekend: dObj.isWeekend, slots: ordered });
    }
    return resultDays;
  }

  function renderGismeteoFlawless(city, region, days) {
    if (!days || !days.length) return '';

    const allSlots = [];
    days.forEach(d => d.slots.forEach(s => allSlots.push(s)));
    const N = allSlots.length;
    const slotWidth = (N <= 12) ? 94 : 78;
    const totalW = N * slotWidth;
    const ribbonH = 82;
    const bandH = 34;

    const allTemps = allSlots.map(s => s.temp);
    const minT = Math.min(...allTemps);
    const maxT = Math.max(...allTemps);
    const rangeT = Math.max(1, maxT - minT);
    const availH = ribbonH - bandH - 12;

    const steps = allSlots.map(s => {
      const norm = (s.temp - minT) / rangeT;
      const topY = Math.round((1 - norm) * availH + 6);
      return { temp: s.temp, topY, bottomY: topY + bandH, midY: topY + bandH / 2 };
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
    const gradTop = isWarmBand ? (isDark ? 'rgba(217,119,6,0.72)' : 'rgba(254,240,138,0.88)') : (isDark ? 'rgba(2,132,199,0.70)' : 'rgba(204,234,255,0.88)');
    const gradBot = isWarmBand ? (isDark ? 'rgba(180,83,9,0.68)' : 'rgba(253,224,71,0.84)') : (isDark ? 'rgba(3,105,161,0.68)' : 'rgba(164,214,251,0.84)');
    const strokeCol = isWarmBand ? (isDark ? '#fbbf24' : '#eab308') : (isDark ? '#7dd3fc' : '#6cb9f0');
    const tempInk = isDark ? '#f8fafc' : (isWarmBand ? '#713f12' : '#0c4a6e');

    const tempTexts = steps.map((st, i) => {
      const cx = i * slotWidth + slotWidth / 2;
      const sign = st.temp > 0 ? `+${st.temp}` : `${st.temp}`;
      return `<text x="${cx}" y="${st.midY}" text-anchor="middle" dominant-baseline="central" font-family="'Onest', 'Inter', system-ui, sans-serif" font-weight="700" font-size="14" fill="${tempInk}" class="select-none pointer-events-none weather-num">${sign}°</text>`;
    }).join('');

    const daysColumnsHtml = days.map((d, dIdx) => {
      const dayHeaderColor = d.isWeekend ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-slate-100';
      const dayBorder = (dIdx > 0) ? 'border-l border-slate-200/70 dark:border-white/10' : '';

      const slotsHtml = d.slots.map(s => `
        <div style="width: ${slotWidth}px;" class="shrink-0 flex flex-col items-center">
          <div class="py-1 text-center text-[11px] font-medium text-slate-600 dark:text-slate-400 select-none">${s.name}</div>
          <div class="py-1 flex items-center justify-center min-h-[52px]" title="${s.name} (${s.hour}): ${s.temp > 0 ? '+' : ''}${s.temp}°C, ${getWmoDescription(s.code)}">
            ${renderDetailedMeteoIcon(s, 48)}
          </div>
        </div>
      `).join('');

      return `
        <div style="width: ${d.slots.length * slotWidth}px;" class="shrink-0 ${dayBorder} flex flex-col">
          <div class="px-3 py-2 text-[13px] font-semibold tracking-tight ${dayHeaderColor} border-b border-slate-200/70 dark:border-white/10 glass-tile rounded-none">${d.dateStr}</div>
          <div class="flex">${slotsHtml}</div>
        </div>
      `;
    }).join('');

    const windsHtml = allSlots.map(s => {
      let gustCls = 'bg-slate-200/55 dark:bg-white/10 text-slate-700 dark:text-slate-200';
      if (s.gust >= 15) gustCls = 'bg-rose-100/90 dark:bg-rose-950/75 text-rose-700 dark:text-rose-300 font-semibold';
      else if (s.gust >= 10) gustCls = 'bg-amber-100/90 dark:bg-amber-950/75 text-amber-800 dark:text-amber-300 font-semibold';

      return `
        <div style="width: ${slotWidth}px;" class="shrink-0 px-1 py-1">
          <div class="text-center rounded-xl glass-tile overflow-hidden">
            <div class="pt-1.5 pb-1 px-0.5">
              <div class="weather-num font-bold text-xs sm:text-[13px] text-slate-900 dark:text-slate-100 leading-none">${s.wind}</div>
              <div class="flex items-center justify-center gap-1 text-[10px] mt-1 text-slate-600 dark:text-slate-300">
                <svg style="transform: rotate(${s.dir}deg)" class="w-2.5 h-2.5 text-sky-600 dark:text-sky-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 19V5m0 0l-4 4m4-4l4 4"/>
                </svg>
                <span>${s.dirName}</span>
              </div>
            </div>
            <div class="py-0.5 px-0.5 weather-num text-[11px] ${gustCls}" title="Порывы ветра, м/с">${s.gust}</div>
          </div>
        </div>
      `;
    }).join('');

    const randId = 'grib_' + (++_uidSeq);
    const daysWord = ruDaysWord(days.length);

    return `
      <div class="w-full glass-card rounded-2xl p-4 sm:p-5 overflow-hidden mb-4">
        <div class="flex flex-wrap items-center justify-between pb-3 gap-2 border-b border-slate-200/70 dark:border-white/10">
          <div>
            <h2 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tracking-tight">Погода в г. ${city ? city.replace(/^г\.\s*/i, '') : 'Москва'} на ${daysWord}</h2>
            <div class="text-xs text-slate-600 dark:text-slate-300 mt-0.5">По времени суток: ночь, утро, день, вечер · температура, ветер и порывы</div>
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
            </div>` : ''}
          </div>
        </div>
        <div class="relative w-full mt-2">
          <div id="${randId}" class="overflow-x-auto pb-1 scroll-smooth">
            <div style="min-width: ${totalW}px;" class="flex flex-col select-none">
              <div class="flex w-full rounded-xl overflow-hidden border border-slate-200/70 dark:border-white/10">${daysColumnsHtml}</div>
              <div class="px-2 pt-3 pb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">Температура воздуха, °C</div>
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
              <div class="px-2 pt-3 pb-1 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-300">
                <span>Ветер и порывы, м/с</span>
                <span class="text-[11px] font-normal text-slate-500 dark:text-slate-400">верх — скорость, низ — порывы</span>
              </div>
              <div class="flex w-full">${windsHtml}</div>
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
    renderGismeteoFlawless,
    setMeteoAtmosphere,
    toggleMeteoSkyMotion,
    mountLivingSky
  };

}));
