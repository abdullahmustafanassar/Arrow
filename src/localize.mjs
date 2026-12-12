import fs from 'node:fs';
import {newsTranslations} from './tech-news.mjs';

const ar = {...newsTranslations,...JSON.parse(fs.readFileSync(new URL('./locale-ar.json',import.meta.url),'utf8'))};
const escape = s => s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const decode = s => s.replace(/&(amp|lt|gt|quot|#39);/g,(_,c)=>({'amp':'&','lt':'<','gt':'>','quot':'"','#39':"'"})[c]);
const rtlRoute = /^\/(?:$|(?:work|services|about|blog|contact|privacy|404)\/)/;
export const arabicPath = p => '/ar'+p;
const prefixLink = href => rtlRoute.test(href) ? arabicPath(href) : href;
const translate = raw => {
  const key=decode(raw.trim());
  return Object.hasOwn(ar,key) ? raw.replace(raw.trim(),()=>escape(ar[key])) : raw;
};

export function alternateLinks(origin,p) {
  if (p === '/404/') return '';
  return [['en',p],['ar',arabicPath(p)],['x-default',p]].map(([lang,href])=>
    '<link rel="alternate" hreflang="'+lang+'" href="'+origin+href+'">').join('');
}
export function languageSwitch(p,arabic=false) {
  const href=arabic?p:arabicPath(p);
  const lang=arabic?'en':'ar';
  return '<a class="language-switch" href="'+href+'" hreflang="'+lang+'" lang="'+lang+'" dir="'+(arabic?'ltr':'rtl')+'" aria-label="'+(arabic?'Switch to English':'التبديل إلى العربية')+'">'+(arabic?'<img src="/assets/flags/us.svg" alt="" width="28" height="21">':'<img src="/assets/flags/eg.svg" alt="" width="28" height="21">')+'</a>';
}

// The input is our own static renderer's HTML. Preserve structured data, script,
// SVG/brand assets, source links, stable ids and data attributes unchanged.
export function arabicPage(html,p,origin) {
  let opaque=null;
  return html.replace(/<!--[\s\S]*?-->|<(?:"[^"]*"|'[^']*'|[^'">])*?>|[^<]+/g,token=>{
    if (opaque) {
      if (token.toLowerCase()==='</'+opaque+'>') opaque=null;
      return token;
    }
    if (!token.startsWith('<')) return translate(token);
    const tag=token.match(/^<([a-z][\w:-]*)\b/i)?.[1]?.toLowerCase();
    if (!tag) return token;
    if (tag==='html') return '<html lang="ar" dir="rtl">';
    if (['script','svg','style'].includes(tag) || (tag==='span' && token.includes('data-keep-language'))) {opaque=tag;return token;}
    if (tag==='link' && token.includes('rel="alternate"')) return token;
    if ((tag==='link' && token.includes('rel="canonical"')) ||
        (tag==='meta' && token.includes('property="og:url"'))) {
      return token.replace(origin+p+'"',origin+arabicPath(p)+'"');
    }
    if (tag==='meta' && /(?:name="(?:description|twitter:title|twitter:description|twitter:image:alt)"|property="og:(?:title|description|image:alt)")/.test(token)) {
      return token.replace(/\bcontent="([^"]*)"/,(_,v)=>'content="'+translate(v)+'"');
    }
    return token.replace(/\b(alt|title|aria-label|placeholder|href)="([^"]*)"/g,(_,k,v)=>k+'="'+(k==='href'?prefixLink(v):translate(v))+'"');
  });
}
