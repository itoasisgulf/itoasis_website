/* Book a service: sends the request to /api/contact (lands as a lead in IT Oasis's Lead Hub), or opens WhatsApp with it. */
(function(){
  var f=document.getElementById('bookForm'); if(!f) return;
  var q=new URLSearchParams(location.search), sel=f.elements.service;
  if(q.get('service')){ for(var i=0;i<sel.options.length;i++){ if(sel.options[i].value===q.get('service')){ sel.selectedIndex=i; break; } } }
  var d=f.elements.date; try{ var t=new Date(); d.min=t.toISOString().slice(0,10); }catch(e){}
  function ar(){ return document.documentElement.lang==='ar'; }
  function txt(el){ return el ? el.textContent.trim() : ''; }
  // translate optgroup labels with the rest of the page
  function labels(){ f.querySelectorAll('optgroup[data-i18n-label]').forEach(function(g){ if(!g.dataset.en) g.dataset.en=g.label; var a=window.AR&&AR[g.dataset.i18nLabel]; g.label=ar()&&a?a:g.dataset.en; }); }
  labels(); new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  f.addEventListener('click',function(e){
    var b=e.target.closest('[data-via]'); if(!b) return; e.preventDefault();
    var name=f.elements.name.value.trim(), phone=f.elements.phone.value.trim(), err=f.querySelector('.bk__err');
    f.elements.name.classList.toggle('is-invalid',!name); f.elements.phone.classList.toggle('is-invalid',!phone);
    if(!name||!phone){ err.hidden=false; (name?f.elements.phone:f.elements.name).focus(); return; }
    err.hidden=true;
    var how=f.querySelector('input[name=how]:checked'), A=ar();
    var lines=[A?'مرحباً آي تي أويسس الخليج، أود حجز خدمة.':'Hello IT Oasis Gulf, I would like to book a service.','',
      (A?'الاسم: ':'Name: ')+name,(A?'الهاتف: ':'Phone: ')+phone];
    if(f.elements.email.value.trim()) lines.push((A?'البريد: ':'Email: ')+f.elements.email.value.trim());
    lines.push((A?'الخدمة: ':'Service: ')+txt(sel.options[sel.selectedIndex]));
    if(how) lines.push((A?'طريقة التواصل: ':'Meeting: ')+txt(how.parentNode.querySelector('span')));
    if(d.value) lines.push((A?'التاريخ: ':'Date: ')+d.value);
    lines.push((A?'الوقت: ':'Time: ')+txt(f.elements.time.options[f.elements.time.selectedIndex]));
    if(f.elements.msg.value.trim()) lines.push('',(A?'التفاصيل: ':'Details: ')+f.elements.msg.value.trim());
    var text=lines.join('\n');
    if(b.dataset.via==='wa'){ window.open('https://wa.me/'+f.dataset.wa+'?text='+encodeURIComponent(text),'_blank','noopener'); return; }
    var ok=f.querySelector('.bk__ok'), svc=txt(sel.options[sel.selectedIndex]);
    if(b.disabled) return; b.disabled=true; ok.hidden=false; ok.style.color=''; ok.textContent=A?'جارٍ الإرسال…':'Sending…';
    fetch('/api/contact',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({
      name:name, phone:phone, email:f.elements.email.value.trim(), interest:(A?'حجز: ':'Booking: ')+svc,
      message:lines.slice(2).join('\n'), lang:A?'ar':'en', landing:location.href, referrer:document.referrer})})
    .then(function(r){ if(!r.ok) throw new Error(r.status); return r.json().catch(function(){ return {}; }); })
    .then(function(){ ok.textContent=A?'شكراً، وصلنا طلبك. سنتصل بك لتأكيد الموعد.':'Thank you, we have your request. We will call you to confirm the time.'; f.querySelectorAll('input:not([type=radio]),textarea').forEach(function(i){ if(i.name!=='date') i.value=''; }); })
    .catch(function(){ ok.style.color='var(--red)'; ok.innerHTML=(A?'تعذّر الإرسال الآن. أرسله عبر واتساب أو اتصل على ':'We could not send it just now. Please send it on WhatsApp or call ')+'<a href="tel:+971552865557" dir="ltr">+971 55 286 5557</a>.'; })
    .then(function(){ b.disabled=false; });
  });
})();
