const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const script = readFileSync('dist/assets/public-analytics.js','utf8');
const origin = 'https://arrowsolutions-eg.com';
function fake({ href = origin + '/', path = '/', initial = null, cookies = '' } = {}) {
  const store = new Map(initial ? [['arrow-public-analytics-v1', initial]] : []);
  const el = () => ({dataset:{},attrs:{},event:{},setAttribute(k,v){this.attrs[k]=v;},addEventListener(k,v){this.event[k]=v;}});
  const [on, off, status, details] = [el(),el(),el(),el()];
  const children = {'[data-analytics-status]':status,'[data-analytics-enable]':on,'[data-analytics-disable]':off,details};
  const controls = {hidden:true,dataset:{analyticsPath:path},querySelector:s=>children[s]};
  const loads = [], removedCookies = [], listeners = {};
  const document = {querySelector:()=>controls, createElement:()=>({}),head:{append:el=>loads.push(el)},
    get cookie(){return cookies},set cookie(value){removedCookies.push(value)}};
  const win = {};
  runInNewContext(script,{location:new URL(href),document,window:win,addEventListener:(k,v)=>listeners[k]=v,
    localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}});
  const rows = () => JSON.parse(JSON.stringify((win.dataLayer??[]).map(x=>Array.from(x))));
  return {store, on, off, status, details, controls, loads, removedCookies, win, listeners, rows};
}

test('initially off, explicit scoped page view only after affirmative opt-in', () => {
  const s = fake({href:origin+'/ar/work/arrow-crm/',path:'/ar/work/arrow-crm/'});
  assert.equal(s.controls.hidden,false);
  assert.equal(s.loads.length,0);
  assert.equal(s.win.dataLayer,undefined);
  s.on.event.click();
  assert.equal(s.loads.length,1);
  assert.equal(s.loads[0].referrerPolicy,'no-referrer');
  assert.equal(s.loads[0].src,'https://www.googletagmanager.com/gtag/js?id=G-Y5G6MC1ZS7');
  const [consent,,config,event] = s.rows();
  assert.deepEqual(consent.slice(1),['default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}]);
  assert.equal(config[2].send_page_view,false);
  assert.equal(config[2].allow_google_signals,false);
  assert.deepEqual(event,['event','page_view',{
    page_location:origin+'/ar/work/arrow-crm/',page_referrer:'',page_title:'Arrow Solutions',send_to:'G-Y5G6MC1ZS7'
  }]);
  s.on.event.click();
  assert.equal(s.loads.length,1);
  assert.equal(s.rows().filter(x=>x[0]==='event').length,1);
});

test('host, path and query exclusions hold even with stored permission', () => {
  for(const [href,path] of [[origin+'/?email=fake@example.com','/'],[origin+'/?','/'],[origin+'/#secret','/'],
    [origin+'/privacy/',''],[origin+'/contact/','/'],[origin+'/portal/','/'],['http://arrowsolutions-eg.com/','/'],
    ['https://preview.arrowsolutions-eg.com/','/']]){
    const s=fake({href,path,initial:'yes'});assert.equal(s.loads.length,0,href);
  }
});

test('withdrawal turns tag off, clears only our cookies, disables future opt-in until navigation', () => {
  const s=fake({initial:'yes',cookies:'arrow_public_ga=test; arrow_public_ga_ABC=test; session=do-not-touch'});
  s.off.event.click();
  assert.equal(s.win['ga-disable-G-Y5G6MC1ZS7'],true);
  assert.equal(s.store.get('arrow-public-analytics-v1'),'no');
  assert.deepEqual(s.removedCookies,[
    'arrow_public_ga=; Max-Age=0; Path=/; Secure; SameSite=Lax',
    'arrow_public_ga_ABC=; Max-Age=0; Path=/; Secure; SameSite=Lax'
  ]);
  assert.equal(fake({initial:'no'}).loads.length,0);
  s.on.event.click();
  assert.equal(s.win['ga-disable-G-Y5G6MC1ZS7'],true);
  assert.equal(s.loads.length,1);
});

test('preference changes from another tab withdraw permission without initiating tracking', () => {
  const s=fake();
  s.listeners.storage({key:'arrow-public-analytics-v1',newValue:'yes'});
  assert.equal(s.loads.length,0);
  const active=fake({initial:'yes'});
  active.listeners.storage({key:'arrow-public-analytics-v1',newValue:'no'});
  assert.equal(active.win['ga-disable-G-Y5G6MC1ZS7'],true);
});
