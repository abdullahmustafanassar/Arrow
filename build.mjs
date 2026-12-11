import fs from 'node:fs';
import path from 'node:path';
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const {services,posts}=read('src/content.json'), projects=read('src/cases.json');
const renderTime='December 2026';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const publicOrigin='https://arrowsolutions-eg.com';
const publicLaunch=process.env.ARROW_PUBLIC_LAUNCH==='1' && process.env.VERCEL_ENV==='production';
const contactEmail=(process.env.ARROW_CONTACT_EMAIL||'').trim();
const contactPhone=(process.env.ARROW_CONTACT_PHONE||'').trim();
if (contactEmail && !/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(contactEmail)) throw new Error('Invalid Arrow contact email');
if (contactPhone && !/^\+[1-9]\d{7,14}$/.test(contactPhone)) throw new Error('Arrow contact phone must be in international + format');
const publicRoutes=new Set();
const contactLinks=[contactEmail&&'<a href="mailto:'+esc(contactEmail)+'">'+esc(contactEmail)+'</a>',contactPhone&&'<a href="tel:'+esc(contactPhone)+'">'+esc(contactPhone)+'</a>'].filter(Boolean);
const contactNote=contactLinks.length?'<div class="box-note"><strong>Contact Arrow Solutions directly</strong><ul>'+contactLinks.map(a=>'<li>'+a+'</li>').join('')+'</ul><p>Download or copy your brief and include it when you contact us. This page does not send it for you.</p></div>':'<p class="box-note">You can download or copy your brief. Nothing is sent or saved to a server.</p>';

