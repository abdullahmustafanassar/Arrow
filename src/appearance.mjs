// The brand mark and field are SVG so the art looks sharp without a video download.
const apex='M5 54 27 9h12l22 45H46L33 26 19 54Z';
const slash='M26 43 38 38l5 11-21 5Z';
export const symbol='<svg viewBox="0 0 64 64" aria-hidden="true"><path class="apex-main" d="'+apex+'"/><path class="apex-accent" d="'+slash+'"/></svg>';

// Reconstruct the supplied square-on-point tile and its circuit drawing as vectors.
const diamondRadii=[128,194,272,339];
const traces=[
 ['M-15 129H247L286 168H975',807,168],
 ['M242 -23 374 109H975',489,109],
 ['M348 120H624L698 194H975',624,120],
 ['M675 -21 759 63H975',752,57],
 ['M-13 260H159L246 351H975',307,337],
 ['M150 276H631L681 326H975',242,276],
 ['M-12 390H153L207 337H793L816 360H976',307,337],
 ['M-20 521H295L396 420H975',774,420],
 ['M977 455H735L649 541H416',848,455],
 ['M-12 651H400L471 582H975',568,621],
 ['M180 621H665L701 585H975',568,621],
 ['M244 790 372 668H976',403,668],
 ['M363 756H706L745 717H975',469,756],
 ['M978 438H843L721 326H694',792,438]
];
const tracerPaths=traces.map(([d])=>'<path d="'+d+'"/>').join('');
const outline=(x,y,r)=>'M'+x+' '+(y-r)+' '+(x+r)+' '+y+' '+x+' '+(y+r)+' '+(x-r)+' '+y+'Z';
const tracerNodes=traces.filter((_,i)=>i!==6&&i!==9).map(([,x,y],i)=>'<g class="circuit-terminal" transform="translate('+x+' '+y+')"><path d="M-44 0H-8" stroke-dasharray="1 4" stroke-linecap="round"/><circle r="'+(i%3===1?6:5)+'"/><circle r="2.1"/></g>').join('');
const runners=(routes,delay=0)=>routes.map(([d],i)=>'<g class="circuit-motion"><path d="M-47 0H-6" stroke-dasharray="1 4" stroke-linecap="round"/><circle r="5.3"/><circle r="2.25"/><animateMotion path="'+d+'" dur="'+(10+i%4*3)+'s" begin="-'+(2+(i*3+delay)%10)+'s" rotate="auto" repeatCount="indefinite"/></g>').join('');
const diamondOutlines=diamondRadii.map(r=>'<path class="circuit-diamond" d="'+outline(483,409,r)+'"/>'+[[483,409-r],[483+r,409],[483,409+r],[483-r,409]].map(([x,y])=>'<circle class="circuit-via" cx="'+x+'" cy="'+y+'" r="3.5"/>').join('')).join('');
const heroRuns=[['M211 409 483 137 755 409'],['M755 409 483 681 211 409'],['M289 409 483 215 677 409'],['M483 537 355 409 483 281'],...traces.filter((_,i)=>[0,2,4,8,11].includes(i))];
export const heroEmblem='<div class="apex-hero-art" aria-hidden="true"><svg viewBox="112 45 742 704" fill="none" focusable="false"><g class="circuit-local-traces">'+tracerPaths+'</g><g class="circuit-frame">'+diamondOutlines+'</g><path class="circuit-brackets" d="M355 304h22v-23m211 0v23h23M355 514h22v23m211 0v-23h23"/>'+tracerNodes+runners(heroRuns)+'<g class="apex-lockup" transform="translate(483 409) scale(1.38) translate(-483 -409)"><path class="circuit-tile-halo" d="'+outline(483,409,87)+'"/><path class="circuit-tile" d="'+outline(483,409,79)+'"/><path class="circuit-tile-inset" d="'+outline(483,409,72)+'"/><g class="apex-art-icon" transform="translate(441.5 367.5) scale(1.28)"><path class="apex-main" d="'+apex+'"/><path class="apex-accent" d="'+slash+'"/></g></g></svg></div>';

// One viewport artwork behind page content, not a separate decoration per section.
export const circuitField='<div class="apex-canvas" aria-hidden="true"><svg class="apex-canvas-traces" viewBox="0 0 960 760" preserveAspectRatio="xMidYMid slice" fill="none" focusable="false"><g class="circuit-global-traces">'+tracerPaths+'</g><g class="circuit-global-frame">'+diamondOutlines+'</g>'+tracerNodes+runners(traces.filter((_,i)=>i%2===0),4)+'</svg></div>';

const sun='<svg class="theme-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.45 1.45m11.3 11.3 1.45 1.45m0-14.2-1.45 1.45M6.35 17.65 4.9 19.1"/></svg>';
const moon='<svg class="theme-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 14.05A9 9 0 0 1 9.94 3.19 9 9 0 1 0 20.8 14.05Z"/></svg>';
export function themeSwitch(ar=false) {
  const light=ar?'التبديل إلى المظهر الفاتح':'Switch to light theme';
  const dark=ar?'التبديل إلى المظهر الداكن':'Switch to dark theme';
  const system=ar?'استخدام مظهر الجهاز':'Use device theme';
  return '<button class="theme-switch" type="button" hidden data-light-label="'+light+'" data-dark-label="'+dark+'" data-system-label="'+system+'" aria-label="'+light+'" title="'+light+'">'+sun+moon+'</button>';
}
