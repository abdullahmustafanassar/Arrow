const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

test('Mwslaty has separate, accessible five-screen English and Arabic galleries',()=>{
  const store='https://play.google.com/store/apps/details?id=com.mwslaty.app';
  const project=require('../src/cases.json').find(item=>item.slug==='mwslaty');
  const panels=require('../src/mobile-screens.json').mwslaty;
  assert.equal(project.name,'Mwslaty');
  assert.equal(project.url,store);
  assert.equal(project.platform,'android-ios');
  assert.equal(new Set([...panels.en,...panels.ar].map(p=>p.image)).size,10);
  for(const lang of ['en','ar']){
    const root='dist/'+(lang==='ar'?'ar/':'');
    const html=fs.readFileSync(root+'work/mwslaty/index.html','utf8');
    assert.match(html,/<h1>Mwslaty<\/h1>/);
    assert.match(html,/<title>Mwslaty \|/);
    assert.ok(html.includes('href="'+store+'"'));
    assert.ok(html.includes(lang==='ar'?'أندرويد وآي أو إس':'Android and iOS'));
    assert.ok(html.includes(lang==='ar'?'شاشات التطبيق بالعربية':'English app screens'));
    assert.match(html,/data-phone-gallery/);
    assert.ok(html.includes(lang==='ar'?'محفظتك أثناء التنقّل':'Your wallet on the go'));
    assert.ok(html.includes(lang==='ar'?'ادفع أجرة رحلتك':'Pay for your ride'));
    assert.equal((html.match(/class="iphone18-pm mw-device[^"]*" data-device="iphone-18-pro-max"/g)||[]).length,7);
    assert.equal((html.match(/class="mw-panel"/g)||[]).length,2);
    assert.doesNotMatch(html,/mwslaty-portfolio-cover-android/);
    assert.equal((html.match(/class="phone-slide"/g)||[]).length,5);
    assert.doesNotMatch(html,/iphone-frame|Publisher preview|mwslaty-play-/i);
    for(const panel of panels[lang]){
      assert.ok(html.includes('href="/assets/'+panel.image+'"'));
      assert.ok(html.includes('src="/assets/'+panel.image+'"'));
      assert.equal(fs.readFileSync('dist/assets/'+panel.image).subarray(8,12).toString(),'WEBP');
    }
    for(const panel of panels[lang==='ar'?'en':'ar']) assert.ok(!html.includes(panel.image));
    for(const path of ['index.html','work/index.html']){
      const overview=fs.readFileSync(root+path,'utf8');
      assert.match(overview,/<h3>Mwslaty<\/h3>/);
      const cover=lang==='ar'?project.coverAr:project.cover;
      const otherCover=lang==='ar'?project.cover:project.coverAr;
      assert.ok(overview.includes(cover));
      assert.ok(html.includes(cover));
      assert.ok(!overview.includes(otherCover) && !html.includes(otherCover));
      assert.equal(fs.readFileSync('dist/assets/'+cover).subarray(8,12).toString(),'WEBP');
    }
  }
});
