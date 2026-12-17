const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const collect=(dir)=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?collect(path.join(dir,e.name)):e.name==='index.html'?[path.join(dir,e.name)]:[]);

test('every English page has a server-rendered RTL counterpart and a reciprocal switch',()=>{
  const pages=collect('dist').filter(f=>!f.startsWith('dist/ar/'));
  assert.equal(pages.length,12+JSON.parse(fs.readFileSync('src/cases.json','utf8')).length+JSON.parse(fs.readFileSync('src/tech-news.json','utf8')).length);
  for(const en of pages){
    const url='/'+en.slice('dist/'.length).replace(/index\.html$/,'');
    const ar=fs.readFileSync('dist/ar'+url+'index.html','utf8');
    assert.match(ar,/<html lang="ar" dir="rtl">/);
    if (url==='/work/mwslaty/') assert.match(ar, /<h1>Mwslaty<\/h1>/);
    else assert.match(ar, /<h1[^>]*>[\s\S]*?[\u0600-\u06FF][\s\S]*?<\/h1>|<h1>(?:إيفرغرين|توب تريد|طراز|ليتل أوشن|الحلبي للمحاماة|مواصلاتي|سارانا دايموندز)<\/h1>/,url);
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

test('locale links use decorative Egyptian and U.S. flags with accessible labels',()=>{
  const en=fs.readFileSync('dist/index.html','utf8');
  const ar=fs.readFileSync('dist/ar/index.html','utf8');
  assert.match(en,/aria-label="التبديل إلى العربية"><img src="\/assets\/flags\/eg\.svg" alt="" width="28" height="21"><\/a>/);
  assert.match(ar,/aria-label="Switch to English"><img src="\/assets\/flags\/us\.svg" alt="" width="28" height="21"><\/a>/);
  for(const flag of ['eg','us'])assert.match(fs.readFileSync(`dist/assets/flags/${flag}.svg`,'utf8'),/<svg\b/);
});

test('Arabic uses locally hosted Cairo; footer contact follows the social icons',()=>{
  const css=fs.readFileSync('dist/assets/site.css','utf8');
  assert.match(css,/font-family: 'Cairo';/);
  for(const subset of ['arabic','latin','latin-ext'])assert.equal(fs.readFileSync('dist/assets/fonts/cairo-'+subset+'.woff2').subarray(0,4).toString(),'wOF2');
  for(const locale of ['','ar/']){
    const page=fs.readFileSync('dist/'+locale+'index.html','utf8');
    assert.match(page,/<ul class="foot-social-icons"[\s\S]*?<\/ul><address class="foot-contact"[\s\S]*?href="tel:\+201111188021"[\s\S]*?href="mailto:info@arrowsolutions-eg\.com"/);
    if(locale)assert.match(page,/id="foot-contact-heading">بيانات التواصل/);
  }
});

test('public pages deter mouse right-click without blocking editing or keyboard menus',()=>{
  const vm=require('node:vm');
  let handle;
  const document={querySelector:()=>null,querySelectorAll:()=>[],addEventListener:(name,fn)=>{if(name==='contextmenu')handle=fn;}};
  vm.runInNewContext(fs.readFileSync('dist/assets/app.js','utf8'),{document});
  assert.equal(typeof handle,'function');
  const trigger=(button,editable)=>{let canceled=false;handle({button,target:{closest:()=>editable},preventDefault(){canceled=true;}});return canceled;};
  assert.equal(trigger(2,false),true);
  assert.equal(trigger(2,true),false);
  assert.equal(trigger(0,false),false);
  for(const file of collect('dist'))assert.match(fs.readFileSync(file,'utf8'),/<script src="\/assets\/app\.js" defer><\/script>/,file);
});
