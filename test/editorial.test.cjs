const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const content = require('../src/content.json');
const photos = require('../src/photography.json');

test('About section on the homepage and About page has the meeting image and four illustrated principles', () => {
  for (const file of ['index.html', 'about/index.html','ar/index.html','ar/about/index.html']) {
    const html = fs.readFileSync('dist/' + file, 'utf8');
    const section = html.match(/<section[^>]*id="about-arrow"[\s\S]*?<\/section>/)?.[0];
    assert.ok(section, file);
    assert.match(section, /about-boardroom-480\.webp/);
    assert.doesNotMatch(section, /<figcaption>/);
    assert.equal((section.match(/class="principle"/g) || []).length, 4);
    assert.equal((section.match(/<span class="svc-icon"><svg /g) || []).length, 4);
    assert.ok(section.indexOf('<figure') < section.indexOf('class="about-copy"'));
    if (!file.startsWith('ar/')) for (const title of ['Vision', 'Mission', 'Goal', 'Innovation']) assert.ok(section.includes('<h3>' + title + '</h3>'));
    if (file.startsWith('ar/')) assert.match(section,/صورة توضيحية لاجتماع/);
  }
});

test('The About panel loads both optimized boardroom sizes and aligns both columns', () => {
  const css=fs.readFileSync('dist/assets/site.css','utf8');
  assert.match(css,/\.about-split\{[^}]*align-items:stretch/);
  assert.match(css,/\.about-split \.about-copy \.btn\{margin-block-start:auto/);
  for (const w of [480,1080]) {
    const b=fs.readFileSync('dist/assets/editorial/about-boardroom-'+w+'.webp');
    assert.equal(b.toString('ascii',8,12),'WEBP');
    assert.ok(b.length<200000);
  }
});

test('All posts have distinct local image pairs, mobile image sources and credit', () => {
  const journal = fs.readFileSync('dist/blog/index.html', 'utf8');
  const home = fs.readFileSync('dist/index.html', 'utf8');
  const distinct = new Set();
  for (const [id] of content.posts) {
    const info = photos[id];
    assert.ok(info.alt && info.author);
    assert.match(info.source, /^https:\/\/unsplash\.com\/photos\//);
    distinct.add(info.source);
    for (const width of [480,1080]) {
      const asset = '/assets/editorial/' + id + '-' + width + '.webp';
      assert.ok(journal.includes(asset));
      const bytes = fs.readFileSync('dist'+asset);
      assert.equal(bytes.toString('ascii',8,12), 'WEBP');
      assert.ok(bytes.length < 240000, 'photo exceeds the size budget');
    }
    const page = fs.readFileSync('dist/blog/' + id + '/index.html','utf8');
    assert.ok(page.includes('class="journal-cover"') && page.includes(id+'-1080.webp') && page.includes(info.source));
  }
  assert.equal(distinct.size, content.posts.length);
});

test('Homepage stays uncluttered and Contact keeps the actual map and full-width enquiry', () => {
  const home = fs.readFileSync('dist/index.html','utf8');
  assert.match(home, /class="apex-hero-art" aria-hidden="true"/);
  assert.match(home, /<h1>Arrow Solutions<\/h1><p class="hero-tagline">Together we can<\/p>/);
  const ar = fs.readFileSync('dist/ar/index.html','utf8');
  assert.match(ar, /<h1>آرو سوليوشنز<\/h1><p class="hero-tagline">معًا نستطيع<\/p>/);
  assert.doesNotMatch(home, /class="signal"|Pause background video/);
  const page = fs.readFileSync('dist/contact/index.html','utf8');
  assert.match(page, /<iframe [^>]*title="Map of the Heliopolis area in Cairo, Egypt"/);
  assert.doesNotMatch(page, /Open in Google Maps|Map shows the Heliopolis area/);
  assert.match(page, /class="wrap enquiry-section"/);
  assert.match(page, /id="enquiry-form"/);
});

test('Every generated page has the shared theme control and branded field, not a video', () => {
  const files = fs.readdirSync('dist', {recursive:true}).filter(f=>f.endsWith('.html'));
  assert.ok(files.includes('index.html') && files.includes('ar/index.html'));
  for (const f of files) {
    const html = fs.readFileSync('dist/'+f, 'utf8');
    const main = html.split('<main id="content">')[1];
    const header = main.split('</section>')[0];
    assert.equal((html.match(/class="apex-canvas" aria-hidden="true"/g) || []).length,1,f);
    assert.ok(html.indexOf('class="apex-canvas"') < html.indexOf('<main id="content">'),f);
    assert.doesNotMatch(main,/class="apex-(?:field|canvas)"/,f);
    assert.match(html,/<animateMotion[^>]*repeatCount="indefinite"/,f);
    assert.ok(/<h1[ >]/.test(header),f);
    assert.ok(!/<video |hero-tech-|hero-media/.test(html),f);
    assert.ok(/class="header-tools"><a class="language-switch"[\s\S]*?<button class="theme-switch"/.test(html),f);
    assert.ok(/class="logo header-logo"[^>]*><svg[\s\S]*?<\/svg><\/a>/.test(html),f);
    assert.ok(/class="logo footer-logo"[^>]*><svg[\s\S]*?<\/svg><\/a>/.test(html),f);
    assert.ok(html.includes('/assets/theme-system.js') && html.indexOf('/assets/theme-system.js') < html.indexOf('/assets/appearance.css'),f);
    if (f.startsWith('ar/')) assert.ok(html.includes('aria-label="التبديل إلى المظهر الفاتح"'),f);
  }
  assert.ok(fs.readdirSync('dist/assets').every(name=>!name.startsWith('hero-tech-')));
});

test('Contact map offers a lazy high-resolution vector map and a basic fallback', () => {
  const html = fs.readFileSync('dist/contact/index.html', 'utf8');
  const source = fs.readFileSync('dist/assets/contact-map.js', 'utf8');
  assert.match(html, /data-arrow-map data-fallback-src="https:\/\/www\.openstreetmap\.org\//);
  assert.match(html, /<noscript><iframe src="https:\/\/www\.openstreetmap\.org\//);
  assert.match(source, /contact-map-style\.json/);
  const style = JSON.parse(fs.readFileSync('dist/assets/contact-map-style.json', 'utf8'));
  assert.equal(style.sources.openmaptiles.url, 'https://tiles.openfreemap.org/planet');
  assert.match(source, /IntersectionObserver/);
  assert.match(source, /integrity = 'sha384-'/);
  assert.doesNotMatch(html, /Open in Google Maps/);
});

test('Contact map shapes Arabic and prefers local labels without losing English fallbacks', () => {
  const source = fs.readFileSync('dist/assets/contact-map.js', 'utf8');
  const plugin = 'mapbox-gl-rtl-text-0.3.0';
  assert.ok(source.indexOf('await api.setRTLTextPlugin') < source.indexOf('new api.Map'));
  assert.ok(source.includes(`await api.setRTLTextPlugin('/assets/${plugin}.js', false)`));
  assert.ok(fs.statSync(`dist/assets/${plugin}.js`).size > 0);
  assert.ok(fs.statSync(`dist/assets/${plugin}-license.txt`).size > 0);
  const style = JSON.parse(fs.readFileSync('dist/assets/contact-map-style.json', 'utf8'));
  const fields = ['coalesce', ['get','name:ar'], ['get','name_ar'], ['get','name:nonlatin'], ['get','name_en'], ['get','name:latin'], ['get','name']];
  for (const id of ['highway-name-major', 'highway-name-minor', 'label_other', 'label_city', 'airport']) {
    assert.deepEqual(style.layers.find(l => l.id === id).layout['text-field'], fields, id);
  }
});

test('Apex hero preserves the exact geometric tile and the background respects reduced motion', () => {
  const en=fs.readFileSync('dist/index.html','utf8');
  const ar=fs.readFileSync('dist/ar/index.html','utf8');
  for (const html of [en,ar]) {
    assert.match(html, /class="circuit-tile-halo" d="M483 322 570 409 483 496 396 409Z"/);
    assert.match(html, /class="circuit-tile" d="M483 330 562 409 483 488 404 409Z"/);
    assert.match(html, /class="circuit-tile-inset" d="M483 337 555 409 483 481 411 409Z"/);
    assert.equal((html.match(/class="circuit-diamond"/g) || []).length,8);
  }
  const css=fs.readFileSync('dist/assets/appearance.css','utf8');
  assert.match(css,/\.apex-canvas\s*\{[^}]*position:fixed/);
  assert.match(css,/prefers-reduced-motion:\s*reduce[^}]*\.circuit-motion\s*\{\s*display:none/);
  assert.match(css,/:is\(\.hero,\.intro,\.intro\.dark,\.block,\.about-band,\.svc-band,\.contact-content,\.closer\)\s*\{[^}]*background:none;border:0/);
});

test('every page has the shared, non-intercepting galaxy layer over a plain backdrop', () => {
  const css = fs.readFileSync('dist/assets/appearance.css','utf8');
  const script = fs.readFileSync('dist/assets/app.js','utf8');
  assert.match(css,/\.apex-canvas\s*\{\s*background:radial-gradient\(circle,var\(--circuit-dot\)/);
  assert.match(css,/\.galaxy-particle-field\s*\{[^}]*pointer-events:none/);
  assert.match(script,/if \(!host \|\| typeof window\.ResizeObserver/);
  assert.match(script,/window.addEventListener\('pointermove'/);
  assert.match(css,/\.apex-canvas \.apex-canvas-traces \{display:none\}/);
  assert.match(script,/event\.pointerType !== 'mouse'/);
  assert.match(script,/prefers-reduced-motion: reduce/);
  assert.match(script,/if \(moving\) repaint\(\)/);
  assert.match(script,/ctx.arc\(px, py, p.r, 0/);
  assert.match(script,/const moving = canMove\(\) && !document.hidden/);
  assert.match(script,/age \+= Math.min\(elapsed, 100\) \/ 1000/);
  assert.match(script,/pauseAnimations/);
  assert.match(script,/unpauseAnimations/);
  assert.doesNotMatch(css + script,/INTRO_MS|motion-intro|circuit-intro-end|time < deadline/);
  assert.doesNotMatch(css + script,/motion-switch|Pause background motion|Resume background motion/);
  for (const page of ['dist/index.html','dist/ar/index.html']){
    const html=fs.readFileSync(page,'utf8');
    assert.match(html,/class="apex-lockup"[^>]+scale\(1.38\)/);
    assert.match(html,/class="circuit-local-traces"/);
  }
});


test('only the standard project call to action gets the translucent brand overlay', () => {
  const css=fs.readFileSync('dist/assets/appearance.css','utf8');
  assert.match(css,/\.closer:not\(\.closer-custom\)\s*\{[^}]*background:rgb\(110 79 164 \/ 25%\)/);
  assert.doesNotMatch(css,/about-glass-tint|\.block\.about-band\s*\{/);
  assert.match(css,/\.foot\s*\{[^}]*background:var\(--footer\)/);
  for(const locale of ['', 'ar/']){
    const home=fs.readFileSync('dist/'+locale+'index.html','utf8');
    const about=fs.readFileSync('dist/'+locale+'about/index.html','utf8');
    assert.match(home,/<section class="closer">/);
    assert.match(about,/<section class="closer closer-custom">/);
  }
});
