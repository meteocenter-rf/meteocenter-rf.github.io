/**
 * MeteoPortal — Centralized Monetization, Analytics & Conversion Engine
 * - Single source of truth for Yandex.Metrika (152-FZ consent-aware), RSYA ad slots (zero-CLS),
 *   optional 38-FZ compliant affiliate links, SBP donations, and commercial B2B services funnel.
 * - Edit window.METEO_MONETIZATION_CONFIG below to activate RSYA or affiliate tags in 10 seconds.
 */

(function () {
  'use strict';

  const CONFIG = window.METEO_MONETIZATION_CONFIG = {
    metrikaId: 112330199,
    rsya: {
      // Поставьте true и впишите Block ID из кабинета РСЯ (формат "R-A-XXXXXXX-1")
      enabled: false,
      blocks: {
        topBanner: '',
        inFeed: '',
        cityBanner: '',
        mobileFloor: ''
      }
    },
    affiliate: {
      // Включать ТОЛЬКО с реальным marker/clid и зарегистрированным токеном erid (38-ФЗ)
      enabled: false,
      providerName: 'Партнёрское предложение',
      erid: '',
      flightsUrl: '',
      hotelsUrl: ''
    },
    contacts: {
      ownerName: 'Данила Владимирович Р.',
      tgHandle: 'Danila_Vladimirovich_Ru',
      tgUrl: 'https://t.me/Danila_Vladimirovich_Ru',
      vkGroupUrl: 'https://vk.com/club241257551',
      vkDmUrl: 'https://vk.me/id444630800',
      email: 'taimyr.dolgan@mail.ru',
      sbpPhoneRaw: '79803484053',
      sbpPhoneDisplay: '+7 980 348-40-53',
      sbpBank: 'ПАО «СберБанк» (СБП без комиссии)'
    }
  };

  // Detect path prefix for /city/*.html pages
  const isCitySubpage = /\/city\//.test(window.location.pathname.replace(/\\/g, '/'));
  const BASE = isCitySubpage ? '../' : '';

  // 1. Unified Consent-Aware Yandex.Metrika Loader & Goal Tracker
  function loadYandexMetrika() {
    if (!CONFIG.metrikaId || window.__ym_loaded) return;
    window.__ym_loaded = true;
    (function (m, e, t, r, i, k, a) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
      m[i].l = 1 * new Date();
      for (var j = 0; j < document.scripts.length; j++) {
        if (document.scripts[j].src === r) return;
      }
      k = e.createElement(t);
      a = e.getElementsByTagName(t)[0];
      k.async = 1;
      k.src = r;
      a.parentNode.insertBefore(k, a);
    })(window, document, 'script', `https://mc.yandex.ru/metrika/tag.js?id=${CONFIG.metrikaId}`, 'ym');
    window.ym(CONFIG.metrikaId, 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: true
    });
  }

  window.initYandexMetrika = window.initYandexMetrika || loadYandexMetrika;

  try {
    if (localStorage.getItem('meteo_cookie_consent') === 'all') {
      loadYandexMetrika();
    }
  } catch (e) {}

  window.trackMeteoGoal = function (goalName, params) {
    try {
      if (typeof window.ym === 'function' && CONFIG.metrikaId) {
        window.ym(CONFIG.metrikaId, 'reachGoal', goalName, params || {});
      }
    } catch (e) {}
  };

  // 2. Zero-CLS RSYA Auto-Mount Engine
  let rsyaScriptLoaded = false;
  function loadRsyaScript(cb) {
    if (rsyaScriptLoaded) return cb();
    rsyaScriptLoaded = true;
    window.yaContextCb = window.yaContextCb || [];
    const s = document.createElement('script');
    s.src = 'https://yandex.ru/ads/system/context.js';
    s.async = true;
    s.onload = cb;
    document.head.appendChild(s);
  }

  function mountRsyaSlots() {
    const slots = document.querySelectorAll('[data-meteo-rsya]');
    if (!slots.length) return;
    if (!CONFIG.rsya.enabled) {
      slots.forEach(el => { el.setAttribute('data-rsya-active', 'false'); });
      return;
    }
    const activeEntries = [];
    slots.forEach((el, idx) => {
      const key = el.getAttribute('data-meteo-rsya');
      const blockId = (CONFIG.rsya.blocks && CONFIG.rsya.blocks[key]) || '';
      if (!blockId) {
        el.setAttribute('data-rsya-active', 'false');
        return;
      }
      if (!el.id) el.id = `yandex_rtb_${key}_${idx}`;
      el.setAttribute('data-rsya-active', 'true');
      activeEntries.push({ elId: el.id, blockId, key });
    });
    if (!activeEntries.length) return;
    loadRsyaScript(() => {
      window.yaContextCb = window.yaContextCb || [];
      activeEntries.forEach(({ elId, blockId, key }) => {
        window.yaContextCb.push(() => {
          if (window.Ya && window.Ya.Context && window.Ya.Context.AdvManager) {
            window.Ya.Context.AdvManager.render({ blockId, renderTo: elId });
            window.trackMeteoGoal('rsya_impression', { slot: key });
          }
        });
      });
    });
  }

  // 3. Shared Lightweight SBP Donation Modal (for subpages & 108 city pages that lack index's modal)
  let _quickDonateAmount = 300;
  function ensureQuickDonateModal() {
    let modal = document.getElementById('meteo-quick-donate-modal');
    if (modal) return modal;
    modal = document.createElement('dialog');
    modal.id = 'meteo-quick-donate-modal';
    modal.setAttribute('closedby', 'any');
    modal.setAttribute('aria-labelledby', 'mqd-title');
    modal.style.cssText = 'padding:0;border:0;border-radius:16px;max-width:440px;width:calc(100% - 24px);background:var(--bg-surface,#fff);color:var(--ink-primary,#111827);box-shadow:0 20px 50px -12px rgba(15,23,42,.35);border:1px solid var(--border-strong,#c7d2df);overflow:hidden;';
    modal.innerHTML = `
      <div style="padding:18px 20px;border-bottom:1px solid var(--border,#dfe6ee);display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <div>
          <h2 id="mqd-title" style="margin:0;font-size:15px;font-weight:700;">Поддержать МетеоПортал</h2>
          <p style="margin:2px 0 0;font-size:11.5px;color:var(--ink-muted,#5a6678);">Прямой перевод через СБП без комиссии (НПД 422-ФЗ)</p>
        </div>
        <button type="button" id="mqd-close" aria-label="Закрыть" style="background:transparent;border:0;color:var(--ink-muted,#5a6678);cursor:pointer;font-size:20px;line-height:1;padding:4px 8px;">×</button>
      </div>
      <div style="padding:18px 20px;font-size:12.5px;display:flex;flex-direction:column;gap:12px;">
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;" id="mqd-presets">
          ${[150, 300, 500, 1000].map(v => `<button type="button" class="monetize-chip" data-amt="${v}">${v} ₽</button>`).join('')}
        </div>
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px;border-radius:12px;background:var(--bg-subtle,#f7f9fc);border:1px solid var(--border,#dfe6ee);text-align:center;">
          <img src="${BASE}sbp-qr.svg" alt="QR-код СБП СберБанк" width="148" height="148" style="background:#fff;border-radius:10px;border:1px solid #e2e8f0;padding:6px;" />
          <div style="font-size:11.5px;color:var(--ink-secondary,#374151);">
            Получатель: <strong>${CONFIG.contacts.ownerName}</strong><br>
            ${CONFIG.contacts.sbpBank}
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:center;">
            <code id="mqd-phone" style="font-family:var(--font-mono,monospace);font-weight:700;font-size:13.5px;">${CONFIG.contacts.sbpPhoneDisplay}</code>
            <button type="button" id="mqd-copy" class="monetize-chip" style="min-height:28px;font-size:11px;font-family:var(--font-sans,sans-serif);">Копировать номер</button>
          </div>
          <div style="font-size:11.5px;color:var(--ink-muted,#5a6678);">Рекомендуемая сумма: <strong id="mqd-amt-lbl" style="color:var(--ink-primary,#111827);font-family:var(--font-mono,monospace);">300 ₽</strong></div>
        </div>
        <a id="mqd-tg" href="${CONFIG.contacts.tgUrl}" target="_blank" rel="noopener noreferrer" class="btn-primary" style="text-decoration:none;text-align:center;">Подтвердить перевод / получить чек в Telegram</a>
        <p style="margin:0;font-size:10.5px;color:var(--ink-muted,#5a6678);line-height:1.4;text-align:center;">
          Добровольная поддержка открытого проекта. Фискальный чек ФНС «Мой налог» (422-ФЗ) по запросу.
        </p>
      </div>
    `;
    document.body.appendChild(modal);

    // Fallback light dismiss for browsers without closedby
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOut = false;
      const isOut = (e) => {
        const r = modal.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      modal.addEventListener('pointerdown', (e) => { pressedOut = isOut(e); });
      modal.addEventListener('pointerup', (e) => { if (pressedOut && isOut(e)) modal.close(); });
    }

    modal.querySelector('#mqd-close').addEventListener('click', () => modal.close());
    modal.querySelectorAll('#mqd-presets button').forEach(btn => {
      btn.addEventListener('click', () => {
        _quickDonateAmount = parseInt(btn.getAttribute('data-amt'), 10) || 300;
        syncQuickDonateUi(modal);
      });
    });
    modal.querySelector('#mqd-copy').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      navigator.clipboard && navigator.clipboard.writeText(CONFIG.contacts.sbpPhoneRaw).catch(() => {});
      btn.textContent = 'Скопировано';
      setTimeout(() => { btn.textContent = 'Копировать номер'; }, 2000);
      window.trackMeteoGoal('donate_sbp_step2', { amount: _quickDonateAmount, source: 'quick_modal' });
    });
    modal.querySelector('#mqd-tg').addEventListener('click', () => {
      window.trackMeteoGoal('donate_confirmed', { amount: _quickDonateAmount, source: 'quick_modal' });
    });
    return modal;
  }

  function syncQuickDonateUi(modal) {
    const lbl = modal.querySelector('#mqd-amt-lbl');
    if (lbl) lbl.textContent = `${_quickDonateAmount.toLocaleString('ru-RU')} ₽`;
    modal.querySelectorAll('#mqd-presets button').forEach(b => {
      const active = parseInt(b.getAttribute('data-amt'), 10) === _quickDonateAmount;
      b.style.background = active ? 'var(--accent-solid,#006bb6)' : '';
      b.style.color = active ? '#ffffff' : '';
      b.style.borderColor = active ? 'var(--accent-solid,#006bb6)' : '';
    });
    const tg = modal.querySelector('#mqd-tg');
    if (tg) {
      const msg = encodeURIComponent(`Здравствуйте, Данила Владимирович! Поддержал МетеоПортал на ${_quickDonateAmount} ₽ через СБП.`);
      tg.href = `${CONFIG.contacts.tgUrl}?text=${msg}`;
    }
  }

  function triggerDonate(amount) {
    const amt = parseInt(amount, 10) || 300;
    if (typeof window.openDonationModal === 'function') {
      window.openDonationModal(amt);
      return;
    }
    _quickDonateAmount = amt;
    const modal = ensureQuickDonateModal();
    syncQuickDonateUi(modal);
    window.trackMeteoGoal('donate_open', { amount: amt, source: 'quick_modal' });
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
  }
  window.triggerMeteoDonate = triggerDonate;

  // 4. Optional PWA Install Prompt Hook
  let deferredInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    document.querySelectorAll('.meteo-pwa-btn').forEach(b => { b.style.display = 'inline-flex'; });
  });

  // 5. Render Clean Editorial Monetization & Services Hub
  function resolveActiveCity(el) {
    const explicit = el.getAttribute('data-city');
    if (explicit) return explicit.trim();
    if (el.getAttribute('data-city-source') === 'current' && typeof window.currentCity === 'string' && window.currentCity) {
      return window.currentCity.replace(/\s*\(.*?\)/g, '').trim();
    }
    return '';
  }

  function escapeText(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function renderMonetizeHubs() {
    const hosts = document.querySelectorAll('[data-meteo-monetize]');
    if (!hosts.length) return;

    hosts.forEach(host => {
      const city = resolveActiveCity(host);
      const cityQ = city ? `&city=${encodeURIComponent(city)}` : '';
      const cityLabel = city ? ` для г. ${escapeText(city)}` : '';
      const svcBase = `${BASE}services.html`;

      const affiliateHtml = (CONFIG.affiliate.enabled && CONFIG.affiliate.erid && CONFIG.affiliate.flightsUrl) ? `
        <div style="margin-top:0.65rem;padding-top:0.65rem;border-top:1px solid var(--border,#dfe6ee);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;">
          <span style="color:var(--ink-muted,#5a6678);">Поездка${cityLabel}? Сравните цены на билеты и жильё <span style="opacity:.75;">(Реклама · erid: ${escapeText(CONFIG.affiliate.erid)})</span></span>
          <a href="${escapeText(CONFIG.affiliate.flightsUrl)}" target="_blank" rel="noopener sponsored" class="monetize-chip" style="min-height:28px;font-size:11px;font-family:var(--font-sans,sans-serif);text-decoration:none;">Перейти →</a>
        </div>` : '';

      host.innerHTML = `
        <section class="monetize-hub" aria-label="Поддержка проекта и коммерческие услуги">
          <!-- Left: Support via SBP -->
          <div class="monetize-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
            <div>
              <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
                <h2 style="margin:0;font-size:14.5px;font-weight:700;color:var(--ink-primary,#111827);">Поддержать развитие проекта</h2>
                <span style="font-size:10.5px;font-family:var(--font-mono,monospace);color:var(--ink-muted,#5a6678);white-space:nowrap;">СБП · 0%</span>
              </div>
              <p style="margin:0;font-size:12px;color:var(--ink-muted,#5a6678);line-height:1.45;">
                МетеоПортал работает без навязчивых всплывающих окон и открывает архив 1890–2026 бесплатно. Любой вклад помогает оплачивать серверы и развивать точность карт.
              </p>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <button type="button" class="monetize-chip" data-donate-amt="150">150 ₽</button>
              <button type="button" class="monetize-chip" data-donate-amt="300">300 ₽</button>
              <button type="button" class="monetize-chip" data-donate-amt="500">500 ₽</button>
              <button type="button" class="monetize-chip" data-donate-amt="1000">1 000 ₽</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding-top:6px;border-top:1px solid var(--border,#dfe6ee);font-size:11.5px;">
              <a href="${CONFIG.contacts.vkGroupUrl}" target="_blank" rel="noopener noreferrer" data-track-goal="vk_join" style="color:var(--accent,#006bb6);font-weight:600;text-decoration:none;">Сообщество ВК →</a>
              <button type="button" class="meteo-pwa-btn" style="display:none;background:transparent;border:0;padding:0;color:var(--ink-secondary,#374151);font-size:11.5px;font-weight:600;cursor:pointer;align-items:center;gap:4px;">Установить приложение</button>
              <span style="margin-left:auto;font-size:10.5px;color:var(--ink-muted,#5a6678);">Чек НПД 422-ФЗ</span>
            </div>
          </div>

          <!-- Right: Commercial B2B Services & Advertising -->
          <div class="monetize-card" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <h2 style="margin:0;font-size:14.5px;font-weight:700;color:var(--ink-primary,#111827);">Услуги и данные под задачу${cityLabel}</h2>
              <a href="${svcBase}" style="font-size:11.5px;font-weight:600;color:var(--accent,#006bb6);text-decoration:none;white-space:nowrap;">Все услуги →</a>
            </div>
            <div style="display:flex;flex-direction:column;gap:5px;font-size:12px;">
              <a class="monetize-service-row" href="${svcBase}?pkg=archive${cityQ}" data-track-goal="service_click_archive">
                <span style="font-weight:500;">Выгрузка архива 1890–2026 (Excel / CSV + графики)</span>
                <strong style="font-family:var(--font-mono,monospace);font-size:11.5px;color:var(--accent,#006bb6);white-space:nowrap;">от 990 ₽</strong>
              </a>
              <a class="monetize-service-row" href="${svcBase}?pkg=widget${cityQ}" data-track-goal="service_click_widget">
                <span style="font-weight:500;">Погодный виджет под ваш бренд (отели, порталы)</span>
                <strong style="font-family:var(--font-mono,monospace);font-size:11.5px;color:var(--accent,#006bb6);white-space:nowrap;">от 1 490 ₽</strong>
              </a>
              <a class="monetize-service-row" href="${svcBase}?pkg=bot${cityQ}" data-track-goal="service_click_bot">
                <span style="font-weight:500;">Telegram-бот или дашборд погодных оповещений</span>
                <strong style="font-family:var(--font-mono,monospace);font-size:11.5px;color:var(--accent,#006bb6);white-space:nowrap;">от 3 900 ₽</strong>
              </a>
              <a class="monetize-service-row" href="${svcBase}?pkg=ads${cityQ}" data-track-goal="service_click_ads">
                <span style="font-weight:500;">Реклама на портале и 108 страницах городов</span>
                <strong style="font-family:var(--font-mono,monospace);font-size:11.5px;color:var(--accent,#006bb6);white-space:nowrap;">от 2 500 ₽/мес</strong>
              </a>
            </div>
            ${affiliateHtml}
          </div>
        </section>
      `;

      host.querySelectorAll('[data-donate-amt]').forEach(btn => {
        btn.addEventListener('click', () => {
          triggerDonate(btn.getAttribute('data-donate-amt'));
        });
      });

      host.querySelectorAll('[data-track-goal]').forEach(link => {
        link.addEventListener('click', () => {
          window.trackMeteoGoal(link.getAttribute('data-track-goal'), { city });
        });
      });

      host.querySelectorAll('.meteo-pwa-btn').forEach(btn => {
        if (deferredInstallPrompt) btn.style.display = 'inline-flex';
        btn.addEventListener('click', async () => {
          if (!deferredInstallPrompt) return;
          deferredInstallPrompt.prompt();
          try { await deferredInstallPrompt.userChoice; } catch (e) {}
          window.trackMeteoGoal('pwa_install');
          deferredInstallPrompt = null;
          btn.style.display = 'none';
        });
      });
    });
  }

  // Expose refresh helper & auto-init on DOM ready
  window.refreshMeteoMonetization = function () {
    renderMonetizeHubs();
    mountRsyaSlots();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      renderMonetizeHubs();
      mountRsyaSlots();
    });
  } else {
    renderMonetizeHubs();
    mountRsyaSlots();
  }
})();
