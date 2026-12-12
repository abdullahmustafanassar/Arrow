// Apply the saved selection before stylesheet paint. Dark is Arrow's default.
(() => {
  const root = document.documentElement;
  const key = 'arrow-color-theme';
  const valid = value => value === 'light' || value === 'dark';
  try {
    const saved = localStorage.getItem(key);
    if (valid(saved)) root.dataset.theme = saved;
  } catch { /* The default still works when storage is unavailable. */ }

  function init() {
    const button = document.querySelector('.theme-switch');
    if (!button) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    function set(theme) {
      root.dataset.theme = theme;
      const label = theme === 'dark' ? button.dataset.lightLabel : button.dataset.darkLabel;
      button.setAttribute('aria-label', label);
      button.title = label;
      meta?.setAttribute('content', theme === 'light' ? '#faf8ff' : '#100c1b');
    }
    set(root.dataset.theme === 'light' ? 'light' : 'dark');
    button.addEventListener('click', () => {
      const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
      set(theme);
      try { localStorage.setItem(key, theme); } catch { /* In-page toggling still works. */ }
    });
    window.addEventListener('storage', event => {
      if (event.key === key) set(valid(event.newValue) ? event.newValue : 'dark');
    });
    button.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