const symbol='<svg viewBox="0 0 64 64" aria-hidden="true"><path fill="#FFFFFF" d="M5 54 27 9h12l22 45H46L33 26 19 54Z"/><path fill="#BEAAFF" d="M26 43 38 38l5 11-21 5Z"/></svg>';
const logo='<a class="logo" href="/" aria-label="Arrow Solutions home">'+symbol+'<span>Arrow Solutions</span></a>';
const navs=[['/','Home'],['/work/','Work'],['/services/','Services'],['/about/','About'],['/blog/','Blog']];
const route=p=>p==='/'?'dist/index.html':'dist'+p+'index.html';
const write=(p,t)=>{const f=route(p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,t)};
const btn=(p,t,c='ink')=>'<a class="btn btn-'+c+'" href="'+esc(p)+'">'+esc(t)+'</a>';
const footer='<footer class="foot"><div class="wrap"><div class="footgrid"><div>'+logo+'<p>Together we can</p><p>Business software, digital products and marketing.</p></div><div><h2>Explore Arrow</h2><ul>'+navs.slice(1).map(([p,t])=>'<li><a href="'+p+'">'+t+'</a></li>').join('')+'</ul></div><div><h2>Start here</h2><ul><li><a href="/contact/">Build a project brief</a></li><li><a href="/privacy/">Privacy</a></li></ul></div></div><div class="legal">© 2026 Arrow Solutions. All rights reserved.</div></div></footer>';
function page(p,title,description,main){
 const selected=p.split('/')[1];
 const indexable=publicLaunch&&p!=='/404/';
 if (indexable) publicRoutes.add(p);
 const discovery=indexable?'<meta name="robots" content="index,follow"><link rel="canonical" href="'+publicOrigin+p+'"><meta property="og:url" content="'+publicOrigin+p+'"><meta property="og:image" content="'+publicOrigin+'/assets/hero-tech-poster.webp">':'<meta name="robots" content="noindex,nofollow">';
 write(p,'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'">'+discovery+'<meta name="theme-color" content="#141025"><meta property="og:type" content="website"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><link rel="icon" type="image/svg+xml" href="/assets/arrow.svg"><link rel="stylesheet" href="/assets/site.css"><script src="/assets/app.js" defer></script></head><body><a class="skip" href="#content">Skip to content</a><header class="top"><div class="wrap">'+logo+'<button id="nav-toggle" class="nav-toggle" type="button" aria-controls="primary-nav" aria-expanded="false">Menu</button><nav class="nav" id="primary-nav" aria-label="Primary">'+navs.map(([u,t])=>'<a href="'+u+'"'+(selected===u.split('/')[1]?' aria-current="page"':'')+'>'+t+'</a>').join('')+btn('/contact/','Start a project','accent')+'</nav></div></header><main id="content">'+main+'</main>'+footer+'</body></html>');
}
const label=s=>'<p class="label">'+esc(s)+'</p>';
const intro=(ey,title,desc,opt={})=>'<section class="intro'+(opt.dark?' dark':'')+'"><div class="wrap">'+(opt.back?'<a class="bread" href="'+opt.back[0]+'">'+esc(opt.back[1])+'</a><br>':'')+label(ey)+'<h1>'+esc(title)+'</h1><p>'+esc(desc)+'</p></div></section>';
const closer=(t='Have a project in mind?')=>'<section class="closer"><div class="wrap"><div><h2>'+esc(t)+'</h2><p>Tell us what you’re building, who it serves and where you’re getting stuck.</p></div>'+btn('/contact/','Build your brief')+'</div></section>';
const colors=['#EAE3FF','#FFD8CF','#E6F6C3','#D9CBFF','#EFE4FF','#DEE5F7','#F1D9EE'];
const groups=['Commerce','Commerce','Company showcase','Product landing','Customer experience','Company showcase','Company showcase'];
const projectPath=p=>'/work/'+p.slug+'/';
const pic=(p,size)=>'/assets/'+p.slug+'-'+size+'.webp';
const picExists=(p,size)=>fs.existsSync('dist'+pic(p,size));
const picTag=(p,size,opts='')=>'<img src="'+pic(p,size)+'" alt="'+esc(p.captures?.[size]?.alt||p[size+'Alt']||p.name+' site screenshot')+'" loading="lazy" decoding="async" '+opts+'>';
function cards(rows,extra=''){
return '<div class="grid-work '+extra+'">'+rows.map(p=>{const n=projects.indexOf(p);return '<a class="work-card" href="'+projectPath(p)+'" data-sector="'+esc(groups[n])+'"><div class="media" style="--tint:'+colors[n]+'">'+(picExists(p,'desktop')?picTag(p,p.slug==='sarana-diamonds'&&picExists(p,'detail')?'detail':'desktop'):'<span class="media-missing">Live site screenshot unavailable</span>')+'</div><div class="info"><small>'+esc(p.type)+' · '+esc(p.sector)+'</small><h3>'+esc(p.name)+'</h3><p class="detail">'+esc(p.summary)+'</p><span class="link-text">View project</span></div></a>'}).join('')+'</div>';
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
const postCards=rows=>'<div class="journal-grid">'+rows.map(([id,t,k,d])=>'<a class="journal-card" href="/blog/'+id+'/"><span class="meta">'+esc(k)+'</span><h2>'+esc(t)+'</h2><p>'+esc(d)+'</p><span class="jump">Read article</span></a>').join('')+'</div>';
page('/','Arrow Solutions | Digital Products, Business Systems & Marketing','Arrow Solutions works across web applications, mobile apps, digital marketing, CRM, HR portals and project management systems. Explore seven projects.',
 '<section class="hero"><div class="hero-media" aria-hidden="true"><video class="hero-video" muted loop playsinline preload="none" tabindex="-1"></video></div><div class="wrap hero-grid"><div class="hero-copy">'+label('Independent digital & business solutions')+'<h1>Together <span>we can</span></h1><p>Web and mobile products, marketing, and the software that helps teams do better work.</p><div class="hero-actions">'+btn('/work/','Explore our work','accent')+btn('/services/','See what we do','ghost')+'</div></div><button class="hero-motion" type="button" hidden>Pause background video</button></div></section>'+
 '<div class="signal"><div class="wrap"><em>Our capabilities</em><span>Web &amp; mobile</span><span>Digital marketing</span><span>CRM</span><span>HR portals</span><span>Project systems</span></div></div>'+
 '<section class="block"><div class="wrap"><div class="headrow"><div>'+label('Selected work')+'<h2>Seven projects.</h2><p>From fine jewellery to architecture and hospitality, explore what each live website does and see how it looks on desktop and mobile.</p></div>'+btn('/work/','View all work','light')+'</div>'+cards([projects[1],projects[6],projects[2],projects[4]],'featured')+'</div></section>'+
 '<section class="block svc-band"><div class="wrap"><div class="headrow"><div>'+label('What we do')+'<h2>Built for real work.</h2></div>'+btn('/services/','Explore all services','light')+'</div>'+servicesPreview+'</div></section>'+
 '<section class="block"><div class="wrap"><div class="headrow"><div>'+label('Arrow Solutions journal')+'<h2>Useful ideas.</h2></div>'+btn('/blog/','Read the blog','light')+'</div>'+postCards(posts.slice(0,3))+'</div></section>'+closer());
page('/work/','Selected Work | Arrow Solutions','Seven project write-ups with screenshots and links to the original websites.',
 intro('Portfolio','See the work.','Seven projects across commerce, hospitality, law, architecture and more. Each page explores the live website and the experience it presents.',{dark:true})+
 '<section class="block"><div class="wrap"><div class="filters" aria-label="Filter projects"><button type="button" class="filter" data-filter="all" aria-pressed="true">All work</button>'+Array.from(new Set(groups)).map(x=>'<button type="button" class="filter" data-filter="'+x+'" aria-pressed="false">'+x+'</button>').join('')+'</div><p id="filter-status" class="filter-status" role="status">7 projects shown</p>'+cards(projects)+'</div></section>'+closer());
for(const [i,p] of projects.entries()){
 const shot=(size,title)=>picExists(p,size)?'<figure class="'+(size==='mobile'?'mobile-shot':'')+'"><a href="'+pic(p,size)+'" aria-label="Open full-size '+size+' screenshot">'+picTag(p,size)+'</a><figcaption>'+esc(title)+' · Captured '+renderTime+(p.captures?.[size]?.source?' · <a class="linkline" href="'+esc(p.captures[size].source)+'">Source page</a>':'')+'</figcaption></figure>':'<div class="missing" role="note">'+esc(title)+' unavailable. <a class="linkline" href="'+esc(p.url)+'">View the live site</a>.</div>';
 const next=projects[(i+1)%projects.length];
 const credit=['toptrade','sarana-diamonds','evergreen','little-ocean','el-halaby-lawyers'].includes(p.slug)?'The live site credits Arrow Solutions.':'This case study describes the public site as supplied; delivery scope is not independently verified.';
 page(projectPath(p),p.name+' | Arrow Solutions Work',p.summary,
 intro(p.type,p.name,p.summary,{back:['/work/','All work'],dark:true})+
 '<section class="block"><div class="wrap case-columns"><div><h2>Project facts</h2><ul class="factlist"><li><b>Sector</b><span>'+esc(p.sector)+'</span></li><li><b>Website</b><a class="linkline" href="'+esc(p.url)+'">'+esc(new URL(p.url).hostname)+'</a></li><li><b>Format</b><span>'+esc(p.type)+'</span></li></ul></div><div><h2>What the site does</h2><p>'+esc(p.overview)+'</p><ul class="caps">'+p.features.map(f=>'<li>'+esc(f)+'</li>').join('')+'</ul><div class="box-note">'+esc(credit)+' Screenshots document the public interface, not back-office features or project results.</div></div></div></section>'+
 '<section class="block svc-band"><div class="wrap">'+label('Project gallery')+'<h2 class="section-title">On screen.</h2><p class="subtitle">Open any screenshot for a closer look.</p><div class="screens">'+shot('desktop','Desktop homepage')+shot('mobile',p.slug==='sarana-diamonds'?'Mobile product catalogue':'Mobile homepage')+'</div>'+(picExists(p,'detail')?'<div class="screens">'+shot('detail','Interface detail')+'</div>':'')+'</div></section>'+
 '<section class="block"><div class="wrap headrow"><div>'+label('Next project')+'<h2>'+esc(next.name)+'</h2></div>'+btn(projectPath(next),'View project')+'</div></section>');
}
page('/services/','Services | Arrow Solutions','Web and mobile development, digital marketing, CRM systems, HR portals and project management.',
 intro('Capabilities','What we do.','Six ways to improve the experience your customers see and the systems your teams rely on.',{dark:true})+
 '<section class="block"><div class="wrap detail-grid">'+services.map(([id,t,d,items],i)=>'<article class="service-detail" id="'+id+'">'+icon(i)+'<h2>'+esc(t)+'</h2><p>'+esc(d)+'</p><ul>'+items.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></article>').join('')+'</div></section>'+closer());
page('/about/','About | Arrow Solutions','Meet Arrow Solutions, a business solutions studio connecting digital products, business systems and marketing.',
 intro('About Arrow Solutions','Software with direction.','Arrow Solutions brings product design, development and marketing together so the website, the workflows behind it and the people who use them can work better together.',{dark:true})+
 '<section class="block"><div class="wrap"><h2 class="section-title">How we work.</h2><p class="subtitle">We start from the results the business needs, then decide what technology can help get there.</p><div class="process"><div><h3>Discover</h3><p>Map the people, constraints, bottlenecks and actions that matter.</p></div><div><h3>Design &amp; build</h3><p>Prototype the key journey, agree what’s in scope, and build against it.</p></div><div><h3>Launch &amp; learn</h3><p>Test on real devices, hand over the system and use feedback to decide what comes next.</p></div></div></div></section>'+closer('Let’s find the right direction.'));
page('/blog/','Blog | Arrow Solutions','Practical notes on digital products, marketing, software and business operations.',
 intro('The Arrow Solutions journal','Useful ideas.','Practical notes on choosing, building and improving the tools your business depends on.',{dark:true})+'<section class="block"><div class="wrap">'+postCards(posts)+'</div></section>'+closer());
for(const [id,t,k,d,sections] of posts){
 page('/blog/'+id+'/',t+' | Arrow Solutions Journal',d,intro(k,t,d,{back:['/blog/','All articles']})+
 '<section class="block"><article class="wrap narrow">'+sections.map(([h,p])=>'<section><h2>'+esc(h)+'</h2><p>'+esc(p)+'</p></section>').join('')+'</article></section>'+closer());
}
page('/contact/','Contact & Project Brief | Arrow Solutions','Put together and download a project brief for Arrow Solutions.',
 intro('Start a project','Tell us what’s next.','Build a clear brief for your website, app, campaign or internal system.',{dark:true})+
 '<section class="block"><div class="wrap contact-grid"><aside><h2>A useful first brief.</h2><p>Share the problem, who needs the solution and the goal you want to hit. If you already have a site or an internal system, name what should change.</p>'+contactNote+'</aside><div class="whitebox"><form id="brief-form"><div class="field-grid"><label>Your name<input name="name" autocomplete="name" required maxlength="100"></label><label>Company<input name="company" autocomplete="organization" maxlength="100"></label></div><div class="field-grid"><label>Work email<input name="email" type="email" autocomplete="email" required maxlength="180"></label><label>Service<select name="service" required><option value="">Choose a service</option>'+services.map(s=>'<option>'+esc(s[1])+'</option>').join('')+'<option>Not sure yet</option></select></label></div><label>Target timing <span class="meta">Optional</span><input name="timeline" maxlength="120" placeholder="For example: next quarter"></label><label>What are you looking to build?<textarea name="details" required maxlength="5000" placeholder="What should people be able to do?"></textarea></label><div class="actions"><button class="btn btn-ink" type="submit">Download brief</button><button class="btn btn-light" id="copy-brief" type="button">Copy brief</button></div><p id="brief-status" role="status"></p><noscript>Turn on JavaScript to download or copy your brief.</noscript></form></div></div></section>');
page('/privacy/','Privacy | Arrow Solutions','How Arrow Solutions handles project briefs and links.',
 intro('Website information','Privacy.','How the Arrow Solutions website handles the information you enter and the links you follow.')+
 '<section class="block"><article class="wrap narrow"><section><h2>Project briefs</h2><p>The project brief tool processes your entries in your browser. A download is saved to your device, and the copy action writes to your clipboard when permitted. The website does not send your entries or save them on a server.</p></section><section><h2>Portfolio links</h2><p>Project pages link to separate public sites. Those sites have their own privacy practices. The portfolio screenshots are hosted with this website and do not load a third-party frame.</p></section><section><h2>Hosting</h2><p>The hosting platform may process requests as necessary to serve and protect the site. If you contact us directly, we use the information you share to respond to your enquiry.</p></section></article></section>');
page('/404/','Page not found | Arrow Solutions','This page could not be found.',intro('Arrow Solutions','Page not found.','Return home to explore our work and services.')+'<section class="block"><div class="wrap">'+btn('/','Back to homepage')+'</div></section>');
fs.copyFileSync('dist/404/index.html','dist/404.html');
if (publicLaunch) {
 const entries=Array.from(publicRoutes,p=>'  <url><loc>'+publicOrigin+esc(p)+'</loc></url>').join('\n');
 fs.writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+entries+'\n</urlset>\n');
 fs.writeFileSync('dist/robots.txt','User-agent: *\nAllow: /\nSitemap: '+publicOrigin+'/sitemap.xml\n');
} else {
 fs.rmSync('dist/sitemap.xml',{force:true});
 fs.writeFileSync('dist/robots.txt','User-agent: *\nDisallow: /\n');
}
