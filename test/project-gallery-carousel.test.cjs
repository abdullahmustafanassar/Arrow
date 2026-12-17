const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const projects=require('../src/cases.json');
const screens=require('../src/mobile-screens.json');

test('every available detail gallery uses the localized carousel with unique controls',()=>{
  for(const locale of ['en','ar']) for(const p of projects){
    const html=fs.readFileSync('dist/'+(locale==='ar'?'ar/':'')+'work/'+p.slug+'/index.html','utf8');
    const trackIds=['project-screen-track','project-phone-track'];
    if(p.planned){
      for(const id of trackIds) assert.ok(!html.includes(id),p.slug);
      continue;
    }
    const expected=p.platform==='android-ios'?['project-phone-track']:p.platform==='android'?['project-screen-track']:trackIds;
    for(const id of expected){
      assert.equal(html.split('id="'+id+'"').length-1,1,p.slug);
      assert.equal(html.split('aria-controls="'+id+'"').length-1,2,p.slug);
      const track=html.match(new RegExp('<ul id="'+id+'"[^>]*>(.*?)</ul>'))?.[1];
      assert.ok(track,p.slug);
      const n=id==='project-phone-track'?(p.platform==='android-ios'?screens[p.slug][locale].length:screens[p.slug].length):p.platform==='android'?screens[p.slug].length:Object.keys(p.captures).length;
      assert.equal((track.match(/<li /g)||[]).length,n,p.slug);
      assert.equal((track.match(/href="\/assets\//g)||[]).length,n,p.slug);
    }
    assert.equal(html.split('src="/assets/portfolio-phones.js"').length-1,1,p.slug);
    assert.ok(p.platform==='android-ios'||html.includes(locale==='ar'?'aria-label="لقطة المعرض التالية"':'aria-label="Next gallery screen"'));
  }
});
