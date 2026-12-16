/* Resolve the theme before the stylesheet paints; only explicit choices override the device. */
(() => {
  const root = document.documentElement;
  const system = matchMedia('(prefers-color-scheme: dark)');
  const key = 'arrow-theme-mode';
  const valid = value => value === 'light' || value === 'dark';
  let override;
  try {
    const saved = localStorage.getItem(key);
    if (valid(saved)) override = saved;
  } catch { /* Device theme works without storage. */ }

  function apply() {
    const theme = override || (system.matches ? 'dark' : 'light');
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#faf8ff' : '#100c1b');
    const button = document.querySelector('.theme-switch');
    if (button) {
      const label = override ? button.dataset.systemLabel : theme === 'dark' ? button.dataset.lightLabel : button.dataset.darkLabel;
      button.setAttribute('aria-label', label);
      button.title = label;
    }
    for (const link of document.querySelectorAll('[data-screenshot-light][data-screenshot-dark]')) {
      const url = theme === 'light' ? link.dataset.screenshotLight : link.dataset.screenshotDark;
      if (link.getAttribute('href') !== url) link.setAttribute('href', url);
      const image = link.querySelector('img');
      if (image && image.getAttribute('src') !== url) image.setAttribute('src', url);
    }
  }

  apply();
  system.addEventListener('change', apply);
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    override = valid(event.newValue) ? event.newValue : undefined;
    apply();
  });

  function init() {
    apply();
    const button = document.querySelector('.theme-switch');
    if (!button) return;
    button.addEventListener('click', () => {
      override = override ? undefined : root.dataset.theme === 'dark' ? 'light' : 'dark';
      try {
        if (override) localStorage.setItem(key, override);
        else localStorage.removeItem(key);
      } catch { /* In-page switching still works without storage. */ }
      apply();
    });
    button.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
