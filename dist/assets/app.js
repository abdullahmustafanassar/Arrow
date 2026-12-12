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

// Each band moves once as it enters view, then remains still.
if (typeof IntersectionObserver === 'function') {
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(({ target }) => {
      target.classList.add('apex-in-view');
      observer.unobserve(target);
    });
  }, {rootMargin:'0px 0px -8% 0px'});
  document.querySelectorAll('.apex-field').forEach(field => observer.observe(field));
}
