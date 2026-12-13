const { createHmac }=require('node:crypto');
const {enquiryTemplate,confirmationTemplate,localeFor}=require('../src/contact-email.cjs');
const DESTINATION = 'info@arrowsolutions-eg.com';
const allowedOrigins = new Set(['https://arrowsolutions-eg.com','https://www.arrowsolutions-eg.com','https://arrow-solutions.vercel.app']);
const oneLine = s => typeof s === 'string' ? s.trim().replace(/\s+/g,' ') : '';
function formData(body) {
  const name = oneLine(body.name), email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = oneLine(body.phone), service = oneLine(body.service);
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!name || name.length > 100 || !/^[^\s@<>(),:;"\\]+@[^\s@<>(),:;"\\]+\.[a-z]{2,}$/i.test(email) ||
      email.length > 180 || phone.length > 35 || service.length > 100 || message.length < 10 || message.length > 4000) return null;
  return {name,email,phone,service,message};
}
// Bounded in-instance suppression supplements (does not replace) Turnstile.
const recipientLimit=new Map(), maxRecipients=2048, confirmationWindow=60*60*1000;
const digest=(secret,value)=>createHmac('sha256',secret).update(value).digest('hex');
function allowConfirmation(email,secret,now){
  if(recipientLimit.size>=maxRecipients)for(const [key,row] of recipientLimit)if(row.until<=now)recipientLimit.delete(key);
  const identity=digest(secret,email.toLowerCase());
  let row=recipientLimit.get(identity);
  if(!row||row.until<=now){
    if(recipientLimit.size>=maxRecipients&&!row)return false;
    row={until:now+confirmationWindow,count:0};
    recipientLimit.set(identity,row);
  }
  if(row.count>=3)return false;
  row.count++;return true;
}
async function deliver(apiKey,idempotencyKey,payload,timeout){
  const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{
    Authorization:'Bearer '+apiKey,'Content-Type':'application/json','Idempotency-Key':idempotencyKey
  },body:JSON.stringify(payload),signal:AbortSignal.timeout(timeout)});
  if(!result.ok)return false;
  const data=await result.json();
  return typeof data.id==='string'&&Boolean(data.id);
}
async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  res.setHeader('X-Robots-Tag','noindex');
  const send=(status,data)=>res.status(status).json(data);
  const {RESEND_API_KEY,ARROW_CONTACT_FROM,TURNSTILE_SITE_KEY,TURNSTILE_SECRET_KEY}=process.env;
  const ready=process.env.ARROW_CONTACT_LIVE==='1' && Boolean(RESEND_API_KEY && ARROW_CONTACT_FROM && TURNSTILE_SITE_KEY && TURNSTILE_SECRET_KEY);
  if(req.method==='GET') return send(200,ready?{enabled:true,siteKey:TURNSTILE_SITE_KEY}:{enabled:false});
  if(req.method!=='POST'){res.setHeader('Allow','GET, POST');return send(405,{error:'Method not allowed.'});}
  if(!allowedOrigins.has(req.headers.origin)) return send(403,{error:'Open the Arrow contact page to send a message.'});
  if(!ready) return send(503,{error:'Online enquiries are not enabled yet.'});
  if(!String(req.headers['content-type']||'').startsWith('application/json')) return send(415,{error:'Unsupported request.'});
  if(Number(req.headers['content-length']||0)>16384) return send(413,{error:'Message is too long.'});
  let data=req.body;
  if(typeof data==='string') {if(data.length>16384)return send(413,{error:'Message is too long.'});try{data=JSON.parse(data);}catch{return send(400,{error:'Invalid request.'});}}
  if(!data || typeof data!=='object' || Array.isArray(data)) return send(400,{error:'Invalid request.'});
  const fields=formData(data); if(!fields) return send(400,{error:'Check your name, email and message.'});
  const token=typeof data.token==='string'?data.token:'';
  if(!token || token.length>2048 || data.website) return send(400,{error:'Please complete the verification and try again.'});
  try{
    const security=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:new URLSearchParams({secret:TURNSTILE_SECRET_KEY,response:token}),signal:AbortSignal.timeout(7000)});
    if(!security.ok) return send(502,{error:'Verification is temporarily unavailable. Please try again.'});
    const verified=await security.json();
    if(!verified.success || verified.action!=='arrow-contact' || verified.hostname!==new URL(req.headers.origin).hostname) return send(400,{error:'Verification expired or failed. Please try again.'});
    // Deduplicate identical form retries with fresh Turnstile tokens, using separate keys for both emails.
    const now=Date.now(),language=localeFor(req.headers.referer);
    const key=digest(RESEND_API_KEY,JSON.stringify([Math.floor(now/900000),language,fields]));
    if(!await deliver(RESEND_API_KEY,'arrow-enquiry-'+key,{from:ARROW_CONTACT_FROM,to:[DESTINATION],reply_to:fields.email,...enquiryTemplate(fields)},9000))
      return send(502,{error:'The mail service could not confirm submission. Please try again or call us.'});
    let confirmationAccepted=false;
    if(fields.email.toLowerCase()!==DESTINATION && allowConfirmation(fields.email,RESEND_API_KEY,now)){
      try{
        confirmationAccepted=await deliver(RESEND_API_KEY,'arrow-confirmation-'+key,{from:ARROW_CONTACT_FROM,to:[fields.email],reply_to:DESTINATION,...confirmationTemplate(language)},5000);
      }catch{ /* Do not reflect customer addresses or provider errors. */ }
    }
    // An accepted enquiry must not become a failure or trigger resubmission if the confirmation fails.
    return send(202,{accepted:true,confirmationAccepted});
  }catch{return send(502,{error:'Unable to confirm submission. Please try again or call us.'});}
}
module.exports=handler;
