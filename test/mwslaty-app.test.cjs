const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

test('Mwslaty is an Android app entry with only clean, credited store previews',()=>{
  const store='https://play.google.com/store/apps/details?id=com.mwslaty.app';
  const project=require('../src/cases.json').find(item=>item.slug==='mwslaty');
  const panels=require('../src/mobile-screens.json').mwslaty;
  assert.equal(project.name,'Mwslaty');
  assert.equal(project.url,store);
  assert.deepEqual(panels.map(p=>p.image),['mwslaty-play-welcome.webp','mwslaty-play-sign-in.webp']);
  for(const locale of ['','ar/']){
    const root='dist/'+locale;
    const html=fs.readFileSync(root+'work/mwslaty/index.html','utf8');
    assert.match(html,/<h1>Mwslaty<\/h1>/);
    assert.match(html,/<title>Mwslaty \|/);
    assert.ok(html.includes('href="'+store+'"'));
    assert.ok(html.includes(locale?'معاينة من الناشر على Google Play':'Publisher preview from Google Play'));
    assert.doesNotMatch(html,/iphone-frame|product-marketing concept|mwslaty-(?:desktop|mobile|detail|phone-)/i);
    for (const panel of panels) assert.equal(html.split('href="/assets/'+panel.image+'"').length,3);
    for(const path of ['index.html','work/index.html']){
      const overview=fs.readFileSync(root+path,'utf8');
      assert.match(overview,/<h3>Mwslaty<\/h3>/);
      assert.ok(overview.includes(project.cover));
    }
  }
});
