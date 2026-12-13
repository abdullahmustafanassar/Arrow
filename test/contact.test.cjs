const test=require('node:test');
const assert=require('node:assert/strict');
const handler=require('../api/contact.js');
const origin='https://arrowsolutions-eg.com';
const body={name:'Test <visitor>',email:'visitor@example.com',phone:'+201234567890',service:'Web applications',message:'Hello <b>Arrow</b>\nPlease get in touch.',token:'test-only'};
const run=async(method,values=body,from=origin,referer)=>{
 let status,data;const res={setHeader(){},status(n){status=n;return this;},json(p){data=p;}};
 await handler({method,body:values,headers:{origin:from,'content-type':'application/json',referer}},res);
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
 let calls=0; const payloads=[];
 global.fetch=async(url,config)=>{
   calls++;
   if(url.includes('siteverify'))return {ok:true,json:async()=>({success:true,action:'arrow-contact',hostname:'arrowsolutions-eg.com'})};
   assert.equal(url,'https://api.resend.com/emails');
   payloads.push({body:JSON.parse(config.body),key:config.headers['Idempotency-Key']});
   return {ok:true,json:async()=>({id:'mock-test-acceptance'})};
 };
 try{
   assert.equal((await run('POST',body,'https://not-arrow.example')).status,403);
   assert.equal((await run('POST',{...body,email:'bad email'})).status,400);
   assert.equal((await run('POST',{...body,website:'filled'})).status,400);
   assert.equal(calls,0);
   assert.equal((await run('POST',{...body,to:'wrong@example.com'})).status,202);
   assert.equal(calls,3);
   const [inbound,ack]=payloads,payload=inbound.body;
   assert.deepEqual(payload.to,['info@arrowsolutions-eg.com']);
   assert.equal(payload.reply_to,'visitor@example.com');
   assert.match(payload.html,/alt="Arrow Solutions — Together we can"/);
   assert.match(payload.html,/<h1[^>]*>New website enquiry<\/h1>/);
   assert.match(payload.html,/&lt;b&gt;Arrow&lt;\/b&gt;/);
   assert.doesNotMatch(payload.html,/<b>Arrow<\/b>/);
   assert.match(payload.html,/Facebook/);
   assert.match(payload.html,/LinkedIn/);
   assert.match(payload.html,/© .* Arrow Solutions/);
   assert.match(payload.html,/https:\/\/arrowsolutions-eg.com\/assets\/arrow-email-banner\.jpg/);
   assert.deepEqual(ack.body.to,['visitor@example.com']);
   assert.equal(ack.body.reply_to,'info@arrowsolutions-eg.com');
   assert.match(ack.body.subject,/received/);
   assert.match(ack.body.html,/assets\/arrow-email-banner\.jpg/);
   assert.match(ack.body.html,/<h1[^>]*>We received your enquiry<\/h1>/);
   assert.doesNotMatch(ack.body.text,/Test|Please get in touch|201234567890|Web applications/);
   assert.doesNotMatch(ack.body.html,/Please get in touch/);
   assert.ok(inbound.key.startsWith('arrow-enquiry-'));
   assert.ok(ack.key.startsWith('arrow-confirmation-'));
   assert.notEqual(inbound.key,ack.key);
 }finally{global.fetch=saved;}
});

test('does not promise confirmation or re-send to the team when its customer email fails',async()=>{
 const saved=global.fetch, deliveries=[];
 const frozen=Date.now; Date.now=()=>1_797_164_000_000;
 const row={...body,email:'repeat@example.com'};
 global.fetch=async(url,config)=>{
  if(url.includes('siteverify'))return {ok:true,json:async()=>({success:true,action:'arrow-contact',hostname:'arrowsolutions-eg.com'})};
  deliveries.push([config.headers['Idempotency-Key'],JSON.parse(config.body)]);
  if(deliveries.at(-1)[1].to[0]===row.email)return {ok:false};
  return {ok:true,json:async()=>({id:'mail-accepted'})};
 };
 try{
  for(let i=0;i<4;i++){
   const result=await run('POST',{...row,token:'mock-'+i});
   assert.deepEqual(result,{status:202,data:{accepted:true,confirmationAccepted:false}});
  }
  const enquiries=deliveries.filter(([,p])=>p.to[0]==='info@arrowsolutions-eg.com');
  assert.equal(new Set(enquiries.map(([id])=>id)).size,1);
  const acknowledgements=deliveries.filter(([,p])=>p.to[0]===row.email);
  assert.equal(acknowledgements.length,3);
  assert.equal(new Set(acknowledgements.map(([id])=>id)).size,1);
 }finally{global.fetch=saved;Date.now=frozen;}
});
test('uses Arabic confirmation on Arabic form and sends none for rejected internal delivery',async()=>{
 const saved=global.fetch, deliveries=[];
 let reject=true;
 global.fetch=async(url,config)=>{
  if(url.includes('siteverify'))return {ok:true,json:async()=>({success:true,action:'arrow-contact',hostname:'arrowsolutions-eg.com'})};
  deliveries.push(JSON.parse(config.body));
  if(reject)return {ok:false};
  return {ok:true,json:async()=>({id:'accepted'})};
 };
 try{
  const row={...body,email:'arabic@example.com'},referer=origin+'/ar/contact/';
  assert.equal((await run('POST',row,origin,referer)).status,502);
  assert.equal(deliveries.length,1);
  reject=false;
  const result=await run('POST',row,origin,referer);
  assert.equal(result.data.confirmationAccepted,true);
  assert.equal(deliveries.length,3);
  assert.match(deliveries.at(-1).html,/<html lang="ar" dir="rtl">/);
  assert.match(deliveries.at(-1).text,/استلمنا استفسارك/);
 }finally{global.fetch=saved;}
});
