const DESTINATION = 'info@arrowsolutions-eg.com';
const allowedOrigins = new Set(['https://arrowsolutions-eg.com','https://www.arrowsolutions-eg.com','https://arrow-solutions.vercel.app']);
const html = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const oneLine = s => typeof s === 'string' ? s.trim().replace(/\s+/g,' ') : '';
function formData(body) {
  const name = oneLine(body.name), email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = oneLine(body.phone), service = oneLine(body.service);
  const message = typeof body.message === 'string' ? body.message.trim() : '';
  if (!name || name.length > 100 || !/^[^\s@<>(),:;"\\]+@[^\s@<>(),:;"\\]+\.[a-z]{2,}$/i.test(email) ||
      email.length > 180 || phone.length > 35 || service.length > 100 || message.length < 10 || message.length > 4000) return null;
  return {name,email,phone,service,message};
}
function messageTemplate(d) {
  const rows = [['Name',d.name],['Email',d.email],['Phone',d.phone],['Service',d.service]].filter(([,v]) => v);
  const text = ['Arrow Solutions | Together we can','New website enquiry','',...rows.map(([k,v])=>k+': '+v),'',d.message].join('\n');
  const body = rows.map(([k,v])=>'<tr><th scope="row" align="left" style="padding:9px 12px;border-bottom:1px solid #eae3ff;color:#625c73;font-size:13px">'+html(k)+'</th><td style="padding:9px 12px;border-bottom:1px solid #eae3ff;overflow-wrap:anywhere">'+html(v)+'</td></tr>').join('');
  return {text,html:'<!doctype html><html lang="en"><body style="margin:0;background:#f9f7ff;color:#141025;font-family:Arial,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f9f7ff"><tr><td align="center" style="padding:28px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:white"><tr><td style="background:#141025;padding:25px 28px;color:white"><img src="https://arrowsolutions-eg.com/assets/icon-180.png" width="38" height="38" alt="" style="vertical-align:middle;margin-right:9px"><strong style="font-size:23px">Arrow Solutions</strong><p style="color:#beaaff;margin:8px 0 0">Together we can</p></td></tr><tr><td style="padding:28px"><h1 style="font-size:25px;margin:0 0 13px">New website enquiry</h1><p style="line-height:1.5">A visitor sent this message from the Arrow Solutions contact page. Reply directly to respond.</p><table width="100%" cellspacing="0" cellpadding="0" style="background:#f9f7ff;border-collapse:collapse">'+body+'</table><h2 style="font-size:17px;margin:24px 0 8px">Message</h2><p style="line-height:1.6;overflow-wrap:anywhere">'+html(d.message).replace(/\r?\n/g,'<br>')+'</p></td></tr><tr><td style="background:#eae3ff;color:#141025;padding:16px 28px;font-size:13px">Arrow Solutions · Heliopolis, Cairo, Egypt</td></tr></table></td></tr></table></body></html>'};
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
    const result=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:ARROW_CONTACT_FROM,to:[DESTINATION],reply_to:fields.email,subject:'New Arrow Solutions website enquiry',...messageTemplate(fields)}),signal:AbortSignal.timeout(9000)});
    if(!result.ok) return send(502,{error:'The mail service could not accept this enquiry. Please try again or call us.'});
    const resultData=await result.json();
    if(!resultData.id) return send(502,{error:'The mail service could not confirm submission.'});
    return send(202,{accepted:true});
  }catch{return send(502,{error:'Unable to confirm submission. Please try again or call us.'});}
}
module.exports=handler;
