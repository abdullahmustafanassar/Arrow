const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

test('device mode drives the page and full-size screenshot until overridden',()=>{
  const handlers={}, buttonEvents={}, sysEvents={};
  const html={dataset:{}};
  const button={dataset:{darkLabel:'Switch to dark theme',lightLabel:'Switch to light theme',systemLabel:'Use device theme'},setAttribute(){},addEventListener:(k,v)=>buttonEvents[k]=v};
  const attr=node=>({getAttribute:k=>node[k],setAttribute:(k,v)=>{node[k]=v}});
  const imageAttrs={src:'/assets/dark.webp'}, linkAttrs={href:'/assets/dark.webp'};
  const img=attr(imageAttrs);
  const link={...attr(linkAttrs),dataset:{screenshotLight:'/assets/light.webp',screenshotDark:'/assets/dark.webp'},querySelector:()=>img};
  const values=new Map([['arrow-color-theme','dark']]); // Legacy setting must not block new system default.
  const store={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  const media={matches:false,addEventListener:(k,v)=>sysEvents[k]=v};
  vm.runInNewContext(fs.readFileSync('dist/assets/theme-system.js','utf8'),{
    localStorage:store,matchMedia:()=>media,window:{addEventListener:(k,v)=>handlers[k]=v},
    document:{documentElement:html,querySelector:k=>k==='.theme-switch'?button:null,querySelectorAll:()=>[link],readyState:'complete'}
  });
  const check=mode=>{
    assert.equal(html.dataset.theme,mode);
    assert.equal(linkAttrs.href,'/assets/'+mode+'.webp');
    assert.equal(imageAttrs.src,linkAttrs.href);
  };
  check('light');
  media.matches=true;sysEvents.change();check('dark');
  buttonEvents.click();check('light');assert.equal(button.title,'Use device theme');
  media.matches=false;sysEvents.change();media.matches=true;sysEvents.change();check('light');
  buttonEvents.click();check('dark');assert.equal(values.has('arrow-theme-mode'),false);
  handlers.storage({key:'arrow-theme-mode',newValue:'light'});check('light');
  handlers.storage({key:null,newValue:null});check('dark');
});

test('themeable EN and AR galleries use real WebP pairs but fixed-theme cases are unaltered',()=>{
  const pairs=JSON.parse(fs.readFileSync('src/screenshot-themes.json'));
  const cases=JSON.parse(fs.readFileSync('src/cases.json')).filter(p=>!p.planned);
  const phones=JSON.parse(fs.readFileSync('src/mobile-screens.json'));
  for(const p of cases) for(const locale of ['', 'ar/']){
    const entry=fs.readFileSync('dist/'+locale+'work/'+p.slug+'/index.html','utf8');
    const all=[...Object.values(p.captures),...phones[p.slug]];
    if(!['arrow-crm','arrow-hr','unicare'].includes(p.slug)){
      assert.doesNotMatch(entry,/data-screenshot-light=/);
      continue;
    }
    for(const {image} of all){
      const pair=pairs[image];
      assert.ok(pair.light!==pair.dark && Object.values(pair).includes(image),image);
      for(const [mode,asset] of Object.entries(pair)){
        assert.ok(entry.includes('data-screenshot-'+mode+'="/assets/'+asset+'"'),asset);
        assert.equal(fs.readFileSync('dist/assets/'+asset).subarray(8,12).toString(),'WEBP');
      }
    }
  }
});
