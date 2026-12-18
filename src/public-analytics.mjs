// Only build-generated public content can opt into measurement. No contact,
// search, dynamic application routes, preview hosts, form events or 404s.
export function analyticsControl(path, arabic, allowed) {
  const copy = arabic ? {
    title:'خيارات إحصاءات الموقع', detail:'بإذنك، نستخدم Google Analytics لقياس زيارات الصفحات العامة فقط. يمكنك تغيير اختيارك في أي وقت.',
    allow:'السماح بالإحصاءات', deny:'عدم السماح بالإحصاءات', unset:'الإحصاءات متوقفة ما لم تسمح بها.', enabled:'سمحت بإحصاءات الموقع.', disabled:'إحصاءات الموقع متوقفة.'
  } : {
    title:'Analytics preferences', detail:'With your permission, Google Analytics measures visits to public pages only. You can change your choice at any time.',
    allow:'Allow analytics', deny:'Turn off analytics', unset:'Analytics is off unless you allow it.', enabled:'Analytics is allowed.', disabled:'Analytics is off.'
  };
  return '<div class="public-analytics narrow" data-arrow-analytics data-analytics-path="'+(allowed?path:'')+'" hidden><details><summary>'+copy.title+'</summary><p>'+copy.detail+'</p><div class="public-analytics-buttons"><button type="button" data-analytics-enable>'+copy.allow+'</button><button type="button" data-analytics-disable>'+copy.deny+'</button></div><p class="meta" data-analytics-status role="status" data-unset="'+copy.unset+'" data-enabled="'+copy.enabled+'" data-disabled="'+copy.disabled+'"></p></details></div><script src="/assets/public-analytics.js" defer></script>';
}

export const analyticsPrivacy = (arabic) => arabic
  ? '<section><h2>إحصاءات الموقع الاختيارية</h2><p>إذا سمحت بذلك، نستخدم Google Analytics لقياس زيارات صفحاتنا العامة. نرسل مسار الصفحة العامة دون معلومات الاستعلام أو الإحالة أو بيانات النماذج. قد يستخدم Google ملفات تعريف ارتباط للإحصاءات. لا نُفعّل بها الإعلانات أو قياس التفاعلات المحسّن. يمكنك تغيير اختيارك وإيقاف الإحصاءات من خيارات الإحصاءات أسفل الصفحة.</p></section>'
  : '<section><h2>Optional website analytics</h2><p>If you allow it, Google Analytics measures visits to our public content. We send the public page path without query parameters, referrer details or form contents. Google may use analytics cookies. We do not enable advertising or enhanced interaction measurement. You can change your choice and turn analytics off in the preferences below.</p></section>';
