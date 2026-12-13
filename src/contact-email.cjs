const ORIGIN='https://arrowsolutions-eg.com';
const DESTINATION='info@arrowsolutions-eg.com';
const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const social=[['Facebook','f'],['Instagram','◎'],['X','X'],['LinkedIn','in']];
const copy={
 en:{lang:'en',dir:'ltr',slogan:'Together we can',office:'Heliopolis, Cairo, Egypt',social:'Social profiles · links coming soon',rights:'All rights reserved.',privacy:'Privacy notice',website:'Visit the website',received:'We received your enquiry',thanks:'Thanks for reaching out to Arrow Solutions. Your enquiry is with our team. We’ll review it and reply to this email address.',contact:'If you need to add anything, just reply to this email.',subject:'We received your Arrow Solutions enquiry'},
 ar:{lang:'ar',dir:'rtl',slogan:'معًا نستطيع',office:'مصر الجديدة، القاهرة، مصر',social:'حسابات التواصل الاجتماعي · الروابط قريبًا',rights:'جميع الحقوق محفوظة.',privacy:'إشعار الخصوصية',website:'زيارة الموقع',received:'استلمنا استفسارك',thanks:'شكرًا لتواصلك مع Arrow Solutions. وصل استفسارك إلى فريقنا وسنراجعه ونردّ على عنوان البريد الإلكتروني هذا.',contact:'إذا أردت إضافة أي تفاصيل، يمكنك الردّ على هذه الرسالة.',subject:'استلمنا استفسارك لدى Arrow Solutions'}
};
const localeFor=ref=>{
 try{const u=new URL(ref);return (u.origin===ORIGIN||u.origin==='https://www.arrowsolutions-eg.com'||u.origin==='https://arrow-solutions.vercel.app')&&u.pathname==='/ar/contact/'?'ar':'en';}catch{return'en';}
};
function layout(title,preheader,body,language='en'){
 const l=copy[language];
 const base=ORIGIN+(language==='ar'?'/ar':'');
 const icons=social.map(([name,mark])=>'<td style="padding:5px 3px 0"><span role="img" aria-label="'+esc(name)+'" title="'+esc(name)+'" style="display:inline-block;width:31px;line-height:31px;text-align:center;border-radius:50%;border:1px solid #68598a;color:#eadfff;font-family:Arial,sans-serif;font-size:15px;font-weight:bold">'+mark+'</span></td>').join('');
 return '<!doctype html><html lang="'+l.lang+'" dir="'+l.dir+'"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title></head>'+
 '<body style="margin:0;padding:0;background:#f4f0fc;color:#141025;font-family:Arial,sans-serif"><div style="display:none;max-height:0;overflow:hidden;mso-hide:all">'+esc(preheader)+'</div>'+
 '<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#f4f0fc"><tr><td align="center" style="padding:24px 12px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;background:#ffffff;border:1px solid #ded7ed;border-radius:14px;overflow:hidden">'+
 '<tr><td bgcolor="#beaaff" height="5" style="font-size:0;line-height:0">&nbsp;</td></tr>'+
 '<tr><td bgcolor="#141025" style="background:#141025;background-image:linear-gradient(115deg,#141025 30%,#38266a);padding:24px 26px;color:#ffffff">'+
 '<table role="presentation" dir="ltr" cellspacing="0" cellpadding="0"><tr><td width="58" valign="middle"><img src="'+ORIGIN+'/assets/icon-180.png" width="48" height="48" alt="" style="display:block;border:0;border-radius:11px"></td>'+
 '<td><strong style="display:block;color:#ffffff;font-size:24px;line-height:1.15">Arrow Solutions</strong><span style="color:#beaaff;font-size:13px;line-height:1.55">'+l.slogan+'</span></td></tr></table>'+
 '<p style="margin:18px 0 0;color:#beaaff;font-size:12px;font-weight:bold;letter-spacing:1px">'+(language==='ar'?'رسائل الموقع':'WEBSITE CORRESPONDENCE')+'</p>'+
 '<h1 style="color:#ffffff;font-size:29px;line-height:1.16;margin:7px 0 0">'+esc(title)+'</h1></td></tr>'+
 '<tr><td style="padding:24px 26px;background:#ffffff">'+body+'</td></tr>'+
 '<tr><td bgcolor="#211733" style="padding:22px 26px;color:#eae3ff"><strong style="color:#ffffff;font-size:15px">Arrow Solutions</strong><p style="margin:6px 0;color:#d4c8ee;font-size:13px;line-height:1.5">'+l.office+'</p>'+
 '<p style="margin:10px 0;color:#d4c8ee;font-size:12px"><a href="'+base+'/" style="color:#e7daff">'+l.website+'</a>&nbsp; · &nbsp;<a href="'+base+'/privacy/" style="color:#e7daff">'+l.privacy+'</a>&nbsp; · &nbsp;<a href="mailto:'+DESTINATION+'" style="color:#e7daff">'+DESTINATION+'</a></p>'+
 '<p style="margin:12px 0 0;font-size:11px;color:#d4c8ee">'+l.social+'</p><table role="presentation" cellspacing="0" cellpadding="0" dir="ltr"><tr>'+icons+'</tr></table>'+
 '<p style="margin:14px 0 0;color:#d4c8ee;font-size:11px">© '+new Date().getUTCFullYear()+' Arrow Solutions. '+l.rights+'</p></td></tr></table></td></tr></table></body></html>';
}
function enquiryTemplate(d){
 const title='New website enquiry';
 const rows=[['Name',d.name],['Email',d.email],['Phone',d.phone],['Service',d.service]].filter(([,v])=>v);
 const details=rows.map(([k,v])=>'<tr><th scope="row" align="left" style="padding:10px 12px;border-bottom:1px solid #ded7ed;color:#625c73;font-size:13px">'+esc(k)+'</th><td style="padding:10px 12px;border-bottom:1px solid #ded7ed;overflow-wrap:anywhere;word-break:break-word">'+esc(v)+'</td></tr>').join('');
 const comment='<p style="margin:0 0 16px;line-height:1.6">A visitor sent this enquiry through the Arrow Solutions website. Reply directly to respond.</p><table width="100%" cellspacing="0" cellpadding="0" style="background:#f9f7ff;border-collapse:collapse">'+details+'</table><h2 style="font-size:17px;margin:22px 0 6px">Message</h2><p style="line-height:1.6;overflow-wrap:anywhere;word-break:break-word;margin:0">'+esc(d.message).replace(/\r?\n/g,'<br>')+'</p>';
 const text=['Arrow Solutions | Together we can',title,'',...rows.map(([k,v])=>k+': '+v),'',d.message,'',ORIGIN].join('\n');
 return {subject:'New Arrow Solutions website enquiry',text,html:layout(title,'A new note from the Arrow Solutions contact form.',comment)};
}
function confirmationTemplate(language='en'){
 const l=copy[language];
 const letter='<p style="margin:0 0 12px;line-height:1.6">'+l.thanks+'</p><p style="margin:0;line-height:1.6">'+l.contact+'</p>';
 return {subject:l.subject,text:['Arrow Solutions | '+l.slogan,l.received,'',l.thanks,'',l.contact,'',ORIGIN].join('\n'),html:layout(l.received,l.thanks,letter,language)};
}
module.exports={enquiryTemplate,confirmationTemplate,localeFor};
