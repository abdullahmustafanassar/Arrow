const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const projects=require('../src/cases.json');
const workflows=require('../src/gallery-workflows.json');
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

test('all projects have bilingual module coverage and unique page controls',()=>{
  assert.deepEqual(Object.keys(workflows).sort(),projects.map(p=>p.slug).sort());
  const minimums={'arrow-erp':8,'arrow-finance':12,'arrow-ems':9,'arrow-sms':12,'arrow-help':13,'arrow-hr':16,'arrow-crm':8,unicare:13,mwslaty:8};
  for(const p of projects){
    const modules=workflows[p.slug];
    assert.ok(modules.length>=(minimums[p.slug]??4),p.slug);
    for(const locale of ['en','ar']){
      const ar=locale==='ar';
      const html=fs.readFileSync('dist/'+(ar?'ar/':'')+'work/'+p.slug+'/index.html','utf8');
      const gallery=html.match(/<section class="block feature-walkthrough"[^>]*>(.*?)<\/section>/)?.[1];
      assert.ok(gallery,p.slug);
      assert.equal((html.match(/id="project-feature-track"/g)||[]).length,1);
      assert.equal((html.match(/aria-controls="project-feature-track"/g)||[]).length,2);
      assert.equal((html.match(/src="\/assets\/portfolio-phones.js"/g)||[]).length,1);
      assert.ok(gallery.includes(ar?'aria-label="شاشة الميزة التالية"':'aria-label="Next feature screen"'),p.slug);
      const cards=[...gallery.matchAll(/<li class="feature-slide">(.*?)<\/article><\/li>/g)].map(m=>m[1]);
      assert.equal(cards.length,modules.length,p.slug);
      const titles=modules.map(row=>row[ar?2:1]);
      assert.equal(new Set(titles).size,titles.length,p.slug);
      cards.forEach((card,i)=>{
        const [,en,arabic,descEn,descAr,labelsEn,labelsAr,evidence]=modules[i];
        const badge=evidence==='local'?(ar?'اختبار محلي':'Local test'):evidence==='staging'?(ar?'اختبار تجريبي':'Staging test'):p.planned?(ar?'تصوّر مستقبلي':'Planned concept'):(ar?'رسم توضيحي':'Illustrated example');
        assert.ok(card.includes(badge),p.slug);
        assert.ok(card.includes('<h3>'+esc(ar?arabic:en)+'</h3>'),p.slug);
        assert.ok(card.includes('<p>'+esc(ar?descAr:descEn)+'</p>'),p.slug);
        for(const label of ar?labelsAr:labelsEn)assert.ok(card.includes('<span>'+esc(label)+'</span>'),p.slug);
        assert.ok(!/<a |<img |<button /i.test(card),p.slug);
      });
    }
  }
});

test('only the five in-development projects lead with accurately scoped pilot illustrations',()=>{
  const levels={'arrow-erp':'local','arrow-finance':'staging','arrow-ems':'local','arrow-sms':'local','arrow-help':'staging'};
  for(const [slug,rows] of Object.entries(workflows)){
    assert.equal(rows[0][7],levels[slug],slug);
    assert.ok(rows.slice(1).every(row=>row[7]===undefined),slug);
    if(levels[slug])assert.match(rows[0][3],/(not available|not available yet)/,slug);
  }
});

test('Arrow EMS attendance is presented as tested locally, not public ticketing',()=>{
  const [kind,titleEn,titleAr,descEn,descAr,labelsEn,labelsAr,level]=workflows['arrow-ems'][0];
  assert.equal(level,'local');
  assert.match(descEn,/without exposing attendee details/);
  assert.match(descEn,/public ticketing are not available/);
  assert.match(descAr,/دون كشف بيانات الحاضرين/);
  assert.match(descAr,/التذاكر العامة غير متاحة/);
  assert.match(labelsEn[2],/staff-only/);
  assert.match(labelsAr[2],/للموظفين فقط/);
});
