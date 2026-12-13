const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

test('UniCare leads both homepages without replacing any portfolio case',()=>{
  const cases=JSON.parse(fs.readFileSync('src/cases.json','utf8'));
  assert.equal(cases.length,8);
  for(const locale of ['','ar/']){
    const read=(route='')=>fs.readFileSync('dist/'+locale+route+'index.html','utf8');
    const home=read();
    assert.match(home,new RegExp('featured-primary[\\s\\S]*?href="/'+locale+'work/unicare/"'));
    for(const {slug} of cases)
      assert.ok(read('work/').includes('href="/'+locale+'work/'+slug+'/"'),slug);
    const entry=read('work/unicare/');
    assert.match(entry,/https:\/\/www\.unicareegy\.com\//);
    for(const shot of ['desktop','mobile','detail']){
      const source='/assets/unicare-'+shot+'.webp';
      assert.ok(entry.includes(source),source);
      assert.equal(fs.readFileSync('dist'+source).subarray(8,12).toString(),'WEBP');
    }
    assert.equal((home.match(/class="foot-description"/g)||[]).length,3);
  }
});
