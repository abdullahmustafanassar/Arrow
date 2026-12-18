import fs from 'node:fs';
import path from 'node:path';
import {analyticsControl, analyticsPrivacy} from './src/public-analytics.mjs';
import {workflowKinds} from './src/gallery-workflows.mjs';
import {news, newsRows, newsById, dateLabel} from './src/tech-news.mjs';
import {alternateLinks, arabicPage, arabicPath, languageSwitch} from './src/localize.mjs';
import {circuitField, heroEmblem, symbol, themeSwitch} from './src/appearance.mjs';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const {services,posts}=read('src/content.json'), projects=read('src/cases.json');
const mobileScreens=read('src/mobile-screens.json');
const screenshotThemes=read('src/screenshot-themes.json');
const workflowScreens=read('src/gallery-workflows.json');
const renderTime='December 2026';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const publicOrigin='https://arrowsolutions-eg.com';
const publicLaunch=process.env.ARROW_PUBLIC_LAUNCH==='1' && process.env.VERCEL_ENV==='production';
const fallbackOrigin='https://arrow-solutions.vercel.app';
const publicRoutes=new Set();
const contactEmail='info@arrowsolutions-eg.com';
const contactPhone='+201111188021';
const contactPhoneText='01111188021';
const mapSrc='https://www.openstreetmap.org/export/embed.html?bbox=31.2962%2C30.0743%2C31.3581%2C30.1059&layer=mapnik';

