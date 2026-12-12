const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const crypto=require('node:crypto');
const read=f=>fs.readFileSync(f,'utf8');
const news=JSON.parse(read('src/tech-news.json'));

test('the primary navigation has the requested route order in both locales',()=>{
 const expected=[['/','Home','الرئيسية'],['/about/','About Us','من نحن'],['/work/','Portfolio','معرض الأعمال'],['/services/','Services','خدماتنا'],['/blog/','Blog','المدونة'],['/contact/','Contact Us','تواصل معنا']];
 for(const ar of [false,true]){
   const nav=read(ar?'dist/ar/index.html':'dist/index.html').match(/<nav[^>]+id="primary-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
   const links=[...nav.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(([,url,label])=>[url,label]);
   assert.deepEqual(links,expected.map(([url,en,arName])=>[ar?'/ar'+url:url,ar?arName:en]));
 }
});
test('all 20 tech articles have distinct local photos, both languages, and source links',()=>{
 assert.equal(news.length,20);
 const editorialDir='dist/assets/editorial/';
 const imgHashes=new Set();
 for(const n of news){
   const w=fs.readFileSync(editorialDir+n.id+'-1080.webp');
   const hash=crypto.createHash('sha256').update(w).digest('hex');
   assert.ok(!imgHashes.has(hash),n.id);
   imgHashes.add(hash);
   for(const size of [480,1080]){
     const img=fs.readFileSync(editorialDir+n.id+'-'+size+'.webp');
     assert.equal(img.toString('ascii',8,12),'WEBP');
   }
   for(const ar of [false,true]){
     const prefix=ar?'/ar':'';
     const grid=read('dist'+prefix+'/blog/index.html');
     const f=read('dist'+prefix+'/blog/'+n.id+'/index.html');
     assert.ok(grid.includes('href="'+prefix+'/blog/'+n.id+'/"'),n.id);
     assert.ok(f.includes(n.id+'-480.webp 480w')&&f.includes(n.id+'-1080.webp 1080w'));
     assert.ok(f.includes(n.sources[0].url.replaceAll('&','&amp;')));
     assert.ok(f.includes(n.photo.source.replaceAll('&','&amp;')));
     assert.ok(f.includes('datetime="'+n.date+'"'));
     if (ar) assert.match(f,/<html lang="ar" dir="rtl">/);
   }
 }
 const en=read('dist/blog/index.html');
 assert.equal((en.match(/class="journal-card journal-photo-card"/g)||[]).length,24);
 const home=read('dist/index.html');
 assert.equal((home.match(/class="journal-card journal-photo-card"/g)||[]).length,4);
});
