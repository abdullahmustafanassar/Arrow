const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

test('every page has one accessible link to the Arrow WhatsApp chat',()=>{
  const pages=fs.readdirSync('dist',{recursive:true}).filter(name=>name.endsWith('.html')&&!name.startsWith('assets/'));
  assert.ok(pages.length>70);
  for (const page of pages){
    const html=fs.readFileSync(path.join('dist',page),'utf8');
    const links=html.match(/<a class="whatsapp-float"[^>]+>/g)??[];
    assert.equal(links.length,1,page);
    assert.match(links[0],/href="https:\/\/wa\.me\/201111188021"/,page);
    assert.match(links[0],/target="_blank" rel="noopener noreferrer"/,page);
    assert.match(links[0],page.startsWith('ar/')?/aria-label="تواصل مع آرو سوليوشنز عبر واتساب"/:/aria-label="Chat with Arrow Solutions on WhatsApp"/,page);
  }
});
