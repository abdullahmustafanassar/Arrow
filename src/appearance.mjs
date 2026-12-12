// The brand mark and field are SVG so the art looks sharp without a video download.
const apex='M5 54 27 9h12l22 45H46L33 26 19 54Z';
const slash='M26 43 38 38l5 11-21 5Z';
export const symbol='<svg viewBox="0 0 64 64" aria-hidden="true"><path class="apex-main" d="'+apex+'"/><path class="apex-accent" d="'+slash+'"/></svg>';

export const heroEmblem='<div class="apex-hero-art" aria-hidden="true"><svg viewBox="0 0 520 420" fill="none"><defs><linearGradient id="apex-orbit-gradient" x1="80" y1="60" x2="438" y2="374" gradientUnits="userSpaceOnUse"><stop stop-color="var(--art-line)" stop-opacity=".2"/><stop offset=".54" stop-color="var(--art-line)" stop-opacity=".82"/><stop offset="1" stop-color="var(--art-line)" stop-opacity=".16"/></linearGradient></defs><g stroke="url(#apex-orbit-gradient)"><rect x="109" y="58" width="302" height="302" rx="42" transform="rotate(-10 260 209)"/><rect x="110" y="59" width="300" height="300" rx="42" transform="rotate(10 260 209)" stroke-dasharray="2 7"/><rect x="117" y="67" width="286" height="286" rx="40"/><path d="M46 210h63m302 0h63M260 18v40m0 302v40"/></g><path class="apex-art-signal" d="m410 73 10-10 10 10-10 10zM81 329l5-5 5 5-5 5z"/><path class="apex-art-cross" d="M75 99h24M87 87v24m333 211h23m-11-12v24"/><g class="apex-art-icon" transform="translate(156 101) scale(3.2)"><path class="apex-main" d="'+apex+'"/><path class="apex-accent" d="'+slash+'"/></g></svg></div>';

const sun='<svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.45 1.45m11.3 11.3 1.45 1.45m0-14.2-1.45 1.45M6.35 17.65 4.9 19.1"/></svg>';
const moon='<svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 14.05A9 9 0 0 1 9.94 3.19 9 9 0 1 0 20.8 14.05Z"/></svg>';
export function themeSwitch(ar=false) {
  const light=ar?'التبديل إلى المظهر الفاتح':'Switch to light theme';
  const dark=ar?'التبديل إلى المظهر الداكن':'Switch to dark theme';
  return '<button class="theme-switch" type="button" hidden data-light-label="'+light+'" data-dark-label="'+dark+'" aria-label="'+light+'" title="'+light+'">'+sun+moon+'</button>';
}

const arrow='<path d="M5 17 12 6l7 11m-9-2.5 5-1.4"/>';
const point='<path d="M6 17 17 6m-7 0h7v7"/>';
const diamond='<path d="m12 5 7 7-7 7-7-7z"/>';
const brackets='<path d="M9 5H5v4m10-4h4v4M5 15v4h4m6 0h4v-4"/>';
const shapes=[arrow,point,diamond,brackets];
const anchorX=[4,13,25,39,54,67,79,90,96,8,30,58,74,95];
const anchorY=[29,76,14,63,23,84,9,51,87,53,91,42,58,23];
function field(index,featured){
  const count=featured?14:12;
  return '<svg class="apex-field'+(featured?' apex-field-hero':'')+'" aria-hidden="true" focusable="false" width="100%" height="100%">'+Array.from({length:count},(_,i)=>{
    const x=Math.max(2,Math.min(98,anchorX[i]+(index===0?0:(index*(i%4+2))%9-4)));
    const y=index===0?anchorY[i]:6+(anchorY[i]+index*9)%88;
    const size=(featured?15:11)+(i*7+index)%15;
    const shape=shapes[(i+index)%shapes.length];
    return '<svg x="'+x+'%" y="'+y+'%" width="'+size+'" height="'+size+'" viewBox="0 0 24 24"><g class="apex-particle apex-particle-'+(i%4)+'">'+shape+'</g></svg>';
  }).join('')+'</svg>';
}

export function decorateBands(html) {
  let index=0;
  return html.replace(/<(?:section|div|footer) class="(?:hero|intro|block|closer|foot)(?=[ "])[^>]*>/g, band => band+field(index++,band==='<section class="hero">'));
}
