const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const collect=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?collect(path.join(dir,e.name)):e.name==='index.html'?[path.join(dir,e.name)]:[]);

test('every English page has a server-rendered RTL counterpart and a reciprocal switch',()=>{
  const pages=collect('dist').filter(f=>!f.startsWith('dist/ar/'));
  assert.equal(pages.length,19);
  for(const en of pages){
    const url='/'+en.slice('dist/'.length).replace(/index\.html$/,'');
    const ar=fs.readFileSync('dist/ar'+url+'index.html','utf8');
    assert.match(ar,/<html lang="ar" dir="rtl">/);
    assert.match(ar, /<h1[^>]*>[\s\S]*?[\u0600-\u06FF][\s\S]*?<\/h1>|<h1>(?:إيفرغرين|توب تريد|طراز|ليتل أوشن|الحلبي للمحاماة|مواصلاتي|سارانا دايموندز)<\/h1>/,url);
    assert.ok(ar.includes('class="language-switch" href="'+url+'" hreflang="en"'));
    assert.ok(fs.readFileSync(en,'utf8').includes('class="language-switch" href="/ar'+url+'" hreflang="ar"'));
    for(const [,href] of ar.matchAll(/href="(\/(?:work|blog|services|contact|about|privacy)\/[^"]*)"/g)){
      assert.equal(href,url,'unlocalized navigation on '+url);
    }
  }
});
test('Arabic contact keeps enquiry field values stable and shares valid form and map hooks',()=>{
  const ar=fs.readFileSync('dist/ar/contact/index.html','utf8');
  assert.match(ar,/name="service"><option value="">اختر خدمة<\/option><option value="Web applications">تطبيقات الويب/);
  assert.match(ar,/id="heliopolis-map"/);
  assert.match(ar,/id="enquiry-form"/);
  assert.match(ar,/href="mailto:info@arrowsolutions-eg\.com"/);
  assert.match(ar,/جارٍ تحميل خريطة مصر الجديدة…/);
});
