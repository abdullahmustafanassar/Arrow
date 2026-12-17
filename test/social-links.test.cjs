const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const social=[
  ['Facebook','https://www.facebook.com/arrowbsolutions/'],
  ['Instagram','https://www.instagram.com/arrowbsolutions/'],
  ['LinkedIn','https://www.linkedin.com/company/arrowbsolutions/'],
  ['TikTok','https://www.tiktok.com/@arrowbsolutions'],
  ['X','https://x.com/arrowbsolutions']
];

test('all page footers link to the five Arrow channels with named icons',()=>{
  const pages=fs.readdirSync('dist',{recursive:true}).filter(p=>p.endsWith('.html')&&!p.startsWith('assets/'));
  assert.ok(pages.length>70);
  for (const file of pages){
    const html=fs.readFileSync(path.join('dist',file),'utf8');
    const list=html.match(/<ul class="foot-social-icons" aria-label="([^"]+)">([^]*?)<\/ul>/);
    assert.ok(list,file);
    assert.equal(list[1],file.startsWith('ar/')?'حسابات التواصل الاجتماعي':'Social profiles',file);
    const icons=[...list[2].matchAll(/<a class="foot-social-icon" href="([^"]+)" target="_blank" rel="noopener noreferrer" title="[^"]+" aria-label="([^"]+)"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">/g)];
    const names=file.startsWith('ar/')?['فيسبوك','إنستغرام','لينكدإن','تيك توك','إكس']:social.map(([name])=>name);
    assert.deepEqual(icons.map(([,url,name])=>[name,url]),social.map(([,url],i)=>[names[i],url]),file);
  }
});
