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

// One decorative galaxy per page, event-driven: no animation frames while idle.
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
  const canMove = () => !motion.matches && fine.matches;
  let width = 0, height = 0, frame = 0, mouse = null, dots = [], color;
  const random = n => {
    const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const repaint = () => { if (!frame) frame = requestAnimationFrame(draw); };
  function draw() {
    frame = 0;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = color;
    let settling = false;
    for (const p of dots) {
      let dx = 0, dy = 0, glow = 0;
      if (mouse && canMove()) {
        const x = p.x - mouse.x, y = p.y - mouse.y;
        const distance = Math.hypot(x, y);
        glow = Math.max(0, 1 - distance / 155);
        if (distance > .1 && glow > 0) {
          const force = 42 * glow * glow;
          dx = x / distance * force;
          dy = y / distance * force;
        }
      }
      const blend = motion.matches ? 1 : .21;
      p.dx += (dx - p.dx) * blend;
      p.dy += (dy - p.dy) * blend;
      p.glow += (glow - p.glow) * blend;
      if (Math.abs(dx - p.dx) <= .08) p.dx = dx;
      if (Math.abs(dy - p.dy) <= .08) p.dy = dy;
      if (Math.abs(glow - p.glow) <= .006) p.glow = glow;
      settling ||= p.dx !== dx || p.dy !== dy || p.glow !== glow;
      ctx.globalAlpha = p.alpha + p.glow * .52;
      ctx.beginPath();
      ctx.arc(p.x + p.dx, p.y + p.dy, p.r + p.glow * .85, 0, Math.PI * 2);
      ctx.fill();
    }
    if (settling && !motion.matches) repaint();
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
        x: x + random(n * 3) * gap * .76,
        y: y + random(n * 5) * gap * .76,
        r: .85 + random(n * 11) * .75,
        alpha: .21 + random(n * 13) * .23,
        dx:0, dy:0, glow:0,
      });
    }
    repaint();
  }
  const palette = () => {
    color = getComputedStyle(host).getPropertyValue('--circuit-beam').trim() || '#beaaFF';
    repaint();
  };
  const reset = () => { mouse = null; repaint(); };
  window.addEventListener('pointermove', event => {
    if (!canMove() || event.pointerType !== 'mouse') return;
    const rect = host.getBoundingClientRect();
    mouse = {x:event.clientX - rect.left, y:event.clientY - rect.top};
    repaint();
  }, {passive:true});
  root.addEventListener('pointerleave', reset, {passive:true});
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', () => { if (document.hidden) reset(); });
  motion.addEventListener('change', reset);
  fine.addEventListener('change', reset);
  new MutationObserver(palette).observe(root, {attributes:true, attributeFilter:['data-theme']});
  new ResizeObserver(resize).observe(host);
  palette();
  resize();
})();
