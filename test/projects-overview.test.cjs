const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const projects = JSON.parse(fs.readFileSync('src/cases.json'));
test('the four project overviews ship ordered, crawlable links and localized optional controls', () => {
  for (const path of ['', 'work/', 'ar/', 'ar/work/']) {
    const ar = path.startsWith('ar/');
    const html = fs.readFileSync('dist/' + path + 'index.html','utf8');
    const track = html.split('data-project-track>')[1].split('data-project-controls')[0];
    const expected = projects.map(p => '/' + (ar ? 'ar/' : '') + 'work/' + p.slug + '/');
    const actual = [...track.matchAll(/<a class="work-card" href="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(actual,expected);
    assert.deepEqual(projects.slice(0,3).map(p=>p.slug),['arrow-crm','arrow-hr','unicare']);
    assert.match(html,/data-project-controls hidden/);
    assert.ok(html.includes(ar ? 'aria-label="المشاريع التالية"' : 'aria-label="Next projects"'));
    assert.ok(html.includes(ar ? 'aria-label="المشاريع السابقة"' : 'aria-label="Previous projects"'));
    assert.match(html,/src="\/assets\/project-carousel.js"/);
    if (path.endsWith('work/')) assert.match(html,/data-filter="all"/);
  }
  const detail = fs.readFileSync('dist/work/arrow-crm/index.html','utf8');
  assert.ok(detail.includes('data-phone-gallery'));
  assert.ok(!detail.includes('data-project-carousel'));
});
