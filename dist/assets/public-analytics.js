(() => {
  'use strict';
  const id = 'G-Y5G6MC1ZS7';
  const origin = 'https://arrowsolutions-eg.com';
  const preference = 'arrow-public-analytics-v1';
  const cookiePrefix = 'arrow_public';
  const controls = document.querySelector('[data-arrow-analytics]');
  if (!controls || location.origin !== origin) return;

  const targetPath = controls.dataset.analyticsPath;
  const page = Boolean(targetPath) && location.href === origin + targetPath && targetPath.startsWith('/');
  const state = controls.querySelector('[data-analytics-status]');
  const on = controls.querySelector('[data-analytics-enable]');
  const off = controls.querySelector('[data-analytics-disable]');
  const details = controls.querySelector('details');
  let loaded = false;
  let choice;

  try { choice = localStorage.getItem(preference); } catch { /* Optional. */ }
  const show = (value) => {
    state.textContent = state.dataset[value === 'yes' ? 'enabled' : (value === 'no' ? 'disabled' : 'unset')];
    on.setAttribute('aria-pressed', String(value === 'yes'));
    off.setAttribute('aria-pressed', String(value === 'no'));
  };
  const track = () => {
    if (loaded || !page || choice !== 'yes' || location.href !== origin + targetPath) return;
    loaded = true;
    window['ga-disable-' + id] = false;
    const queue = window.dataLayer = window.dataLayer || [];
    function gtag() { queue.push(arguments); }
    const context = {page_location: origin + targetPath, page_referrer: '', page_title: 'Arrow Solutions'};
    gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    gtag('js', new Date());
    gtag('config', id, {...context, send_page_view: false, allow_google_signals: false,
      allow_ad_personalization_signals: false, cookie_domain: 'none', cookie_prefix: cookiePrefix, cookie_flags: 'SameSite=Lax;Secure'});
    gtag('event', 'page_view', {...context, send_to: id});

    const tag = document.createElement('script');
    tag.async = true;
    tag.referrerPolicy = 'no-referrer';
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  };
  const stop = () => {
    window['ga-disable-' + id] = true;
    if (loaded && Array.isArray(window.dataLayer)) {
      (function () { window.dataLayer.push(arguments); })('consent', 'update', {analytics_storage: 'denied'});
    }
    for (const cookie of document.cookie.split(';')) {
      const key = cookie.split('=', 1)[0].trim();
      if (key === cookiePrefix + '_ga' || key.startsWith(cookiePrefix + '_ga_')) {
        document.cookie = key + '=; Max-Age=0; Path=/; Secure; SameSite=Lax';
      }
    }
  };
  const choose = (value) => {
    choice = value;
    try { localStorage.setItem(preference, value); } catch { /* This view only. */ }
    show(value);
    if (value === 'yes') {
      // A tag disabled earlier in this document is never resumed in place.
      if (!loaded) track();
    } else stop();
  };
  on.addEventListener('click', () => choose('yes'));
  off.addEventListener('click', () => choose('no'));
  addEventListener('storage', (e) => {
    if (e.key !== preference && e.key !== null) return;
    choice = e.newValue;
    show(choice);
    if (choice !== 'yes') stop();
  });
  controls.hidden = false;
  if (!choice && page) details.open = true;
  show(choice);
  track();
})();
