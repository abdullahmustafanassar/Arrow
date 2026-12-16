'use strict';

for (const gallery of document.querySelectorAll('[data-phone-gallery]')) {
  const track = gallery.querySelector('.phone-track');
  const slides = Array.from(track.children);
  const controls = gallery.querySelector('.phone-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const output = controls.querySelector('output');
  const rtl = document.documentElement.dir === 'rtl';
  const edge = rtl ? 'right' : 'left';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width:640px)');
  const arabic = document.documentElement.lang === 'ar';
  let active = 0;
  let frame = 0;

  function update() {
    frame = 0;
    if (!narrow.matches) return;
    const origin = track.getBoundingClientRect()[edge];
    let distance = Infinity;
    slides.forEach((slide, i) => {
      const offset = Math.abs(slide.getBoundingClientRect()[edge] - origin);
      if (offset < distance) {
        distance = offset;
        active = i;
      }
    });
    previous.setAttribute('aria-disabled', String(active === 0));
    next.setAttribute('aria-disabled', String(active === slides.length - 1));
    const count = (active + 1) + ' / ' + slides.length;
    if (output.value !== count) output.value = count;
    const label = arabic ? 'الشاشة ' + (active + 1) + ' من ' + slides.length : 'Screen ' + (active + 1) + ' of ' + slides.length;
    output.setAttribute('aria-label', label);
  }

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function go(index) {
    if (!narrow.matches || index === active || !slides[index]) return;
    const offset = slides[index].getBoundingClientRect()[edge] - track.getBoundingClientRect()[edge];
    track.scrollBy({left: offset, behavior: reducedMotion.matches ? 'instant' : 'smooth'});
  }

  previous.addEventListener('click', () => go(active - 1));
  next.addEventListener('click', () => go(active + 1));
  track.addEventListener('scroll', queueUpdate, {passive:true});
  window.addEventListener('resize', queueUpdate, {passive:true});
  track.addEventListener('keydown', event => {
    if (event.target !== track || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const indices = {ArrowLeft:active + (rtl ? 1 : -1), ArrowRight:active + (rtl ? -1 : 1), Home:0, End:slides.length - 1};
    if (!Object.hasOwn(indices, event.key)) return;
    event.preventDefault();
    go(indices[event.key]);
  });

  controls.hidden = false;
  update();
}