const brandLink=(where)=>'<a class="logo '+where+'-logo" href="/" aria-label="Arrow Solutions home">'+symbol.replace('0 0 64 64','4 8 58 47')+'</a>';
const navs=[['/','Home'],['/about/','About Us'],['/work/','Portfolio'],['/services/','Services'],['/blog/','Blog'],['/contact/','Contact Us']];
const route=p=>p==='/'?'dist/index.html':'dist'+p+'index.html';
const write=(p,t)=>{const f=route(p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,t)};
const btn=(p,t,c='ink')=>'<a class="btn btn-'+c+'" href="'+esc(p)+'">'+esc(t)+'</a>';
const footerLinks=items=>'<ul>'+items.map(([url,name])=>'<li><a href="'+esc(url)+'">'+esc(name)+'</a></li>').join('')+'</ul>';
const socialIcons=[
 ['Facebook','https://www.facebook.com/arrowbsolutions/','<path fill="currentColor" d="M14 21v-8h2.7l.4-3H14V8.2c0-.85.25-1.45 1.5-1.45H17V4.06A20 20 0 0 0 14.7 4C12.3 4 11 5.5 11 8v2H8.5v3H11v8Z"/>'],
 ['Instagram','https://www.instagram.com/arrowbsolutions/','<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17.4" cy="6.7" r="1" fill="currentColor"/>'],
 ['LinkedIn','https://www.linkedin.com/company/arrowbsolutions/','<path fill="currentColor" d="M4 9h3v11H4zm1.5-5A1.8 1.8 0 1 1 5.5 7.6a1.8 1.8 0 0 1 0-3.6zM10 9h2.9v1.5h.1a3.3 3.3 0 0 1 2.9-1.7c3.2 0 4 1.8 4 4.5V20h-3v-6c0-1.4-.4-2.4-1.8-2.4-1.5 0-2.1 1-2.1 2.4v6h-3z"/>'],
 ['TikTok','https://www.tiktok.com/@arrowbsolutions','<path fill="currentColor" d="M14 3h3c.3 2.6 1.8 4.2 4 4.7v3.1a9 9 0 0 1-4-1.5v6.2a5.8 5.8 0 1 1-6.8-5.7v3.1a2.8 2.8 0 1 0 3.8 2.6V3Z"/>'],
 ['X','https://x.com/arrowbsolutions','<path fill="currentColor" d="M17.5 3h3L14 10.4 21.6 21h-6l-4.7-6.5L5.2 21H2.1l7.3-8.4L2 3h6.1l4.2 5.9L17.5 3Zm-1 16h1.7L7 4.8H5.2L16.5 19Z"/>']
];
const companySchema=JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:'Arrow Solutions',url:publicOrigin+'/',logo:publicOrigin+'/assets/icon-180.png',slogan:'Together we can',sameAs:socialIcons.map(([,url])=>url),telephone:contactPhone,email:contactEmail,address:{'@type':'PostalAddress',addressLocality:'Heliopolis',addressRegion:'Cairo',addressCountry:'EG'}});
const footer='<footer class="foot"><div class="wrap"><div class="footgrid"><div class="foot-about">'+brandLink('footer')+'<p>Arrow Solutions brings creativity and technology together. Our team draws on experience in digital media, finance, e-commerce and business strategy to deliver advertising, media production, web development and business software.</p></div><nav class="foot-links" aria-label="Quick links"><h2>Quick links</h2>'+footerLinks([['/','Home'],['/work/','Portfolio'],['/about/','About us'],['/blog/','Ideas & articles'],['/contact/','Contact us'],['/privacy/','Privacy notice']])+'</nav><nav class="foot-links" aria-label="Services links"><h2>Services</h2>'+footerLinks(services.map(([id,name])=>['/services/#'+id,name]))+'</nav><div class="foot-social"><h2>Social media</h2><ul class="foot-social-icons" aria-label="Social profiles">'+socialIcons.map(([name,url,mark])=>'<li><a class="foot-social-icon" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" title="'+esc(name)+'" aria-label="'+esc(name)+'"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'+mark+'</svg></a></li>').join('')+'</ul><address class="foot-contact" aria-labelledby="foot-contact-heading"><h3 id="foot-contact-heading">Contact information</h3><p>Heliopolis, Cairo, Egypt</p><p><a href="tel:'+contactPhone+'">'+contactPhoneText+'</a></p><p><a href="mailto:'+contactEmail+'">'+contactEmail+'</a></p></address></div></div><div class="legal">© 2026 Arrow Solutions. All rights reserved.</div></div></footer>';
// WhatsApp mark geometry via Simple Icons (CC0); the mark belongs to WhatsApp.
const whatsappLink=(arabic=false)=>{
 const label=arabic?'تواصل مع آرو سوليوشنز عبر واتساب':'Chat with Arrow Solutions on WhatsApp';
 const href='https://wa.me/'+contactPhone.slice(1);
 return '<a class="whatsapp-float" href="'+href+'" target="_blank" rel="noopener noreferrer" aria-label="'+esc(label)+'"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg></a>';
};
function page(p,title,description,main,shareCover,arabicMain=main,arabicShareCover=shareCover){
 const selected=p.split('/')[1];
 const indexable=publicLaunch&&p!=='/404/';
 if (indexable) { publicRoutes.add(p); publicRoutes.add(arabicPath(p)); }
 const shareOrigin=publicLaunch?publicOrigin:fallbackOrigin;
 const discovery=indexable?'<meta name="robots" content="index,follow"><link rel="canonical" href="'+publicOrigin+p+'">':'<meta name="robots" content="noindex,follow">';
 const coverUrl=shareOrigin+(shareCover?'/assets/'+shareCover:'/assets/arrow-social.png');
 const coverAlt=shareCover?title:'Arrow Solutions Apex logo and Together we can';
 const social=p==='/404/'?'':'<meta property="og:site_name" content="Arrow Solutions"><meta property="og:url" content="'+shareOrigin+p+'"><meta property="og:image" content="'+esc(coverUrl)+'"><meta property="og:image:type" content="'+(shareCover?'image/webp':'image/png')+'"><meta property="og:image:width" content="'+(shareCover?'1280':'1200')+'"><meta property="og:image:height" content="'+(shareCover?'768':'630')+'"><meta property="og:image:alt" content="'+esc(shareCover?coverAlt:coverAlt+' in soft lilac')+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(description)+'"><meta name="twitter:image" content="'+esc(coverUrl)+'"><meta name="twitter:image:alt" content="'+esc(coverAlt)+'">';
 const schema=indexable&&p==='/'?'<script type="application/ld+json">'+companySchema+'</script>':'';
 const base=content=>'<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'">'+discovery+(indexable?alternateLinks(publicOrigin,p):'')+social+schema+'<meta name="theme-color" content="#100c1b"><meta property="og:type" content="website"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/svg+xml" href="/assets/arrow.svg"><link rel="icon" type="image/png" sizes="48x48" href="/assets/icon-48.png"><link rel="apple-touch-icon" sizes="180x180" href="/assets/icon-180.png"><script src="/assets/theme-system.js"></script><link rel="stylesheet" href="/assets/site.css"><link rel="stylesheet" href="/assets/appearance.css"><script src="/assets/app.js" defer></script>'+((p==='/'||p==='/work/')?'<link rel="stylesheet" href="/assets/project-carousel.css"><script src="/assets/project-carousel.js" defer></script>':'')+'</head><body>'+circuitField+'<a class="skip" href="#content">Skip to content</a><header class="top"><div class="wrap">'+brandLink('header')+'<button id="nav-toggle" class="nav-toggle" type="button" aria-controls="primary-nav" aria-expanded="false">Menu</button><nav class="nav" id="primary-nav" aria-label="Primary">'+navs.map(([u,t])=>'<a href="'+u+'"'+(selected===u.split('/')[1]?' aria-current="page"':'')+'>'+t+'</a>').join('')+'</nav><div class="header-tools"><!--locale-switch--></div></div></header><main id="content">'+content+'</main>'+footer+'<!--whatsapp-link--></body></html>';
 const localizedMain=(content,lang)=>content.replace('<!--project-carousel-->',()=>projectCarousel(lang));
 const eligible=indexable&&(['/','/work/','/about/','/services/','/blog/'].includes(p)||p.startsWith('/work/')||p.startsWith('/blog/'));
 const withAnalytics=(html,lang)=>indexable&&(eligible||p==='/privacy/')?html
   .replace('<!--public-analytics-privacy-->',p==='/privacy/'?analyticsPrivacy(lang==='ar'):'')
   .replace('</head>','<link rel="stylesheet" href="/assets/public-analytics.css"></head>')
   .replace('</footer>',analyticsControl(lang==='ar'?arabicPath(p):p,lang==='ar',eligible)+'</footer>'):html;
 write(p,withAnalytics(base(localizedMain(main,'en')).replace('<!--locale-switch-->',languageSwitch(p)+themeSwitch()).replace('<!--whatsapp-link-->',whatsappLink()),'en'));
 const arabicHtml=base(localizedMain(arabicMain,'ar'));
 write(arabicPath(p),withAnalytics(arabicPage(arabicShareCover!==shareCover?arabicHtml.replaceAll(esc(coverUrl),esc(shareOrigin+'/assets/'+arabicShareCover)):arabicHtml,p,shareOrigin).replace('<!--locale-switch-->',languageSwitch(p,true)+themeSwitch(true)).replace('<!--whatsapp-link-->',whatsappLink(true)),'ar'));
}
const label=s=>'<p class="label">'+esc(s)+'</p>';
const intro=(ey,title,desc,opt={})=>'<section class="intro"><div class="wrap">'+(opt.back?'<a class="bread" href="'+opt.back[0]+'">'+esc(opt.back[1])+'</a><br>':'')+label(ey)+'<h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div></section>';
const standardCloser='Have a project in mind?';
const closer=(t=standardCloser)=>'<section class="closer'+(t===standardCloser?'':' closer-custom')+'"><div class="wrap"><div><h2>'+esc(t)+'</h2><p>Tell us what you’re building, who it serves and where you’re getting stuck.</p></div>'+btn('/contact/','Build your brief')+'</div></section>';
const groups=[...new Set(projects.map(p=>p.group))];
const projectPath=p=>'/work/'+p.slug+'/';
const pic=(p,size)=>'/assets/'+(p.captures?.[size]?.image || p.slug+'-'+size+'.webp');
const picExists=(p,size)=>fs.existsSync('dist'+pic(p,size));
const screenshotAttrs=image=>{
 const themes=screenshotThemes[image];
 if (!themes) return '';
 for (const mode of ['light','dark']) {
  if (!themes[mode] || !fs.existsSync('dist/assets/'+themes[mode])) throw new Error('Missing '+mode+' screenshot for '+image);
 }
 return ' data-screenshot-light="/assets/'+esc(themes.light)+'" data-screenshot-dark="/assets/'+esc(themes.dark)+'"';
};
const picTag=(p,size,opts='')=>'<img src="'+pic(p,size)+'" alt="'+esc(p.captures?.[size]?.alt||p[size+'Alt']||p.name+' site screenshot')+'" loading="lazy" decoding="async" '+opts+'>';
// The case and gallery phone mockups use one metric-based front frame.
const iphone18=(screen,extra='',tag='span')=>'<'+tag+' class="iphone18-pm'+(extra?' '+extra:'')+'" data-device="iphone-18-pro-max"><i class="iphone18-buttons" aria-hidden="true"></i><'+tag+' class="iphone18-display">'+screen+'</'+tag+'></'+tag+'>';
const coverTag=(p,eager=false,lang='en')=>'<img src="/assets/'+esc(lang==='ar'&&p.coverAr?p.coverAr:p.cover)+'" alt="" width="1280" height="768" loading="'+(eager?'eager':'lazy')+'" decoding="async">';
const projectCard=(p,lang)=>'<a class="work-card" href="'+projectPath(p)+'" data-sector="'+esc(p.group)+'"><div class="media work-cover" style="--tint:'+p.tint+'">'+coverTag(p,false,lang)+'</div><div class="info"><small>'+(p.planned?'<span>In development</span> · <span>'+esc(p.sector)+'</span>':esc(p.type)+' · '+esc(p.sector))+'</small><h3>'+esc(p.name)+'</h3><p class="detail">'+esc(p.summary)+'</p><span class="link-text">View project</span></div></a>';
const projectArrow='<svg aria-hidden="true" focusable="false" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m6 6-6-6 6-6"/></svg>';
function projectCarousel(lang) {
 return '<div class="project-carousel" data-project-carousel role="region" aria-label="Browse projects"><div class="grid-work featured-products" id="project-track" data-project-track>'+projects.map(p=>projectCard(p,lang)).join('')+'</div><div class="project-carousel-controls" data-project-controls hidden><button type="button" data-project-step="-1" aria-label="Previous projects" aria-controls="project-track">'+projectArrow+'</button><span data-project-page role="status" aria-atomic="true"></span><button type="button" data-project-step="1" aria-label="Next projects" aria-controls="project-track">'+projectArrow+'</button></div></div>';
}
const icons=[
 '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18m-12 4-2 2 2 2m6-4 2 2-2 2"/>',
 '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 '<path d="M4 13h4l9 4V5l-9 4H4zM8 13l2 6h3m6-9 2-2m-2 5 2 2"/>',
 '<circle cx="12" cy="7" r="3"/><path d="M6 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M4 7h2m12 0h2"/>',
 '<rect x="4" y="7" width="16" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-12 6h16m-8 0v2"/>',
 '<path d="M5 4h14v16H5zM9 8h6m-6 4h6m-6 4h4"/><path d="M2 8h3m-3 4h3m-3 4h3"/>'
];
const icon=n=>'<span class="svc-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[n]+'</svg></span>';
const servicesPreview='<div class="svc-list">'+services.map(([id,t,d],i)=>'<article class="svc">'+icon(i)+'<h3>'+esc(t)+'</h3><p>'+esc(d)+'</p><a class="jump" href="/services/#'+id+'" aria-label="Explore '+esc(t)+'">Explore service</a></article>').join('')+'</div>';
const photography={...read('src/photography.json'),...Object.fromEntries(news.map(n=>[n.id,{...n.photo,alt:n.en.imageAlt}]))};
const photo=(id,sizes,decorative=false,eager=false)=>{
 const asset=photography[id];
 const stem='/assets/editorial/'+esc(id);
 return '<img src="'+stem+'-1080.webp" srcset="'+stem+'-480.webp 480w, '+stem+'-1080.webp 1080w" sizes="'+sizes+'" width="1080" height="608" alt="'+esc(decorative?'':asset.alt)+'" loading="'+(eager?'eager':'lazy')+'" decoding="async">';
};
const legacyPhotoCredit=(id,context='Photo')=>'<figcaption>'+esc(context)+' · <a href="'+esc(photography[id].source)+'">'+esc(photography[id].author)+'</a> / Unsplash</figcaption>';
const photoCredit=id=>{
 const asset = photography[id];
 if(!newsById.has(id)) return legacyPhotoCredit(id);
 return '<figcaption>Illustrative photo · <a href="'+esc(asset.source)+'"><bdi>'+esc(asset.author)+'</bdi></a> · <a href="'+esc(asset.licenseUrl)+'"><span lang="en" data-keep-language>'+esc(asset.license)+'</span></a></figcaption>';
};
const sourceDate=(id,detail=false)=>{
 const n=newsById.get(id);
 return n?'<p class="journal-date">'+(detail?'<span>Source date</span> · ':'')+'<time datetime="'+esc(n.date)+'">'+esc(dateLabel(n.date))+'</time></p>':'';
};
const articleSources=id=>{
 const n=newsById.get(id);
 if(!n)return '';
 return '<section class="article-sources"><h2>Official sources</h2><ul>'+n.sources.map(({title,url})=>'<li><a href="'+esc(url)+'"><span lang="en" data-keep-language>'+esc(title)+'</span></a></li>').join('')+'</ul></section>';
};
const principles=[
 ['Vision','Make technology and creative expertise accessible to businesses that want to grow and work smarter.','<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>'],
 ['Mission','Strengthen brands’ digital presence with compelling visual content, dependable platforms and technology that helps them compete.','<path d="m7 17 10-10m-7 0h7v7M5 8V5h3m8 0h3v3m0 8v3h-3m-8 0H5v-3"/>'],
 ['Goal','Make it easier for clients to reach customers, simplify operations and measure what’s working.','<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'],
 ['Innovation','Our team of more than 30 brings different skills and perspectives together, from campaign ideas to new web and software solutions.','<path d="M9 18h6m-5 3h4m2-7a5 5 0 1 0-8 0l1 2h6l1-2ZM12 1v1M3 9H1m22 0h-2M4 3l2 2m14-2-2 2"/>']
];
const aboutBlock=(home=false)=>'<section class="block about-band" id="about-arrow" aria-labelledby="about-heading"><div class="wrap"><div class="about-split"><figure class="about-photo">'+photo('about-boardroom','(max-width: 1000px) 92vw, 720px')+'</figure><div class="about-copy">'+label('About us')+'<h2 id="about-heading">Creativity meets technology.</h2><p>Arrow Solutions was founded by industry veterans with experience in digital media, finance, e-commerce and business strategy. We bring those perspectives together in advertising, media production, web development and business technology.</p><p>From customer-facing campaigns to the tools teams use every day, we connect the creative work with the systems that make it useful.</p>'+(home?btn('/about/','More about Arrow','light'):'')+'</div></div><div class="principles" aria-label="What guides Arrow">'+principles.map(([name,copy,mark],i)=>'<article class="principle"><div class="principle-top"><span class="svc-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+mark+'</svg></span><span class="principle-number" aria-hidden="true">0'+(i+1)+'</span></div><h3>'+esc(name)+'</h3><p>'+esc(copy)+'</p></article>').join('')+'</div></div></section>';
const postCards=(rows,heading='h2')=>'<div class="journal-grid journal-with-photos">'+rows.map(([id,t,k,d])=>'<a class="journal-card journal-photo-card" href="/blog/'+id+'/"><div class="journal-picture">'+photo(id,'(max-width: 580px) 92vw, (max-width: 1080px) 44vw, 300px',true)+'</div><div class="journal-card-text"><span class="meta">'+esc(k)+'</span>'+sourceDate(id)+'<'+heading+'>'+esc(t)+'</'+heading+'><p>'+esc(d)+'</p><span class="jump">Read article <span aria-hidden="true">↗</span></span></div></a>').join('')+'</div>';
page('/','Arrow Solutions | Digital Products, Business Systems & Marketing','Arrow Solutions works across web applications, mobile apps, digital marketing, CRM, HR portals and project management systems. Explore our portfolio.',
 '<section class="hero"><div class="wrap hero-grid"><div class="hero-copy">'+label('Independent digital & business solutions')+'<h1>Arrow Solutions</h1><p class="hero-tagline">Together we can</p><div class="hero-actions">'+btn('/work/','Explore our work','accent')+btn('/services/','See what we do','ghost')+'</div></div>'+heroEmblem+'</div></section>'+
 aboutBlock(true)+
 '<section class="block"><div class="wrap"><div class="headrow"><div>'+label('Selected work')+'<h2>Our Projects</h2><p>Explore our own products, then see what we’ve built across commerce, hospitality, law and architecture.</p></div>'+btn('/work/','View all work','light')+'</div><!--project-carousel--></div></section>'+
 '<section class="block svc-band"><div class="wrap"><div class="headrow"><div>'+label('What we do')+'<h2>Built for real work.</h2><p>Start with a website, a mobile app or the workflow that’s taking your team the most time.</p></div>'+btn('/services/','Explore all services','light')+'</div>'+servicesPreview+'</div></section>'+
 '<section class="block"><div class="wrap"><div class="headrow"><div>'+label('Arrow Solutions journal')+'<h2>Useful ideas.</h2><p>Guides on building faster websites, choosing the right tools and improving the way your team works.</p></div>'+btn('/blog/','Read the blog','light')+'</div>'+postCards([...newsRows,...posts].slice(0,4),'h3')+'</div></section>'+closer());
page('/work/','Selected Work | Arrow Solutions','Explore product plans and case studies from Arrow Solutions.',
 intro('Portfolio','See the work.','Browse our products and project case studies across business software, healthcare, commerce, hospitality, law and architecture.')+
 '<section class="block"><div class="wrap"><div class="filters" aria-label="Filter projects"><button type="button" class="filter" data-filter="all" aria-pressed="true">All work</button>'+Array.from(new Set(groups)).map(x=>'<button type="button" class="filter" data-filter="'+x+'" aria-pressed="false">'+x+'</button>').join('')+'</div><p id="filter-status" class="filter-status" role="status">'+esc(projects.length)+' projects shown</p><!--project-carousel--></div></section>'+closer());
const galleryControls=(id,count,mobile=true,feature=false)=>{
 const previous=feature?'Previous feature screen':mobile?'Previous mobile screen':'Previous gallery screen';
 const next=feature?'Next feature screen':mobile?'Next mobile screen':'Next gallery screen';
 return '<div class="phone-controls" hidden><button type="button" data-step="-1" aria-controls="'+id+'" aria-label="'+previous+'"><span aria-hidden="true">‹</span></button><output aria-live="polite" aria-atomic="true" dir="ltr">1 / '+count+'</output><button type="button" data-step="1" aria-controls="'+id+'" aria-label="'+next+'"><span aria-hidden="true">›</span></button></div>';
};
const workflowScript='<script src="/assets/portfolio-phones.js" defer></script>';
const featureGallery=(project,lang='en')=>{
 const ar=lang==='ar';
 const rows=workflowScreens[project.slug];
 if(!Array.isArray(rows)||rows.length<2)throw new Error('Missing feature screens: '+project.slug);
 const text=ar
  ? {heading:project.planned?'شاشات الوحدات المخطط لها':'جولة في الوظائف الأساسية',badge:project.planned?'تصوّر مستقبلي':'رسم توضيحي',caption:project.planned?'تصاميم توضيحية لمسارات عمل جرى اختبارها ولوحدات مخطط لها، وليست لقطات من منتج متاح للاستخدام.':'توضح هذه التصاميم الوظائف الأساسية والسيناريوهات النموذجية، وليست لقطات فعلية أو إثباتًا لتوفر الوظائف.'}
  : {heading:project.planned?'Planned module screens':'Core feature walkthrough',badge:project.planned?'Planned concept':'Illustrated example',caption:project.planned?'Illustrations of tested pilot workflows and planned modules. These are not screenshots from an available product.':'Illustrations of the main features and example workflows, not live screenshots or proof of availability.'};
 const slides=rows.map(([kind,titleEn,titleAr,bodyEn,bodyAr,labelsEn,labelsAr,evidence],index)=>{
  if(!Object.hasOwn(workflowKinds,kind))throw new Error('Invalid feature kind: '+project.slug+'/'+kind);
  const title=ar?titleAr:titleEn, body=ar?bodyAr:bodyEn, labels=ar?labelsAr:labelsEn;
  if(evidence!==undefined&&(!project.planned||!['local','staging'].includes(evidence)))throw new Error('Invalid evidence level: '+project.slug+'/'+index);
  const badge=evidence==='local'?(ar?'اختبار محلي':'Local test'):evidence==='staging'?(ar?'اختبار تجريبي':'Staging test'):text.badge;
  if(!title||!body||!Array.isArray(labels)||labels.length!==3)throw new Error('Invalid feature screen: '+project.slug+'/'+index);
  const marker=index=>'<span class="feature-ui-marker" aria-hidden="true">'+String(index+1).padStart(2,'0')+'</span>';
  const content='<ul class="feature-ui-content">'+labels.map((item,j)=>'<li>'+marker(j)+'<span>'+esc(item)+'</span><i aria-hidden="true"></i></li>').join('')+'</ul>';
  const screen='<div class="feature-ui feature-ui-'+kind+'"><div class="feature-ui-bar"><span><i aria-hidden="true"></i><bdi>'+esc(project.name)+'</bdi></span><span class="feature-ui-badge">'+esc(badge)+'</span></div><div class="feature-ui-body"><p class="feature-ui-tab">'+esc(workflowKinds[kind][ar?1:0])+'</p><h3>'+esc(title)+'</h3>'+content+'</div></div>';
  return '<li class="feature-slide"><article class="feature-tile">'+iphone18(screen,'feature-device','div')+'<div class="feature-caption"><span aria-hidden="true">'+String(index+1).padStart(2,'0')+'</span><p>'+esc(body)+'</p></div></article></li>';
 }).join('');
 return '<section class="block feature-walkthrough" aria-labelledby="project-features"><div class="wrap" data-feature-gallery><h2 class="section-title" id="project-features">'+esc(text.heading)+'</h2><p class="subtitle">'+esc(text.caption)+'</p>'+galleryControls('project-feature-track',rows.length,false,true)+'<ol id="project-feature-track" class="phone-track" tabindex="0" aria-labelledby="project-features">'+slides+'</ol></div></section>';
};
for(const [i,p] of projects.entries()){
 const next=projects[(i+1)%projects.length];
 const nextSection='<section class="block"><div class="wrap headrow"><div>'+label('Next project')+'<h2>'+esc(next.name)+'</h2></div>'+btn(projectPath(next),'View project')+'</div></section>';
 const featureEnd=(lang,needsScript=false)=>featureGallery(p,lang)+nextSection+(needsScript?workflowScript:'');
 if(p.planned){
  if(!fs.existsSync('dist/assets/'+p.cover))throw new Error('Missing concept cover for '+p.slug);
  const conceptBase=intro('In development',p.name,p.summary,{back:['/work/','All work']})+
   '<div class="wrap project-cover">'+coverTag(p,true)+'</div>'+
   '<section class="block"><div class="wrap case-columns"><div><h2>Project facts</h2><ul class="factlist"><li><b>Sector</b><span>'+esc(p.sector)+'</span></li><li><b>Status</b><span>In development</span></li></ul></div><div><h2>Planned workflows</h2><p>'+esc(p.overview)+'</p><ul class="caps">'+p.features.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul><div class="box-note">These workflows are planned and are not yet available to customers.</div></div></div></section>';
  page(projectPath(p),p.name+' | Arrow Solutions Work',p.summary,conceptBase+featureEnd('en',true),p.cover,conceptBase+featureEnd('ar',true));
  continue;
 }

 if(p.platform==='android-ios'){
  const screens=mobileScreens[p.slug];
  const device=(frame,decorative=false,eager=false)=>{
   const file=frame.image;
   const tone=file.endsWith('-checkout.webp')?' checkout':file.endsWith('-transfer.webp')?' transfer':file.endsWith('-home.webp')?' home':'';
   return iphone18('<img src="/assets/'+esc(file)+'" alt="'+(decorative?'':esc(frame.title))+'" width="'+frame.width+'" height="'+frame.height+'" loading="'+(eager?'eager':'lazy')+'" decoding="async">','mw-device'+tone);
  };
  const appPage=(lang)=>{
   const frames=screens[lang];
   if(!frames || frames.length<2)throw new Error('Missing localized app screenshots: '+lang);
   const slides=frames.map((frame,index)=>{
    const {image,title,description}=frame;
    if(!fs.existsSync('dist/assets/'+image))throw new Error('Missing app screenshot '+image);
    const href='/assets/'+esc(image);
    return '<li class="phone-slide"><figure class="project-shot"><a class="phone-stage mw-stage" href="'+href+'" aria-label="Open full-size app screenshot">'+device(frame)+'</a><figcaption><h3>'+esc(title)+'</h3><p>'+esc(description)+'</p><div class="project-shot-meta"><span data-keep-language dir="ltr">'+(index+1)+' / '+frames.length+'</span></div></figcaption></figure></li>';
   }).join('');
   const panels=[
    ['01','Your wallet on the go','محفظتك أثناء التنقّل',frames[0]],
    ['02','Pay for your ride','ادفع أجرة رحلتك',frames.find(frame=>frame.image.endsWith('-pay.webp'))]
   ];
   const showcase='<div class="wrap project-cover mw-cover"><section class="mw-showcase" aria-label="'+(lang==='ar'?'لمحة عن تطبيق مواصلاتي':'Mwslaty app at a glance')+'">'+panels.map(([index,en,ar,frame])=>'<article class="mw-panel"><div class="mw-kicker"><bdi>Mwslaty</bdi><bdi>'+index+'</bdi></div><h2>'+esc(lang==='ar'?ar:en)+'</h2>'+device(frame,true,true)+'</article>').join('')+'</section></div>';
   return intro(p.type,p.name,p.summary,{back:['/work/','All work']})+showcase+
    '<section class="block"><div class="wrap case-columns"><div><h2>Project facts</h2><ul class="factlist"><li><b>Sector</b><span>'+esc(p.sector)+'</span></li><li><b>Format</b><span>'+esc(p.type)+'</span></li><li><b>Google Play listing</b><a class="linkline" href="'+esc(p.url)+'">View on Google Play</a></li></ul></div><div><h2>What the app does</h2><p>'+esc(p.overview)+'</p><ul class="caps">'+p.features.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul></div></div></section>'+
    '<section class="block svc-band" aria-labelledby="project-gallery"><div class="wrap mwslaty-gallery" data-phone-gallery>'+label('App screenshots')+
    '<h2 id="project-gallery" class="section-title">'+(lang==='ar'?'Arabic app screens':'English app screens')+'</h2><p class="subtitle">App screenshots shown in iPhone 18 Pro Max mockups. Open any screenshot to see the original image at full size.</p>'+
    galleryControls('project-phone-track',frames.length)+
    '<ul id="project-phone-track" class="phone-track" tabindex="0" aria-labelledby="project-gallery">'+slides+'</ul><p>Account details are masked in screenshots.</p></div></section><script src="/assets/portfolio-phones.js" defer></script>'+
    featureEnd(lang);
  };
  page(projectPath(p),p.name+' | Arrow Solutions Work',p.summary,appPage('en'),p.cover,appPage('ar'),p.coverAr);
  continue;
 }
 const publisherApp=p.platform==='android';
 const shot=size=>{
  const frame=p.captures[size];
  const title=frame.title || frame.alt;
  const sizeClass=size==='desktop'?' project-shot-lead':size==='mobile'?' project-shot-phone':'';
  const date=frame.captured==='2026-12-16'?'Captured 16 Dec 2026':'Captured '+renderTime;
  return '<figure class="project-shot'+sizeClass+'"><a class="project-shot-media" href="'+esc(pic(p,size))+'" aria-label="Open full-size screenshot"'+screenshotAttrs(frame.image)+'>'+(size==='mobile'?iphone18(picTag(p,size),'site-phone'):picTag(p,size))+'</a><figcaption><h3>'+esc(title)+'</h3><p>'+esc(frame.description || frame.alt)+'</p><div class="project-shot-meta"><span>'+esc(date)+'</span>'+(frame.source?'<a class="linkline" href="'+esc(frame.source)+'">Source page</a>':'')+'</div></figcaption></figure>';
 };
 const gallery=['desktop','workspace','detail','insurance','journal','mobile'].filter(size=>p.captures?.[size]&&picExists(p,size)).map(shot);
 const phoneFrames=mobileScreens[p.slug];
 if (!phoneFrames || phoneFrames.length<2) throw new Error('Missing mobile screens for '+p.slug);
 const appSource='Publisher preview from Google Play';
 const phoneSlides=phoneFrames.map(({image,title,description,source,width=440,height=956},index)=>{
  if (!fs.existsSync('dist/assets/'+image)) throw new Error('Missing mobile asset '+image);
  const href='/assets/'+esc(image);
  const imageTag='<img src="'+href+'" alt="'+esc(title)+'" width="'+width+'" height="'+height+'" loading="lazy" decoding="async">';
  return '<li class="phone-slide"><figure class="project-shot"><a class="phone-stage'+(publisherApp?' phone-stage-publisher':'')+'" href="'+href+'" aria-label="'+(publisherApp?'Open full-size app preview':'Open full-size mobile screenshot')+'"'+(publisherApp?'':screenshotAttrs(image))+'>'+(publisherApp?imageTag:iphone18(imageTag,'site-phone'))+'</a><figcaption><h3>'+esc(title)+'</h3><p>'+esc(description)+'</p><div class="project-shot-meta"><span data-keep-language dir="ltr">'+(index+1)+' / '+phoneFrames.length+'</span><a class="linkline" href="'+esc(source)+'">'+(publisherApp?appSource:'Source page')+'</a></div></figcaption></figure></li>';
 }).join('');
 const phoneGallery='<section class="phone-gallery" aria-labelledby="project-mobile-gallery" data-phone-gallery><h3 id="project-mobile-gallery">Mobile screens</h3><p class="subtitle">'+(publisherApp?'Swipe through previews published on Google Play.':'Swipe to explore how the site looks on a phone.')+'</p>'+galleryControls('project-phone-track',phoneFrames.length)+'<ul id="project-phone-track" class="phone-track" tabindex="0" aria-label="Mobile screens">'+phoneSlides+'</ul></section><script src="/assets/portfolio-phones.js" defer></script>';
 const publishedGallery=publisherApp?phoneFrames.map(({image,title,description,source,width,height})=>{
  const href='/assets/'+esc(image);
  return '<figure class="project-shot"><a class="project-shot-media" href="'+href+'" aria-label="Open full-size app preview"><img src="'+href+'" alt="'+esc(title)+'" width="'+width+'" height="'+height+'" loading="lazy" decoding="async"></a><figcaption><h3>'+esc(title)+'</h3><p>'+esc(description)+'</p><div class="project-shot-meta"><a class="linkline" href="'+esc(source)+'">'+appSource+'</a></div></figcaption></figure>';
 }):gallery;
 const screenCarousel='<div class="screen-carousel" data-screen-gallery>'+galleryControls('project-screen-track',publishedGallery.length,false)+'<ul id="project-screen-track" class="phone-track project-gallery'+(publisherApp?' project-app-previews':'')+'" tabindex="0" aria-labelledby="project-gallery">'+publishedGallery.map(screen=>'<li class="gallery-slide">'+screen+'</li>').join('')+'</ul></div>';
 const credit=p.slug==='unicare'?'This portfolio entry shows the public UniCare prototype and its sample workflows.':p.slug.startsWith('arrow-')?'Public product site and interface previews.':['toptrade','sarana-diamonds','evergreen','little-ocean','el-halaby-lawyers'].includes(p.slug)?'The live site credits Arrow Solutions.':'This case study describes the public site as supplied; delivery scope is not independently verified.';
 const detailBase=intro(p.type,p.name,p.summary,{back:['/work/','All work']})+
 '<div class="wrap project-cover">'+coverTag(p,true)+'</div>'+
 '<section class="block"><div class="wrap case-columns"><div><h2>Project facts</h2><ul class="factlist"><li><b>Sector</b><span>'+esc(p.sector)+'</span></li><li><b>'+(publisherApp?'Google Play listing':'Website')+'</b><a class="linkline" href="'+esc(p.url)+'">'+(publisherApp?'View on Google Play':esc(new URL(p.url).hostname))+'</a></li><li><b>Format</b><span>'+esc(p.type)+'</span></li></ul></div><div><h2>'+(publisherApp?'What the app does':'What the site does')+'</h2><p>'+esc(p.overview)+'</p><ul class="caps">'+p.features.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul><div class="box-note">'+(publisherApp?'Features are listed by the publisher. The images are publisher-provided Google Play previews.':esc(credit)+' Screenshots document the public interface, not back-office features or project results.')+'</div></div></div></section>'+
 '<section class="block svc-band" aria-labelledby="project-gallery"><div class="wrap">'+label('Project gallery')+'<h2 id="project-gallery" class="section-title">'+(publisherApp?'Android app screens':'See how each interface works.')+'</h2><p class="subtitle">'+(publisherApp?esc('Open a publisher preview at full size, or visit the app’s Google Play listing.'):'Open an image to view it at full size, or follow the source link to see the live page.')+'</p>'+screenCarousel+(publisherApp?'<script src="/assets/portfolio-phones.js" defer></script>':phoneGallery)+'</div></section>';
 page(projectPath(p),p.name+' | Arrow Solutions Work',p.summary,detailBase+featureEnd('en'),p.cover,detailBase+featureEnd('ar'));
}
page('/services/','Services | Arrow Solutions','Web and mobile development, digital marketing, CRM systems, HR portals and project management.',
 intro('Capabilities','What we do.','Six ways to improve the experience your customers see and the systems your teams rely on.')+
 '<section class="block"><div class="wrap detail-grid">'+services.map(([id,t,d,items],i)=>'<article class="service-detail" id="'+id+'">'+icon(i)+'<h2>'+esc(t)+'</h2><p>'+esc(d)+'</p><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></article>').join('')+'</div></section>'+closer());
page('/about/','About | Arrow Solutions','Meet Arrow Solutions, a business solutions studio connecting digital products, business systems and marketing.',
 intro('About Arrow Solutions','Software with direction.','Arrow Solutions brings product design, development and marketing together so the website, the workflows behind it and the people who use them can work better together.')+
 aboutBlock()+
 '<section class="block"><div class="wrap"><h2 class="section-title">How we work.</h2><p class="subtitle">We start from the results the business needs, then decide what technology can help get there.</p><div class="process"><div><h3>Discover</h3><p>Map the people, constraints, bottlenecks and actions that matter.</p></div><div><h3>Design &amp; build</h3><p>Prototype the key journey, agree what’s in scope, and build against it.</p></div><div><h3>Launch &amp; learn</h3><p>Test on real devices, hand over the system and use feedback to decide what comes next.</p></div></div></div></section>'+closer('Let’s find the right direction.'));
page('/blog/','Blog | Arrow Solutions','Practical tech news, product updates, and guides on digital products and business operations.',
 intro('The Arrow Solutions journal','Useful ideas.','Relevant releases, practical guides and useful ideas for teams building with technology.')+
 (newsRows.length?'<section class="block"><div class="wrap"><div class="headrow"><div><h2>Latest tech news</h2><p>Recent releases, platform changes and what they mean for your business.</p></div></div>'+postCards(newsRows,'h3')+'</div></section>':'')+
 '<section class="block svc-band"><div class="wrap"><div class="headrow"><div><h2>Practical guides</h2></div></div>'+postCards(posts,'h3')+'</div></section>'+closer());
for(const [id,t,k,d,sections] of [...newsRows,...posts]){
 page('/blog/'+id+'/',t+' | Arrow Solutions Journal',d,intro(k,t,d,{back:['/blog/','All articles']})+
 '<section class="block journal-article"><article class="wrap narrow">'+sourceDate(id,true)+'<figure class="journal-cover">'+photo(id,'(max-width: 760px) 92vw, 760px',false,true)+photoCredit(id)+'</figure>'+sections.map(([h,p])=>'<section><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p></section>').join('')+articleSources(id)+'</article></section>'+closer());
}
page('/contact/','Contact Us | Arrow Solutions','Contact Arrow Solutions in Heliopolis, Cairo, Egypt. Call, email, or send an enquiry about a website, app or business system.',
 intro('Contact us','Let’s talk about your project.','Tell us what you’re building and where you could use a hand.')+
 '<div class="block contact-content"><section class="wrap contact-location" aria-label="Contact details and map"><div class="whitebox contact-info"><h2>Contact details</h2><address><p><strong>Location</strong><br>Heliopolis, Cairo, Egypt</p><p><strong>Mobile</strong><br><a href="tel:'+contactPhone+'">'+contactPhoneText+'</a></p><p><strong>Email</strong><br><a href="mailto:'+contactEmail+'">'+contactEmail+'</a></p></address></div><div class="map-card map-vector" data-arrow-map data-fallback-src="'+esc(mapSrc)+'"><div class="map-vector-canvas" id="heliopolis-map" role="region" aria-label="Interactive map of the Heliopolis area in Cairo, Egypt"></div><p class="map-vector-status" role="status">Loading the Heliopolis map…</p><noscript><iframe src="'+esc(mapSrc)+'" title="Map of the Heliopolis area in Cairo, Egypt" loading="lazy" width="680" height="300" referrerpolicy="no-referrer"></iframe></noscript></div></section>'+
 '<section class="wrap enquiry-section" aria-labelledby="enquiry-heading"><div class="enquiry-heading">'+label('Project enquiries')+'<h2 id="enquiry-heading">Send an enquiry</h2><p>Share a few details about what you need. We’ll use your details to respond to your message.</p></div><div class="whitebox"><form id="enquiry-form"><div class="field-grid"><label>Your name<input name="name" autocomplete="name" required maxlength="100"></label><label>Your email<input name="email" type="email" autocomplete="email" required maxlength="180"></label></div><div class="field-grid"><label>Phone <span class="meta">Optional</span><input name="phone" type="tel" autocomplete="tel" maxlength="35"></label><label>Service <span class="meta">Optional</span><select name="service"><option value="">Choose a service</option>'+services.map(s=>'<option value="'+esc(s[1])+'">'+esc(s[1])+'</option>').join('')+'<option value="Not sure yet">Not sure yet</option></select></label></div><label>Your message<textarea name="message" required minlength="10" maxlength="4000" placeholder="What would you like to build?"></textarea></label><div hidden aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><div id="enquiry-challenge"></div><div class="actions"><button class="btn btn-ink" type="submit" disabled>Send enquiry</button></div><p id="enquiry-status" role="status" aria-live="polite">Checking form availability…</p><noscript>Please call or email us if JavaScript is disabled.</noscript></form></div><p class="meta">See how we handle enquiries in our <a href="/privacy/">privacy notice</a>.</p></section></div><script src="/assets/contact.js" defer></script><script src="/assets/contact-map.js" defer></script>');
page('/privacy/','Privacy | Arrow Solutions','How Arrow Solutions handles project briefs and links.',
 intro('Website information','Privacy.','How the Arrow Solutions website handles the information you enter and the links you follow.')+
 '<section class="block"><article class="wrap narrow"><section><h2>Enquiries</h2><p>When you submit the contact form, we send your name, email, optional phone number, service and message to the Arrow Solutions enquiry inbox through our email service. We use that information to respond. The form uses Cloudflare Turnstile to protect against automated submissions.</p></section><section><h2>Map</h2><p>The contact page uses OpenFreeMap with OpenStreetMap data. When the map comes into view, your browser connects to the map provider and to the service that delivers the map software. If the detailed map is unavailable, the page loads a basic OpenStreetMap embed instead.</p></section><section><h2>Portfolio links</h2><p>Project pages link to separate public sites. Those sites have their own privacy practices. The portfolio screenshots are hosted with this website and do not load a third-party frame.</p></section><!--public-analytics-privacy--><section><h2>Hosting</h2><p>The hosting platform may process requests as necessary to serve and protect the site. If you contact us directly, we use the information you share to respond to your enquiry.</p></section></article></section>');
page('/404/','Page not found | Arrow Solutions','This page could not be found.',intro('Arrow Solutions','Page not found.','Return home to explore our work and services.')+'<section class="block"><div class="wrap">'+btn('/','Back to homepage')+'</div></section>');
fs.copyFileSync('dist/404/index.html','dist/404.html');
if (publicLaunch) {
 const entries=Array.from(publicRoutes,p=>'  <url><loc>'+publicOrigin+esc(p)+'</loc></url>').join('\n');
 fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries+'\n</urlset>\n');
 fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+publicOrigin+'/sitemap.xml\n');
} else {
 fs.rmSync('dist/sitemap.xml',{force:true});
 fs.writeFileSync('dist/robots.txt',process.env.VERCEL_ENV==='production'?'User-agent: *\nAllow: /\nDisallow: /api/\n':'User-agent: *\nDisallow: /\n');
}
