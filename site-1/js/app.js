/* ==========================================================================
   Нативна інтерактивність Шаблону 1 (Flagship Corporate Redesign 2027)
   Без jQuery та спадкових модулів Joomla
   ========================================================================== */

(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const scrollTopBtn = document.getElementById('scroll-top-btn');

  /* ------------------------------------------------------------------------
     1. Тінь шапки та видимість кнопки повернення вгору при прокрутці
     ------------------------------------------------------------------------ */
  const handleScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 16);
    if (scrollTopBtn) {
      scrollTopBtn.hidden = y < 320;
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  scrollTopBtn?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ------------------------------------------------------------------------
     2. Десктопні мега-панелі та дропдаун «Канали»
     ------------------------------------------------------------------------ */
  const dropdownTriggers = Array.from(
    document.querySelectorAll('.nav-trigger, #channels-trigger')
  );

  const closeAllDropdowns = (exceptTrigger = null) => {
    dropdownTriggers.forEach((btn) => {
      if (btn === exceptTrigger) return;
      const panelId = btn.getAttribute('aria-controls');
      const panel = panelId ? document.getElementById(panelId) : null;
      btn.setAttribute('aria-expanded', 'false');
      if (panel) panel.hidden = true;
    });
  };

  dropdownTriggers.forEach((btn) => {
    const panelId = btn.getAttribute('aria-controls');
    const panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      closeAllDropdowns(btn);
      btn.setAttribute('aria-expanded', String(!isOpen));
      panel.hidden = isOpen;
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.has-mega') && !e.target.closest('.channels-menu')) {
      closeAllDropdowns();
    }
  });

  /* ------------------------------------------------------------------------
     3. Вкладені акордеони підменю (Платіжні картки, Інформаційна безпека тощо)
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.sub-accordion__trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const expanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!expanded));
    });
  });

  /* ------------------------------------------------------------------------
     4. Виїзна клієнтська панель (Drawer)
     ------------------------------------------------------------------------ */
  const drawer = document.getElementById('client-drawer');
  const backdrop = document.getElementById('drawer-backdrop');
  const openBtn = document.getElementById('drawer-open');
  const openSearchBtn = document.getElementById('drawer-open-search');
  const closeBtn = document.getElementById('drawer-close');
  const searchInput = document.getElementById('mod-finder-searchword-canvas');

  const openDrawer = (focusSearch = false) => {
    if (!drawer || !backdrop) return;
    closeAllDropdowns();
    backdrop.hidden = false;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    openBtn?.setAttribute('aria-expanded', 'true');
    document.body.classList.add('drawer-open');
    if (focusSearch && searchInput) {
      setTimeout(() => searchInput.focus(), 120);
    } else {
      closeBtn?.focus();
    }
  };

  const closeDrawer = () => {
    if (!drawer || !backdrop) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    backdrop.hidden = true;
    openBtn?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('drawer-open');
  };

  openBtn?.addEventListener('click', () => openDrawer(false));
  openSearchBtn?.addEventListener('click', () => openDrawer(true));
  closeBtn?.addEventListener('click', closeDrawer);
  backdrop?.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllDropdowns();
      if (drawer?.classList.contains('is-open')) {
        closeDrawer();
      }
    }
  });

  /* ------------------------------------------------------------------------
     5. Живий пошук по розділах сторінки та послугах банку
     ------------------------------------------------------------------------ */
  const searchClear = document.getElementById('search-clear');
  const suggestionsEl = document.getElementById('search-suggestions');

  const searchIndex = [
    { label: 'ІСТОРІЯ БАНКУ — Місія та ліцензія № 26', href: '#mission-license' },
    { label: 'Хронологія розвитку 1994–2020', href: '#milestones' },
    { label: 'Платіжні системи: Visa, ПРОСТІР, СЕП НБУ', href: '#payment-systems' },
    { label: 'Регламент та умови платіжних операцій (ЗУ № 1591-IX)', href: '#payment-regulation' },
    { label: 'Членство: SWIFT, ФГВФО, АУБ, АУФТ, ПВБКІ, ПАРД', href: '#membership' },
    { label: 'Мобільний додаток «CAPIbank»', href: '/uk/mobilnyi-dodatok-capibank.html' },
    { label: 'Платіжні картки (Приватні, Зарплатні, Для вкладників)', href: '/uk/platizhni-kartky/pryvatni-kartky.html' },
    { label: 'Система «КЛІЄНТ-БАНК» для бізнесу', href: '/uk/systema-kliyent-bank.html' },
    { label: 'Реквізити та контакти банку (ЄДРПОУ 22868414, SWIFT UKCAUAUK)', href: '#site-footer' },
  ];

  const renderSuggestions = (query) => {
    if (!suggestionsEl) return;
    const trimmed = query.trim().toLowerCase();
    if (searchClear) searchClear.hidden = trimmed.length === 0;

    if (!trimmed) {
      suggestionsEl.hidden = true;
      suggestionsEl.innerHTML = '';
      return;
    }

    const matches = searchIndex
      .filter((item) => item.label.toLowerCase().includes(trimmed))
      .slice(0, 6);

    if (matches.length === 0) {
      suggestionsEl.hidden = true;
      suggestionsEl.innerHTML = '';
      return;
    }

    suggestionsEl.innerHTML = matches
      .map((m) => `<li><a href="${m.href}">${m.label}</a></li>`)
      .join('');
    suggestionsEl.hidden = false;

    suggestionsEl.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', () => closeDrawer());
    });
  };

  searchInput?.addEventListener('input', (e) => renderSuggestions(e.target.value));
  searchClear?.addEventListener('click', () => {
    if (!searchInput) return;
    searchInput.value = '';
    renderSuggestions('');
    searchInput.focus();
  });

  /* ------------------------------------------------------------------------
     6. Клієнтська форма входу (#login-form-123): перемикач пароля та Passkey
     ------------------------------------------------------------------------ */
  const passwordInput = document.getElementById('modlgn-passwd-123');
  const passwordToggle = document.getElementById('password-toggle');
  const loginForm = document.getElementById('login-form-123');
  const passkeyBtn = document.getElementById('btn-passkey-login');
  const loginFeedback = document.getElementById('login-feedback');
  const sysMsgContainer = document.getElementById('system-message-container');

  passwordToggle?.addEventListener('click', () => {
    if (!passwordInput) return;
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    passwordToggle.setAttribute('aria-pressed', String(isPassword));
    passwordToggle.setAttribute('aria-label', isPassword ? 'Приховати пароль' : 'Показати пароль');
    const openEye = passwordToggle.querySelector('.icon-eye-open');
    const closedEye = passwordToggle.querySelector('.icon-eye-closed');
    if (openEye) openEye.hidden = isPassword;
    if (closedEye) closedEye.hidden = !isPassword;
  });

  const showLoginMessage = (text) => {
    if (loginFeedback) {
      loginFeedback.textContent = text;
      loginFeedback.hidden = false;
    }
    if (sysMsgContainer) {
      sysMsgContainer.innerHTML = `<div class="system-alert"><span>${text}</span></div>`;
    }
  };

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const userVal = document.getElementById('modlgn-username-123')?.value.trim();
    if (!userVal) {
      showLoginMessage('Будь ласка, введіть логін для входу.');
      return;
    }
    showLoginMessage('Демо-режим візуальної варіації: авторизація працює на бойовому сервері банку.');
  });

  passkeyBtn?.addEventListener('click', () => {
    showLoginMessage('Автентифікація за Passkey (WebAuthn) доступна на основному домені банку.');
  });

  /* ------------------------------------------------------------------------
     7. Підсвічування активного розділу у внутрішній навігації при прокрутці
     ------------------------------------------------------------------------ */
  const anchorLinks = Array.from(document.querySelectorAll('.page-anchors .anchor-pill'));
  const observedSections = anchorLinks
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = `#${entry.target.id}`;
          anchorLinks.forEach((l) => {
            l.classList.toggle('is-active', l.getAttribute('href') === id);
          });
        });
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0.01 }
    );

    observedSections.forEach((sec) => observer.observe(sec));
  }

  /* ------------------------------------------------------------------------
     8. Модальне вікно для всіх переходів на інші сторінки (крім якірного скролу)
     ------------------------------------------------------------------------ */
  const versionModal = document.getElementById('page-version-modal');
  const versionModalClose = document.getElementById('version-modal-close');
  const versionModalOk = document.getElementById('version-modal-ok');
  const versionModalTarget = document.getElementById('version-modal-target');
  const searchFormEl = document.querySelector('.mod-finder');
  let modalReturnFocus = null;

  const openVersionModal = (labelText = '') => {
    if (!versionModal) return;
    closeAllDropdowns();
    if (drawer?.classList.contains('is-open')) {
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
      versionModalOk?.focus();
    });
  };

  const closeVersionModal = () => {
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
  };

  // Перехоплюємо кліки по всіх посиланнях, які ведуть на інші сторінки (не #скрол і не tel:/mailto:)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href]');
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
    e.preventDefault();
    const label =
      link.textContent.trim() ||
      link.getAttribute('aria-label') ||
      link.getAttribute('title') ||
      '';
    openVersionModal(label);
  });

  // Перехоплюємо сабміт форми пошуку, якщо вона намагається перейти на сторінку пошуку
  searchFormEl?.addEventListener('submit', (e) => {
    e.preventDefault();
    const firstHash = suggestionsEl?.querySelector('a[href^="#"]');
    if (firstHash) {
      firstHash.click();
    } else {
      openVersionModal('Пошук по сайту');
    }
  });

  versionModalClose?.addEventListener('click', closeVersionModal);
  versionModalOk?.addEventListener('click', closeVersionModal);
  versionModal?.addEventListener('click', (e) => {
    if (e.target === versionModal) closeVersionModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && versionModal && !versionModal.hidden) {
      closeVersionModal();
    }
  });
})();
