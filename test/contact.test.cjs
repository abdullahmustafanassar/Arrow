const test=require('node:test');
const assert=require('node:assert/strict');
const handler=require('../api/contact.js');
const origin='https://arrowsolutions-eg.com';
const body={name:'Test <visitor>',email:'visitor@example.com',phone:'+201234567890',service:'Web applications',message:'Hello <b>Arrow</b>\nPlease get in touch.',token:'test-only'};
const run=async(method,values=body,from=origin)=>{
 let status,data;const res={setHeader(){},status(n){status=n;return this;},json(p){data=p;}};
 await handler({method,body:values,headers:{origin:from,'content-type':'application/json'}},res);
 return {status,data};
};
test('fails closed when mail or anti-spam configuration is missing',async()=>{
 for(const k of ['ARROW_CONTACT_LIVE','RESEND_API_KEY','ARROW_CONTACT_FROM','TURNSTILE_SITE_KEY','TURNSTILE_SECRET_KEY'])delete process.env[k];
 const out=await run('GET');
 assert.deepEqual(out,{status:200,data:{enabled:false}});
 assert.equal((await run('POST')).status,503);
});
test('validates form, checks verification, and sends branded email with a fixed recipient',async()=>{
 Object.assign(process.env,{RESEND_API_KEY:'mock-only',ARROW_CONTACT_FROM:'Arrow Solutions <forms@example.com>',TURNSTILE_SITE_KEY:'site-visible',TURNSTILE_SECRET_KEY:'mock-only'});
 assert.deepEqual((await run('GET')).data,{enabled:false});
 process.env.ARROW_CONTACT_LIVE='1';
 assert.deepEqual((await run('GET')).data,{enabled:true,siteKey:'site-visible'});
 const saved=global.fetch;
 let calls=0,payload;
 global.fetch=async(url,config)=>{
   calls++;
   if(url.includes('siteverify'))return {ok:true,json:async()=>({success:true,action:'arrow-contact',hostname:'arrowsolutions-eg.com'})};
   assert.equal(url,'https://api.resend.com/emails');
   payload=JSON.parse(config.body);
   return {ok:true,json:async()=>({id:'mock-test-acceptance'})};
 };
 try{
   assert.equal((await run('POST',body,'https://not-arrow.example')).status,403);
   assert.equal((await run('POST',{...body,email:'bad email'})).status,400);
   assert.equal((await run('POST',{...body,website:'filled'})).status,400);
   assert.equal(calls,0);
   assert.equal((await run('POST',{...body,to:'wrong@example.com'})).status,202);
   assert.equal(calls,2);
   assert.deepEqual(payload.to,['info@arrowsolutions-eg.com']);
   assert.equal(payload.reply_to,'visitor@example.com');
   assert.match(payload.html,/Together we can/);
   assert.match(payload.html,/&lt;b&gt;Arrow&lt;\/b&gt;/);
   assert.doesNotMatch(payload.html,/<b>Arrow<\/b>/);
 }finally{global.fetch=saved;}
});
