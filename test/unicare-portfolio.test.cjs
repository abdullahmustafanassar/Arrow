const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
test('featured products lead both homepages and both portfolio indexes',()=>{
  const cases=JSON.parse(fs.readFileSync('src/cases.json','utf8'));
  const order=['arrow-erp', 'arrow-crm', 'arrow-finance', 'arrow-hr', 'arrow-ems', 'arrow-sms', 'arrow-help', 'unicare', 'mwslaty', 'tiraz', 'sarana-diamonds', 'evergreen', 'toptrade', 'little-ocean', 'el-halaby-lawyers'];
  assert.deepEqual(cases.map(p=>p.slug),order);
  for(const locale of ['','ar/']){
    const read=(route='')=>fs.readFileSync('dist/'+locale+route+'index.html','utf8');
    for(const html of [read(),read('work/')]){
      const cards=[...html.matchAll(/class="work-card" href="[^"]*\/work\/([^/]+)\//g)].map(m=>m[1]);
      assert.deepEqual(cards,order);
    }
    for(const p of cases.filter(p=>!p.planned)){
      const entry=read('work/'+p.slug+'/');
      assert.ok(entry.includes(p.url));
      assert.ok(entry.includes('id="project-gallery"'));
      const cover=locale&&p.coverAr?p.coverAr:p.cover;
      assert.ok(p.platform==='android-ios' ? /-iphone18-cover-(?:en|ar)\.webp$/.test(cover) : cover.endsWith('-portfolio-cover-iphone18.webp'));
      assert.ok(read().includes('/assets/'+cover));
      assert.ok(entry.includes('/assets/'+cover));
      assert.equal(fs.readFileSync('dist/assets/'+cover).subarray(8,12).toString(),'WEBP');
      for(const frame of Object.values(p.captures)){
        const src='/assets/'+frame.image;
        assert.ok(entry.includes(src),src);
        assert.equal(fs.readFileSync('dist'+src).subarray(8,12).toString(),'WEBP');
      }
      if (!p.platform?.startsWith('android')) assert.ok(p.captures.desktop.image.endsWith('-dec16.webp'));
      assert.ok(entry.includes('hreflang="'+(locale?'en':'ar')+'"'));
    }
    const uni=read('work/unicare/');
    assert.ok(uni.includes('unicare-insurance-dec16.webp'));
    assert.doesNotMatch(read(),/class="foot-description"/);
  }
});
