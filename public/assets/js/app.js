/* RiceFlow ERP Core Client Runtime — CSRF API, Modals, Profile Dropdown, Sidebar & Touch Safety */
window.RiceMill = (() => {
  const csrfMeta = document.querySelector('meta[name="csrf-token"]');
  const csrfToken = csrfMeta ? csrfMeta.getAttribute('content') : '';

  function showToast(msg, isError = false) {
    const box = document.getElementById('toast-container');
    if (!box) return;
    const t = document.createElement('div');
    t.className = 'toast' + (isError ? ' toast-error' : '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => t.remove(), 4000);
  }

  async function api(url, options = {}) {
    const method = (options.method || 'GET').toUpperCase();
    const isForm = options.body instanceof FormData;
    const headers = {
      Accept: 'application/json',
      'X-CSRF-Token': csrfToken,
      ...(options.headers || {}),
    };
    if (!isForm && method !== 'GET' && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }
    const res = await fetch(url, {
      method,
      headers,
      body: options.body && !isForm && typeof options.body !== 'string'
        ? JSON.stringify(options.body)
        : options.body,
    });
    const data = await res.json().catch(() => ({ success: false, message: 'Server returned invalid JSON.' }));
    if (!res.ok || !data.success) {
      throw new Error(data.message || `Request failed (${res.status})`);
    }
    return data;
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('open');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('open');
  }

  function toggleSidebar(force) {
    const sb = document.getElementById('erp-sidebar');
    const bd = document.getElementById('mobile-backdrop');
    if (!sb || !bd) return;
    const shouldOpen = typeof force === 'boolean' ? force : !sb.classList.contains('open');
    sb.classList.toggle('open', shouldOpen);
    bd.classList.toggle('open', shouldOpen);
  }

  function toggleProfileMenu(force) {
    const dd = document.getElementById('profile-menu-dropdown');
    const btn = document.getElementById('profile-menu-btn');
    if (!dd || !btn) return;
    const shouldOpen = typeof force === 'boolean' ? force : !dd.classList.contains('open');
    dd.classList.toggle('open', shouldOpen);
    btn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
  }

  function initTouchScrollGuard() {
    let startY = 0;
    let startX = 0;
    let scrolled = false;
    document.querySelectorAll('.module-tile').forEach((tile) => {
      tile.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          startY = e.touches[0].clientY;
          startX = e.touches[0].clientX;
          scrolled = false;
        }
      }, { passive: true });
      tile.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
          if (Math.abs(e.touches[0].clientY - startY) > 6 || Math.abs(e.touches[0].clientX - startX) > 6) {
            scrolled = true;
          }
        }
      }, { passive: true });
      tile.addEventListener('click', (e) => {
        if (scrolled) {
          e.preventDefault();
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTouchScrollGuard();
    const bd = document.getElementById('mobile-backdrop');
    if (bd) bd.addEventListener('click', () => toggleSidebar(false));

    document.addEventListener('click', (e) => {
      const wrap = document.getElementById('profile-menu-wrap');
      if (wrap && !wrap.contains(e.target)) {
        toggleProfileMenu(false);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        toggleProfileMenu(false);
      }
    });
  });

  return { api, showToast, openModal, closeModal, toggleSidebar, toggleProfileMenu };
})();
