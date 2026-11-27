/* ==========================================================================
   ШАБЛОН 6 — UNIFIED CAPI PLATFORM 2027 (DARK & LIGHT DUAL-THEME SYSTEM)
   Інтерактивність: перемикач тем (localStorage), мегаменю, 6-канальний хаб,
   фільтр хроніки, one-click реквізити, command-пошук (/), #login-form-123,
   нижній History Smart Dock з IntersectionObserver та кільцем прогресу
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Перемикач тем (Світла / Темна) із синхронізацією шапки та Drawer
     ------------------------------------------------------------------------ */
  const THEME_KEY = 'buc-capi-theme';
  const themeButtons = Array.from(document.querySelectorAll('[data-theme-set]'));

  function applyTheme(theme, persist = true) {
    const valid = theme === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', valid);

    themeButtons.forEach((btn) => {
      const active = btn.dataset.themeSet === valid;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });

    if (persist) {
      try {
        localStorage.setItem(THEME_KEY, valid);
      } catch {
        // Ігноруємо обмеження приватного режиму браузера
      }
    }
  }

  const initialTheme = document.documentElement.getAttribute('data-theme') || 'dark';
  applyTheme(initialTheme, false);

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.themeSet, true);
    });
  });

  /* ------------------------------------------------------------------------
     2. Мегаменю та капсульний хаб «Екосистема (6)»
     ------------------------------------------------------------------------ */
  const megaTriggers = Array.from(document.querySelectorAll('.nav-trigger[aria-controls]'));
  const ecoTrigger = document.getElementById('eco-trigger');
  const ecoDropdown = document.getElementById('eco-dropdown');

  function closeAllMenus(exceptTrigger = null) {
    megaTriggers.forEach((btn) => {
      if (btn === exceptTrigger) return;
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      btn.setAttribute('aria-expanded', 'false');
      if (panel) panel.hidden = true;
    });

    if (ecoTrigger && ecoDropdown && ecoTrigger !== exceptTrigger) {
      ecoTrigger.setAttribute('aria-expanded', 'false');
      ecoDropdown.hidden = true;
    }
  }

  megaTriggers.forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      const panel = document.getElementById(btn.getAttribute('aria-controls'));
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      closeAllMenus(btn);
      btn.setAttribute('aria-expanded', String(!isOpen));
      if (panel) panel.hidden = isOpen;
    });
  });

  if (ecoTrigger && ecoDropdown) {
    ecoTrigger.addEventListener('click', (event) => {
      event.stopPropagation();
      const isOpen = ecoTrigger.getAttribute('aria-expanded') === 'true';
      closeAllMenus(ecoTrigger);
      ecoTrigger.setAttribute('aria-expanded', String(!isOpen));
      ecoDropdown.hidden = isOpen;
    });
  }

  document.addEventListener('click', (event) => {
    if (!event.target.closest('.has-mega') && !event.target.closest('.eco-hub')) {
      closeAllMenus();
    }
  });

  /* ------------------------------------------------------------------------
     3. Вкладені акордеони підменю та мобільні акордеони футера
     ------------------------------------------------------------------------ */
  const aboutGroup = document.getElementById('drawer-about-group');
  if (aboutGroup && window.innerWidth <= 980) {
    const aboutTrig = aboutGroup.querySelector('.sub-accordion__trigger');
    if (aboutTrig) aboutTrig.setAttribute('aria-expanded', 'false');
  }

  document.querySelectorAll('.sub-accordion__trigger').forEach((trigger) => {
    const body = trigger.nextElementSibling;
    if (!body) return;

    if (trigger.getAttribute('aria-expanded') === 'true') {
      body.classList.add('is-open');
    }

    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
      body.classList.toggle('is-open', !expanded);
    });
  });

  document.querySelectorAll('[data-footer-acc]').forEach((heading) => {
    heading.addEventListener('click', () => {
      if (window.innerWidth > 768) return;
      const col = heading.closest('.footer-col--collapsible');
      if (col) col.classList.toggle('is-open');
    });
  });

  /* ------------------------------------------------------------------------
     4. Фільтр хронологічних етапів (Сцена 3)
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll('.pill-filter__btn[data-filter]'));
  const feedItems = Array.from(document.querySelectorAll('.feed-item[data-group]'));

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      feedItems.forEach((card) => {
        if (filter === 'all') {
          card.classList.remove('is-dimmed', 'is-matched');
        } else {
          const match = card.dataset.group === filter;
          card.classList.toggle('is-dimmed', !match);
          card.classList.toggle('is-matched', match);
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. One-click копіювання офіційних реквізитів у футері
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.copy-sq[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy || '';
      const initial = btn.textContent;

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(val);
        } else {
          const area = document.createElement('textarea');
          area.value = val;
          area.style.position = 'fixed';
          area.style.opacity = '0';
          document.body.appendChild(area);
          area.select();
          document.execCommand('copy');
          document.body.removeChild(area);
        }
        btn.textContent = 'Скопійовано ✓';
        btn.classList.add('is-copied');
      } catch {
        btn.textContent = val;
      }

      window.setTimeout(() => {
        btn.textContent = initial;
        btn.classList.remove('is-copied');
      }, 1800);
    });
  });

  /* ------------------------------------------------------------------------
     6. Клієнтський Drawer та клавіатурний шорткат "/"
     ------------------------------------------------------------------------ */
  const drawer = document.getElementById('client-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const openBtn = document.getElementById('drawer-open');
  const openSearchBtn = document.getElementById('drawer-open-search');
  const closeBtn = document.getElementById('drawer-close');
  const searchInput = document.getElementById('mod-finder-searchword-canvas');

  const drawerTabs = Array.from(document.querySelectorAll('[data-drawer-tab]'));

  function setMobileDrawerView(view) {
    if (!drawer) return;
    const mode = view === 'auth' ? 'auth' : 'nav';
    drawer.setAttribute('data-mobile-view', mode);
    drawerTabs.forEach((tab) => {
      const active = tab.dataset.drawerTab === mode;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
  }

  setMobileDrawerView('nav');

  drawerTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      setMobileDrawerView(tab.dataset.drawerTab);
    });
  });

  let prevFocus = null;

  function openDrawer(focusSearch = false) {
    if (!drawer || !backdrop) return;
    closeAllMenus();
    prevFocus = document.activeElement;
    if (window.innerWidth <= 980) {
      setMobileDrawerView('nav');
    }
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    backdrop.hidden = false;
    document.body.classList.add('drawer-open');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'true');

    if (focusSearch && searchInput) {
      window.setTimeout(() => searchInput.focus(), 60);
    }
  }

  function closeDrawer() {
    if (!drawer || !backdrop) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.hidden = true;
    document.body.classList.remove('drawer-open');
    if (openBtn) openBtn.setAttribute('aria-expanded', 'false');
    if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
  }

  if (openBtn) openBtn.addEventListener('click', () => openDrawer(false));
  if (openSearchBtn) openSearchBtn.addEventListener('click', () => openDrawer(true));
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (backdrop) backdrop.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeAllMenus();
      if (drawer && drawer.classList.contains('is-open')) closeDrawer();
      return;
    }

    const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
    if (event.key === '/' && tag !== 'input' && tag !== 'textarea' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      openDrawer(true);
    }
  });

  /* ------------------------------------------------------------------------
     7. Живий пошук по розділах (form.mod-finder)
     ------------------------------------------------------------------------ */
  const searchForm = document.querySelector('.mod-finder');
  const searchClear = document.getElementById('search-clear');
  const suggestionsEl = document.getElementById('search-suggestions');

  const searchIndex = [
    { title: 'Історія банку, принципи та CAPIbank', meta: 'Огляд', target: '#sec-overview', keys: 'історія принцип консерватизм capibank 1992 закарпаття мукачево місія' },
    { title: 'Хроніка етапів 1994 — 2020', meta: 'Хроніка', target: '#sec-timeline', keys: '1994 1995 1996 2002 2010 2019 2020 філія статут ват пат приватне' },
    { title: 'Безстрокова ліцензія НБУ № 26 та репутація', meta: 'Ліцензія', target: '#sec-license', keys: 'ліцензія 26 ст.47 1587-іх необмежений реєстр 138' },
    { title: 'Членство в 6 фінансових інституціях', meta: 'Членство', target: '#sec-members', keys: 'swift 2001 фгвфо ауб парь паpд пвбкі фондові торгівці' },
    { title: 'Платіжні системи (Visa, ПРОСТІР, СЕП) та ЗУ № 1591-IX', meta: 'Платежі', target: '#sec-payments', keys: 'visa простір сеп 1591-ix дебет трансфер рко оферта нбу' },
    { title: 'Реквізити з копіюванням та контакти', meta: 'Футер', target: '#site-footer', keys: '320371 22868414 100267316 228684126651 nbu_iyv ukcauauk office@buc.com.ua' }
  ];

  function renderSuggestions(query) {
    if (!suggestionsEl) return;
    const norm = query.trim().toLowerCase();
    if (!norm) {
      suggestionsEl.hidden = true;
      suggestionsEl.innerHTML = '';
      return;
    }

    const hits = searchIndex.filter((item) =>
      item.title.toLowerCase().includes(norm) || item.keys.includes(norm)
    );

    if (!hits.length) {
      suggestionsEl.hidden = false;
      suggestionsEl.innerHTML = '<li><button type="button" disabled><span>Збігів на сторінці не знайдено</span></button></li>';
      return;
    }

    suggestionsEl.innerHTML = '';
    hits.slice(0, 5).forEach((item) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.innerHTML = `<span>${item.title}</span><small>${item.meta}</small>`;
      btn.addEventListener('click', () => {
        closeDrawer();
        const el = document.querySelector(item.target);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      li.appendChild(btn);
      suggestionsEl.appendChild(li);
    });
    suggestionsEl.hidden = false;
  }

  if (searchInput && searchClear) {
    searchInput.addEventListener('input', () => {
      searchClear.hidden = searchInput.value.length === 0;
      renderSuggestions(searchInput.value);
    });

    searchClear.addEventListener('click', () => {
      searchInput.value = '';
      searchClear.hidden = true;
      renderSuggestions('');
      searchInput.focus();
    });
  }

  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const firstHit = suggestionsEl && suggestionsEl.querySelector('button:not([disabled])');
      if (firstHit) {
        firstHit.click();
      } else {
        showSystemMessage('Повнотекстовий пошук по всьому сайту працює на офіційному сервері банку. Використовуйте підказки для переходу по розділах цієї сторінки.');
        closeDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Форма входу (#login-form-123), тоглер пароля та Passkey
     ------------------------------------------------------------------------ */
  const loginForm = document.getElementById('login-form-123');
  const usernameInput = document.getElementById('modlgn-username-123');
  const passwordInput = document.getElementById('modlgn-passwd-123');
  const passwordToggle = document.getElementById('password-toggle');
  const passkeyBtn = document.getElementById('btn-passkey-login');
  const loginFeedback = document.getElementById('login-feedback');
  const systemMsgBox = document.getElementById('system-message-container');

  function showLoginFeedback(text) {
    if (!loginFeedback) return;
    loginFeedback.textContent = text;
    loginFeedback.hidden = false;
  }

  function showSystemMessage(text) {
    if (!systemMsgBox) return;
    systemMsgBox.innerHTML = '';
    const toast = document.createElement('div');
    toast.className = 'sys-toast';
    const span = document.createElement('span');
    span.textContent = text;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sys-toast__close';
    btn.setAttribute('aria-label', 'Закрити повідомлення');
    btn.textContent = '×';
    btn.addEventListener('click', () => {
      systemMsgBox.innerHTML = '';
    });
    toast.appendChild(span);
    toast.appendChild(btn);
    systemMsgBox.appendChild(toast);
  }

  if (passwordToggle && passwordInput) {
    const eyeOpen = passwordToggle.querySelector('.eye-open');
    const eyeClosed = passwordToggle.querySelector('.eye-closed');

    passwordToggle.addEventListener('click', () => {
      const isPw = passwordInput.type === 'password';
      passwordInput.type = isPw ? 'text' : 'password';
      passwordToggle.setAttribute('aria-pressed', String(isPw));
      passwordToggle.setAttribute('aria-label', isPw ? 'Приховати пароль' : 'Показати пароль');
      if (eyeOpen) eyeOpen.hidden = isPw;
      if (eyeClosed) eyeClosed.hidden = !isPw;
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const loginVal = usernameInput ? usernameInput.value.trim() : '';
      const passVal = passwordInput ? passwordInput.value.trim() : '';

      if (!loginVal || !passVal) {
        showLoginFeedback('Будь ласка, введіть логін та пароль для входу в клієнтський кабінет.');
        if (!loginVal && usernameInput) usernameInput.focus();
        else if (passwordInput) passwordInput.focus();
        return;
      }

      const msg = 'Демонстраційний макет платформи CAPIbank: авторизація виконується на захищеному сервері АТ «БАНК «УКРАЇНСЬКИЙ КАПІТАЛ».';
      showLoginFeedback(msg);
      showSystemMessage(msg);
    });
  }

  if (passkeyBtn) {
    passkeyBtn.addEventListener('click', () => {
      const msg = 'Вхід за допомогою Passkey (WebAuthn) активується на офіційному домені банку.';
      showLoginFeedback(msg);
      showSystemMessage(msg);
    });
  }

  /* ------------------------------------------------------------------------
     9. Нижній History Smart Dock + Круговий прогрес та Scroll-to-Top
     ------------------------------------------------------------------------ */
  const smartDock = document.getElementById('smart-dock');
  const scrollTopBtn = document.getElementById('scroll-top-btn');
  const ringFill = document.getElementById('scroll-ring-fill');
  const dockLinks = Array.from(document.querySelectorAll('.dock-link[data-dock]'));
  const DOCK_CIRCUMFERENCE = 2 * Math.PI * 15;

  function updateDockAndRing() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    if (smartDock) {
      smartDock.hidden = scrollTop < 260;
    }
    if (ringFill) {
      ringFill.style.strokeDashoffset = String(DOCK_CIRCUMFERENCE * (1 - progress));
    }
  }

  window.addEventListener('scroll', updateDockAndRing, { passive: true });
  updateDockAndRing();

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Підсвічування поточної секції у нижньому Smart Dock
  const observedSections = dockLinks
    .map((link) => document.getElementById(link.dataset.dock))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.id;
          dockLinks.forEach((link) => {
            link.classList.toggle('is-active', link.dataset.dock === activeId);
          });
        });
      },
      { rootMargin: '-28% 0px -55% 0px', threshold: 0.05 }
    );

    observedSections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     10. Модальне вікно для всіх переходів на інші сторінки (крім якірного скролу)
     ------------------------------------------------------------------------ */
  const versionModal = document.getElementById('page-version-modal');
  const versionModalClose = document.getElementById('version-modal-close');
  const versionModalOk = document.getElementById('version-modal-ok');
  const versionModalTarget = document.getElementById('version-modal-target');
  let modalReturnFocus = null;

  function openVersionModal(labelText = '') {
    if (!versionModal) return;
    closeAllMenus();
    if (drawer && drawer.classList.contains('is-open')) {
      closeDrawer();
    }
    modalReturnFocus = document.activeElement;
    const cleanLabel = labelText.replace(/\s+/g, ' ').trim();
    if (versionModalTarget) {
      if (cleanLabel) {
        versionModalTarget.textContent = `Розділ: ${cleanLabel}`;
        versionModalTarget.hidden = false;
      } else {
        versionModalTarget.textContent = '';
        versionModalTarget.hidden = true;
      }
    }
    versionModal.hidden = false;
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      versionModal.classList.add('is-open');
      if (versionModalOk) versionModalOk.focus();
    });
  }

  function closeVersionModal() {
    if (!versionModal || versionModal.hidden) return;
    versionModal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    window.setTimeout(() => {
      if (!versionModal.classList.contains('is-open')) {
        versionModal.hidden = true;
      }
    }, 180);
    if (modalReturnFocus && typeof modalReturnFocus.focus === 'function') {
      modalReturnFocus.focus();
    }
  }

  // Перехоплюємо кліки по всіх посиланнях, які ведуть на інші сторінки (не #скрол і не tel:/mailto:)
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;
    const href = (link.getAttribute('href') || '').trim();
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('tel:') ||
      href.startsWith('mailto:') ||
      href.startsWith('javascript:')
    ) {
      return;
    }
    event.preventDefault();
    const label =
      link.textContent.trim() ||
      link.getAttribute('aria-label') ||
      link.getAttribute('title') ||
      '';
    openVersionModal(label);
  });

  if (versionModalClose) versionModalClose.addEventListener('click', closeVersionModal);
  if (versionModalOk) versionModalOk.addEventListener('click', closeVersionModal);
  if (versionModal) {
    versionModal.addEventListener('click', (event) => {
      if (event.target === versionModal) closeVersionModal();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && versionModal && !versionModal.hidden) {
      closeVersionModal();
    }
  });
})();
