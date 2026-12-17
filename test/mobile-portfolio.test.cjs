const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

test('every case has separate, localized mobile screenshots and preserves the desktop gallery', () => {
  const cases = JSON.parse(fs.readFileSync('src/cases.json')).filter(p=>!p.planned && p.platform!=='android-ios');
  const screens = JSON.parse(fs.readFileSync('src/mobile-screens.json'));
  const locale = JSON.parse(fs.readFileSync('src/locale-ar.json'));
  for (const project of cases) {
    const slides = screens[project.slug];
    assert.ok(slides.length >= 2, project.slug);
    assert.equal(new Set(slides.map(s => s.image)).size, slides.length);
    for (const lang of ['', 'ar/']) {
      const page = fs.readFileSync('dist/' + lang + 'work/' + project.slug + '/index.html', 'utf8');
      const [existing, carousel] = page.split('data-phone-gallery');
      if (project.platform==='android') {
        assert.match(existing, /project-app-previews/);
        for (const slide of slides) assert.ok(existing.includes('/assets/'+slide.image));
        assert.doesNotMatch(carousel,/iphone-frame|data-screenshot-(?:light|dark)/);
      } else {
        assert.ok(existing.includes('/assets/' + project.captures.desktop.image));
        assert.ok(existing.includes('/assets/' + project.captures.mobile.image));
      }
      assert.equal((carousel.match(/class="phone-slide"/g) || []).length, slides.length);
      assert.match(carousel, /src="\/assets\/portfolio-phones.js"/);
      assert.ok(carousel.includes(lang ? 'aria-label="الشاشة التالية"' : 'aria-label="Next mobile screen"'));
      for (const slide of slides) {
        assert.ok(locale[slide.title] && locale[slide.description], slide.title);
        assert.ok(carousel.includes('href="/assets/' + slide.image + '"'));
        assert.ok(carousel.includes('href="' + slide.source + '"'));
        assert.equal(fs.readFileSync('dist/assets/' + slide.image).subarray(8, 12).toString(), 'WEBP');
      }
    }
  }
});
