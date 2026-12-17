'use strict';

for (const gallery of document.querySelectorAll('[data-phone-gallery], [data-screen-gallery], [data-feature-gallery]')) {
  const track = gallery.querySelector('.phone-track');
  const slides = Array.from(track.children);
  const controls = gallery.querySelector('.phone-controls');
  const [previous, next] = controls.querySelectorAll('button');
  const output = controls.querySelector('output');
  const rtl = document.documentElement.dir === 'rtl';
  const edge = rtl ? 'right' : 'left';
  const arabic = document.documentElement.lang === 'ar';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let active = 0;
  let last = 0;
  let frame = 0;

  function update() {
    frame = 0;
    const columns = Math.min(slides.length, Number(getComputedStyle(track).getPropertyValue('--gallery-columns')) || 1);
    last = slides.length - columns;
    controls.hidden = last < 1;
    if (controls.hidden) return;
    const origin = track.getBoundingClientRect()[edge];
    let distance = Infinity;
    for (let i = 0; i <= last; i++) {
      const offset = Math.abs(slides[i].getBoundingClientRect()[edge] - origin);
      if (offset < distance) {
        distance = offset;
        active = i;
      }
    }
    previous.setAttribute('aria-disabled', String(active === 0));
    next.setAttribute('aria-disabled', String(active === last));
    const first = active + 1;
    const end = active + columns;
    const range = first === end ? String(first) : first + '–' + end;
    const count = range + ' / ' + slides.length;
    if (output.value !== count) output.value = count;
    const label = arabic ? 'الشاشات ' + range + ' من ' + slides.length : 'Screens ' + range + ' of ' + slides.length;
    output.setAttribute('aria-label', label);
  }

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }

  function go(index) {
    if (index < 0 || index > last || index === active) return;
    const offset = slides[index].getBoundingClientRect()[edge] - track.getBoundingClientRect()[edge];
    track.scrollBy({left: offset, behavior: reducedMotion.matches ? 'auto' : 'smooth'});
  }

  previous.addEventListener('click', () => go(active - 1));
  next.addEventListener('click', () => go(active + 1));
  track.addEventListener('scroll', queueUpdate, {passive:true});
  new ResizeObserver(queueUpdate).observe(track);
  track.addEventListener('keydown', event => {
    if (event.target !== track || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey || last < 1) return;
    const indices = {ArrowLeft:active + (rtl ? 1 : -1), ArrowRight:active + (rtl ? -1 : 1), Home:0, End:last};
    if (!Object.hasOwn(indices, event.key)) return;
    event.preventDefault();
    go(indices[event.key]);
  });
  update();
}
