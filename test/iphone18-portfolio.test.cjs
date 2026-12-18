const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const projects=require('../src/cases.json');
const screens=require('../src/mobile-screens.json');
const origin=prefix=>'dist/'+prefix+'work/';
test('English and Arabic cards and details use the updated iPhone 18 Pro Max artwork',()=>{
  for(const prefix of ['','ar/']){
    for(const project of projects){
      const asset=(prefix&&project.coverAr)||project.cover;
      for(const dir of [origin(prefix), 'dist/'+prefix, origin(prefix)+project.slug+'/']){
        const html=fs.readFileSync(dir+'index.html','utf8');
        assert.ok(html.includes('/assets/'+asset),dir+asset);
        assert.doesNotMatch(html,/class="iphone-frame"|class="mw-display"/,dir);
      }
      const html=fs.readFileSync(origin(prefix)+project.slug+'/index.html','utf8');
      const conceptCount=(html.match(/class="feature-slide"/g)||[]).length;
      assert.ok(conceptCount>0,project.slug);
      assert.equal((html.match(/class="iphone18-pm feature-device"/g)||[]).length,conceptCount,project.slug);
      if(project.planned)continue;
      assert.match(asset,/^dimensioned-.*iphone18.*\.webp$/);
      const expected=project.platform==='android-ios'?screens[project.slug][prefix?'ar':'en'].length+2:screens[project.slug].length+1;
      assert.equal((html.match(/data-device="iphone-18-pro-max"/g)||[]).length,expected+conceptCount,project.slug);
    }
  }
  const css=fs.readFileSync('dist/assets/site.css','utf8');
  assert.match(css,/aspect-ratio:78 \/ 163\.4/);
  assert.match(css,/aspect-ratio:1320 \/ 2868/);
  assert.match(css,/\.feature-device,\.feature-device > \.iphone18-display \{display:contents;direction:inherit\}/);
  assert.match(css,/@media \(max-width:640px\) \{\s*\.feature-device \{\s*display:block/);
  assert.match(css,/inline-size:21\.5%;aspect-ratio:2\.59/);
});
