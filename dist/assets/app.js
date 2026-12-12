// This only suppresses the pointer context menu; public assets are still public.
document.addEventListener('contextmenu', event => {
  if (event.button !== 2) return;
  if (event.target?.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
  event.preventDefault();
});

const menu=document.querySelector('#nav-toggle'), nav=document.querySelector('#primary-nav');
if(menu&&nav){
  menu.addEventListener('click',()=>{const on=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(on));nav.classList.toggle('open',on);});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){menu.click();menu.focus();}});
}
const filters=[...document.querySelectorAll('[data-filter]')];
if(filters.length){
 const cards=[...document.querySelectorAll('[data-sector]')], status=document.querySelector('#filter-status');
 for(const b of filters)b.addEventListener('click',()=>{
   filters.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   let n=0; for(const c of cards){c.hidden=b.dataset.filter!=='all'&&c.dataset.sector!==b.dataset.filter;if(!c.hidden)n++;}
   status.textContent=document.documentElement.lang==='ar'?'المشاريع المعروضة: '+n:n+' '+(n===1?'project':'projects')+' shown';
 });
}
const form=document.querySelector('#brief-form');
if(form){
  const status=document.querySelector('#brief-status');
  const compose=()=>{const d=new FormData(form), s=k=>String(d.get(k)||'').trim();
    return ['ARROW SOLUTIONS | PROJECT BRIEF','','Name: '+s('name'),'Company: '+s('company'),'Email: '+s('email'),'Service: '+s('service'),'Timeline: '+(s('timeline')||'Not specified'),'','Project details:',s('details')].join('\n');};
  form.addEventListener('submit',e=>{e.preventDefault(); const blob=new Blob([compose()],{type:'text/plain;charset=utf-8'}), url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='Arrow-Solutions-Project-Brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Brief downloaded. Nothing was sent.';});
  document.querySelector('#copy-brief').addEventListener('click',async()=>{if(!form.reportValidity())return;try{await navigator.clipboard.writeText(compose());status.textContent='Brief copied. Nothing was sent.';}catch{status.textContent='Clipboard is unavailable. You can download your brief instead.';}});
}


// One decorative galaxy per page. The pointer affects position only.
(() => {
  const host = document.querySelector('.apex-canvas');
  if (!host || typeof window.ResizeObserver !== 'function') return;
  const canvas = document.createElement('canvas');
  canvas.className = 'galaxy-particle-field';
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  host.prepend(canvas);
  host.classList.add('has-particle-field');

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fine = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const root = document.documentElement;
  const motionKey = 'arrow-background-motion';
  let preferredPause = false;
  try { preferredPause = localStorage.getItem(motionKey) === 'paused'; } catch {}
  const canMove = () => !motion.matches && !preferredPause;
  const button = document.createElement('button');
  button.className = 'motion-switch';
  button.type = 'button';
  const ar = root.lang === 'ar';
  const pauseLabel = ar ? 'إيقاف حركة الخلفية' : 'Pause background motion';
  const playLabel = ar ? 'تشغيل حركة الخلفية' : 'Resume background motion';
  const pauseMark = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M9 5v14m6-14v14"/></svg>';
  const playMark = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 11 7-11 7z"/></svg>';
  document.querySelector('.header-tools')?.append(button);

  let width = 0, height = 0, frame = 0, mouse = null, dots = [], color, last = 0, age = 0, panX = 0, panY = 0;
  const random = n => {
    const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const wrap = (p, max) => ((p + 14) % (max + 28) + max + 28) % (max + 28) - 14;
  const repaint = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(draw); };
  function draw(time) {
    frame = 0;
    const moving = canMove();
    const elapsed = last ? (time - last) / 1000 : 0;
    if (moving && last && elapsed < .030) { repaint(); return; }
    if (moving) age += Math.min(elapsed, .060);
    last = moving ? time : 0;
    const goalX = moving && mouse ? (mouse.x / Math.max(1,width) * 2 - 1) * 27 : 0;
    const goalY = moving && mouse ? (mouse.y / Math.max(1,height) * 2 - 1) * 19 : 0;
    panX += (goalX - panX) * (moving ? .13 : 1);
    panY += (goalY - panY) * (moving ? .13 : 1);
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = color;
    for (const p of dots) {
      // Different travel speeds suggest depth without ever changing the dot radius.
      const px = wrap(p.x + p.vx * age + Math.sin(age * .31 + p.phase) * 4 - Math.sin(p.phase) * 4 + panX * p.depth, width);
      const py = wrap(p.y + p.vy * age + panY * p.depth, height);
      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(px, py, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (moving) repaint();
  }
  function resize() {
    const bounds = host.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 1.75);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    let i = 0;
    dots = [];
    const gap = Math.max(34, Math.sqrt(width * height / 450));
    for (let y = 11; y < height; y += gap) for (let x = 10; x < width; x += gap) {
      const n = ++i;
      if (random(n * 7) > .57) continue;
      dots.push({
        x:x + random(n * 3) * gap * .76,
        y:y + random(n * 5) * gap * .76,
        r:.85 + random(n * 11) * .75,
        alpha:.21 + random(n * 13) * .23,
        vx:(random(n * 19) - .5) * 12,
        vy:(random(n * 23) - .44) * 11 - 2,
        phase:random(n * 17) * Math.PI * 2,
        depth:.43 + random(n * 29) * .57,
      });
    }
    last = 0;
    repaint();
  }
  const palette = () => {
    color = getComputedStyle(host).getPropertyValue('--circuit-beam').trim() || '#beaaFF';
    repaint();
  };
  const clearPointer = () => { mouse = null; };
  const syncMotion = () => {
    clearPointer();
    last = 0;
    root.dataset.motion = canMove() ? 'playing' : 'paused';
    button.hidden = motion.matches;
    const label = canMove() ? pauseLabel : playLabel;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.innerHTML = canMove() ? pauseMark : playMark;
    repaint();
  };
  window.addEventListener('pointermove', event => {
    if (!canMove() || !fine.matches || event.pointerType !== 'mouse') return;
    const rect = host.getBoundingClientRect();
    mouse = {x:event.clientX - rect.left, y:event.clientY - rect.top};
  }, {passive:true});
  root.addEventListener('pointerleave', clearPointer, {passive:true});
  window.addEventListener('blur', clearPointer);
  document.addEventListener('visibilitychange', () => {
    clearPointer();
    last = 0;
    if (document.hidden && frame) { cancelAnimationFrame(frame); frame = 0; }
    else repaint();
  });
  motion.addEventListener('change', syncMotion);
  fine.addEventListener('change', clearPointer);
  button.addEventListener('click', () => {
    preferredPause = !preferredPause;
    try { localStorage.setItem(motionKey,preferredPause ? 'paused':'playing'); } catch {}
    syncMotion();
  });
  new MutationObserver(palette).observe(root, {attributes:true,attributeFilter:['data-theme']});
  new ResizeObserver(resize).observe(host);
  palette();
  resize();
  syncMotion();
})();
