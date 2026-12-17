// Native horizontal scrolling handles touch gestures without intercepting vertical page scroll.
(() => {
  if (!window.ResizeObserver || !CSS.supports('scroll-snap-type', 'x mandatory') ||
      !CSS.supports('container-type', 'inline-size')) return;
  for (const host of document.querySelectorAll('[data-project-carousel]')) {
    const track = host.querySelector('[data-project-track]');
    const controls = host.querySelector('[data-project-controls]');
    const buttons = [...controls.querySelectorAll('button')];
    const pageText = controls.querySelector('[data-project-page]');
    const cards = [...track.querySelectorAll('.work-card')];
    const spacers = Array.from({length:2}, () => {
      const placeholder = document.createElement('div');
      placeholder.className = 'project-carousel-spacer';
      placeholder.setAttribute('aria-hidden','true');
      track.append(placeholder);
      return placeholder;
    });
    const rtl = getComputedStyle(track).direction === 'rtl';
    const locale = document.documentElement.lang === 'ar' ? 'ar' : 'en';
    const number = new Intl.NumberFormat(locale, {numberingSystem:locale === 'ar' ? 'arab' : 'latn'});
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let matching = [], pages = [], columns = 1, active = 0, destination = null, timer, width = 0;
    const edge = box => rtl ? box.right : box.left;
    const delta = card => edge(card.getBoundingClientRect()) - edge(track.getBoundingClientRect());
    const display = position => {
      const end = Math.max(0,pages.length - 1);
      active = Math.min(end, Math.max(0, position));
      controls.hidden = end === 0;
      buttons.forEach((b,i) => b.setAttribute('aria-disabled',String(i === 0 ? active === 0 : active === end)));
      const label = locale === 'ar' ? `صفحة ${number.format(active+1)} من ${number.format(end+1)}` :
        `Page ${number.format(active+1)} of ${number.format(end+1)}`;
      if (pageText.textContent !== label) pageText.textContent = label;
    };
    const go = (page, behavior) => {
      const target = Math.max(0,Math.min(pages.length - 1,page));
      if (!pages[target]) return;
      clearTimeout(timer);
      destination = target;
      display(target);
      const left = delta(pages[target]);
      if (Math.abs(left) < 1) { destination = null; return; }
      track.scrollTo({left: track.scrollLeft + left, behavior});
      timer = setTimeout(settled, 600);
    };
    function settled() {
      clearTimeout(timer);
      destination = null;
      if (!pages.length || !track.clientWidth) return;
      const offsets = pages.map(page => Math.abs(delta(page)));
      display(offsets.indexOf(Math.min(...offsets)));
    }
    const layout = preserve => {
      const leading = preserve ? pages[active] : null;
      matching = cards.filter(card => !card.hidden);
      columns = Number(getComputedStyle(track).getPropertyValue('--project-columns')) || 1;
      cards.forEach(card => card.removeAttribute('data-project-snap'));
      pages = matching.filter((card,i) => i % columns === 0);
      pages.forEach(card => card.setAttribute('data-project-snap',''));
      spacers.forEach((spacer,i) => {
        spacer.hidden = i >= (columns - matching.length % columns) % columns || pages.length < 2;
      });
      const oldIndex = matching.indexOf(leading);
      if (!pages.length) {
        clearTimeout(timer);
        destination = null;
        display(0);
      }
      else go(Math.max(0, Math.floor(oldIndex / columns)), 'instant');
    };
    buttons.forEach(button => button.addEventListener('click',() => {
      if (button.getAttribute('aria-disabled') !== 'true') {
        go(active + Number(button.dataset.projectStep), motion.matches ? 'instant' : 'smooth');
      }
    }));
    host.addEventListener('keydown',event => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
          !['ArrowLeft','ArrowRight','Home','End'].includes(event.key) || pages.length < 2) return;
      const step = (event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1);
      const target = event.key === 'Home' ? 0 : event.key === 'End' ? pages.length - 1 : active + step;
      event.preventDefault();
      if (track.contains(event.target)) {
        const next = pages[Math.min(pages.length - 1,Math.max(0,target))];
        next.focus({preventScroll:true});
        go(target, 'instant');
      } else go(target, motion.matches ? 'instant' : 'smooth');
    });
    track.addEventListener('focusin',event => {
      const index = matching.indexOf(event.target.closest('.work-card'));
      if (index >= 0 && Math.floor(index / columns) !== active) go(Math.floor(index / columns),'instant');
    });
    track.addEventListener('scroll',() => {
      clearTimeout(timer);
      if (destination != null && (!pages[destination] || Math.abs(delta(pages[destination])) < 1)) destination = null;
      timer = setTimeout(settled, 130);
    },{passive:true});
    host.setAttribute('data-project-active','');
    layout(false);
    new ResizeObserver(() => {
      if (width !== track.clientWidth) { width = track.clientWidth; layout(true); }
    }).observe(track);
    const watch = new MutationObserver(() => layout(false));
    cards.forEach(card => watch.observe(card,{attributeFilter:['hidden']}));
  }
})();
