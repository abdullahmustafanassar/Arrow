(() => {
  const card = document.querySelector('[data-arrow-map]');
  if (!card) return;
  const panel = card.querySelector('#heliopolis-map');
  const status = card.querySelector('.map-vector-status');
  const lib = 'https://cdn.jsdelivr.net/npm/maplibre-gl@5.9.0/dist/maplibre-gl';
  let map;
  let state = 'pending';

  const fallback = () => {
    if (state !== 'pending') return;
    state = 'fallback';
    map?.remove();
    panel.hidden = true;
    status.hidden = true;
    const basic = document.createElement('iframe');
    basic.src = card.dataset.fallbackSrc;
    basic.title = 'Map of the Heliopolis area in Cairo, Egypt';
    basic.referrerPolicy = 'no-referrer';
    card.append(basic);
    card.dataset.mapMode = 'fallback';
  };

  const include = (node, integrity) => new Promise((resolve, reject) => {
    node.crossOrigin = 'anonymous';
    node.integrity = 'sha384-' + integrity;
    node.referrerPolicy = 'no-referrer';
    node.addEventListener('load', resolve, {once:true});
    node.addEventListener('error', reject, {once:true});
    document.head.append(node);
  });

  const start = async () => {
    const timeout = setTimeout(fallback, 38000);
    try {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = lib + '.css';
      const js = document.createElement('script');
      js.src = lib + '.js';
      await Promise.all([
        include(css, 'gNYNsUmuZqDYiT3gbirWTV5K7rt71RoveS/yXAaU09d4ZUmeDVTD3XoqB6uJAIFR'),
        include(js, '81ppUWZZO+pveTPk4qU9cZuScEFULHfuOMHVJHFZ7xVBlWQTG1zsPrVIMGAl1WMb')
      ]);
      if (state !== 'pending') return;
      const api = window.maplibregl;
      if (!api) throw new Error('Map library unavailable');
      // MapLibre 5.9 needs the RTL worker to shape connected Arabic glyphs
      // and order text before vector-tile labels are laid out.
      await api.setRTLTextPlugin('/assets/mapbox-gl-rtl-text-0.3.0.js', false);
      if (state !== 'pending') return;
      map = new api.Map({
        container:panel,
        style:'/assets/contact-map-style.json',
        center:[31.3272, 30.0901],
        zoom:12.85,
        minZoom:9,
        attributionControl:{customAttribution:'<a href="/assets/contact-map-style-license.txt">Positron style (adapted)</a>'},
        maxZoom:18,
        cooperativeGestures:true,
        dragRotate:false,
        pitchWithRotate:false,
        touchPitch:false
      });
      map.touchZoomRotate.disableRotation();
      map.addControl(new api.NavigationControl({showCompass:false}), 'top-right');
      map.once('load', () => {
        if (state !== 'pending') return;
        if (!map.getCanvas() || !map.getSource('openmaptiles')) return;
        state = 'vector';
        clearTimeout(timeout);
        status.hidden = true;
        card.dataset.mapMode = 'vector';
      });
    } catch {
      clearTimeout(timeout);
      fallback();
    }
  };
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        observer.disconnect();
        start();
      }
    }, {rootMargin:'240px'});
    observer.observe(card);
  } else start();
})();
