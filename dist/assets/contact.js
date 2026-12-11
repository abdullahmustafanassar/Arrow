(() => {
  const form=document.querySelector('#enquiry-form');
  if(!form) return;
  const ar=document.documentElement.lang==='ar';
  const copy={
    disabled:'الاستفسارات عبر الإنترنت غير مفعّلة بعد. يرجى الاتصال بنا مباشرةً.',
    loadError:'تعذّر تحميل التحقق. يرجى المحاولة مرة أخرى أو الاتصال بنا.',
    callError:'تعذّر تحميل التحقق. يرجى الاتصال بنا مباشرةً.',
    unavailable:'الاستفسارات عبر الإنترنت غير متاحة الآن. يرجى الاتصال بنا مباشرةً.',
    submitting:'جارٍ إرسال استفسارك…',
    accepted:'تم قبول استفسارك للإرسال عبر البريد الإلكتروني.',
    failed:'تعذّر إرسال الاستفسار. يرجى المحاولة مرة أخرى أو الاتصال بنا.',
    uncertain:'تعذّر تأكيد الإرسال. يرجى المحاولة مرة أخرى أو الاتصال بنا.'
  };
  const show=(key,en)=>{status.textContent=ar?copy[key]:en;};
  const btn=form.querySelector('button[type="submit"]');
  const status=document.querySelector('#enquiry-status');
  let widget, token='', sending=false;
  const sync=()=>{btn.disabled=!token||sending;};
  fetch('/api/contact',{headers:{Accept:'application/json'}}).then(async response=>{
    if(!response.ok) throw new Error();
    const config=await response.json();
    if(!config.enabled){show('disabled','Online enquiries aren’t enabled yet. Please call us directly.');return;}
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async=true;
    script.onload=()=>{
      status.textContent='';
      widget=window.turnstile.render('#enquiry-challenge',{sitekey:config.siteKey,action:'arrow-contact',language:ar?'ar':'en',
        callback:value=>{token=value;sync();},
        'expired-callback':()=>{token='';sync();},
        'error-callback':()=>{token='';sync();show('loadError','Verification could not load. Please try again or call us.');}
      });
    };
    script.onerror=()=>{show('callError','Verification could not load. Please call us directly.');};
    document.head.append(script);
  }).catch(()=>{show('unavailable','Online enquiries aren’t available right now. Please call us directly.');});
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(sending||!token||!form.reportValidity())return;
    sending=true;sync();show('submitting','Submitting your enquiry…');
    try{
      const response=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(new FormData(form)),token})});
      const result=await response.json();
      if(response.ok&&result.accepted){form.reset();show('accepted','Your enquiry was accepted for email delivery.');}
      else show('failed',result.error||'Unable to submit. Please try again or call us.');
    }catch{show('uncertain','Unable to confirm submission. Please try again or call us.');}
    finally{sending=false;token='';sync();if(widget!==undefined)window.turnstile.reset(widget);}
  });
})();
