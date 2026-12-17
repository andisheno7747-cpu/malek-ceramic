(function(){
  var $=function(s){return document.querySelector(s)};
  var fa=function(n){return Number(n).toLocaleString('fa-IR',{maximumFractionDigits:2})};
  var toEn=function(s){return String(s).replace(/[۰-۹]/g,function(d){return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)}).replace(/[٠-٩]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'.indexOf(d)}).replace(/[٫,\/]/g,'.')};

  // search + filter on the home page
  var q=$('#q'), grid=$('#grid');
  if(q&&grid){
    var f='all';
    var run=function(){
      var t=toEn(q.value.trim().toLowerCase()), n=0;
      grid.querySelectorAll('.card').forEach(function(c){
        var ok=(f==='all'||c.dataset.f===f||(' '+(c.dataset.c||'')+' ').indexOf(' '+f+' ')>-1)&&(!t||toEn(c.dataset.q.toLowerCase()).indexOf(t)>-1);
        c.hidden=!ok; if(ok)n++;
      });
      $('#empty').hidden=n>0;
    };
    q.addEventListener('input',run);
    var fb=document.querySelectorAll('.chips button,.cat');
    fb.forEach(function(b){
      b.addEventListener('click',function(){
        var on=!(b.classList.contains('cat')&&b.getAttribute('aria-pressed')==='true');
        fb.forEach(function(x){x.setAttribute('aria-pressed',on?x===b:x.dataset.f==='all')});
        f=on?b.dataset.f:'all'; run();
        if(b.classList.contains('cat'))grid.scrollIntoView({behavior:'smooth',block:'start'});
      });
    });
  }

  // calculator: boxes (area x 1.05 / m2 per box, rounded up) and/or cost (area x 1.05 x price)
  var calc=$('.calc');
  if(calc){
    var m2=parseFloat(calc.dataset.m2)||0, per=parseInt(calc.dataset.per,10)||0, price=parseFloat(calc.dataset.price)||0, inp=$('#area'), res=$('#res');
    var empty=res.textContent;
    inp.addEventListener('input',function(){
      var a=parseFloat(toEn(inp.value));
      if(!(a>0)){res.textContent=empty;return}
      var need=a*1.05, out='';
      if(m2){var boxes=Math.ceil(need/m2);need=boxes*m2;out+='<b>'+fa(boxes)+' کارتن</b><br>'+(per?fa(boxes*per)+' عدد کاشی · ':'')+fa(+need.toFixed(2))+' متر مربع<br>'}
      else{out+='حدود '+fa(+need.toFixed(2))+' متر مربع با احتساب برش<br>'}
      if(price){out+='<b>'+fa(Math.round(need*price/1000)*1000)+' تومان</b><br>'}
      res.innerHTML=out+'<small>حدودی است؛ قبل از خرید با ما هماهنگ کنید.</small>';
    });
  }

  // photo gallery on product pages
  document.querySelectorAll('.thumbs button').forEach(function(b){
    b.addEventListener('click',function(){
      $('#bigi').src=b.dataset.src; $('#bigl').href=b.dataset.src; $('#bigc').textContent=b.dataset.cap;
      document.querySelectorAll('.thumbs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    });
  });

  // share the product link
  var sh=$('#share');
  if(sh){
    sh.addEventListener('click',function(){
      var url=location.href.split('#')[0], title=sh.dataset.title, lb=document.querySelector('.lshare');
      if(lb){lb.querySelector('.lsend').click();return}
      if(navigator.share){navigator.share({text:title+'\n'+url}).catch(function(){});return}
      var done=function(){var t=document.createElement('div');t.className='toast';t.textContent='لینک کپی شد';document.body.appendChild(t);setTimeout(function(){t.remove()},2000)};
      if(navigator.clipboard){navigator.clipboard.writeText(url).then(done,function(){prompt('لینک:',url)})}else{prompt('لینک:',url)}
    });
  }
})();

// owner page: share card images (+ caption copied) to Telegram / Instagram via the phone's share sheet
(function(){
  var posts=document.querySelectorAll('.post'); if(!posts.length)return;
  var toast=function(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},3500)};
  var copy=function(txt){if(navigator.clipboard)return navigator.clipboard.writeText(txt);var a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();return Promise.resolve()};
  var ua=navigator.userAgent, iosOther=/iPhone|iPad/.test(ua)&&/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  posts.forEach(function(p){
    var files=[], txt=p.querySelector('textarea').value, urls=p.dataset.imgs.split(','), st=p.querySelector('.st'), done=0, bad=0;
    var F=function(n){return Number(n).toLocaleString('fa-IR')};
    var show=function(){st.textContent=bad?('⚠️ '+F(bad)+' عکس دانلود نشد؛ صفحه را دوباره باز کنید'):(done<urls.length?('در حال آماده کردن عکس‌ها… '+F(done)+' از '+F(urls.length)):('✅ '+F(urls.length)+' عکس آماده‌ی ارسال'));st.className='st'+(bad?' err':done===urls.length?' ok':'')};
    show();
    // fetch the images ahead of time so the share runs straight from the tap
    urls.forEach(function(url,i){fetch(url,{cache:'force-cache'}).then(function(r){if(!r.ok)throw 0;return r.blob()}).then(function(b){files[i]=new File([b],'malekceramic-'+(i+1)+'.jpg',{type:'image/jpeg'});done++;show()}).catch(function(){bad++;show()})});
    var cpb=p.querySelector('.copy'); if(cpb)cpb.addEventListener('click',function(){copy(txt).then(function(){toast('متن کپی شد')},function(){toast('کپی نشد؛ متن را نگه دارید و کپی کنید')})});
    var stx=p.querySelector('.sendtxt'); if(stx)stx.addEventListener('click',function(){if(navigator.share){navigator.share({text:txt}).catch(function(){})}else{copy(txt).then(function(){toast('پیام کپی شد؛ در کانال Paste کنید')})}});
    p.querySelector('.share').addEventListener('click',function(){
      if(!p.classList.contains('twostep'))copy(txt).catch(function(){});
      var fs=files.filter(Boolean);
      if(fs.length<urls.length){toast('عکس‌ها هنوز آماده نیستند؛ چند ثانیه صبر کنید');return}
      // images only: many apps drop the pictures when text is attached. The caption is on the clipboard.
      if(navigator.canShare&&navigator.canShare({files:fs})){
        navigator.share({files:fs}).then(function(){toast('اگر متن نیامد، در کادر توضیح نگه دارید و Paste بزنید')}).catch(function(err){if(err&&err.name!=='AbortError')toast('ارسال نشد: '+(err.message||err.name))});
      }else{
        p.querySelector('.save').hidden=false;
        toast(iosOther?'این مرورگر عکس نمی‌فرستد. همین صفحه را در Safari باز کنید.':'این مرورگر ارسال عکس ندارد. از «ذخیره همه عکس‌ها» استفاده کنید.');
      }
    });
    p.querySelector('.saveall').addEventListener('click',function(){p.querySelector('.save').hidden=false;p.querySelector('.save').scrollIntoView({behavior:'smooth'})});
  });
})();

// product page: share the LINK (no image files); the link preview shows the poster via og:image
(function(){
  var box=document.querySelector('.lshare'); if(!box)return;
  var url=box.dataset.url, text=box.dataset.text;
  var toast=function(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2500)};
  var copy=function(){var done=function(){toast('پیام و لینک کپی شد')};if(navigator.clipboard){navigator.clipboard.writeText(text).then(done,function(){prompt('متن:',text)})}else{prompt('متن:',text)}};
  box.querySelector('.lcopy').addEventListener('click',copy);
  box.querySelector('.lsend').addEventListener('click',function(){
    if(navigator.share){navigator.share({text:text}).catch(function(){});}else{copy()}
  });
})();
// Eitaa / Rubika have no reliable web share link: copy the full message, then the user pastes it in the app
(function(){
  var box=document.querySelector('.lshare'), b=box&&box.querySelector('.leitaa'); if(!b)return;
  b.addEventListener('click',function(){
    var t=box.dataset.text, msg='پیام کپی شد؛ ایتا را باز کنید، مخاطب را انتخاب کنید و Paste بزنید';
    var toast=function(m){var d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},4000)};
    if(navigator.clipboard){navigator.clipboard.writeText(t).then(function(){toast(msg)},function(){prompt('متن:',t)})}else{prompt('متن:',t)}
  });
})();

// ---- app: service worker (network first, always fresh), install page, install banner ----
(function(){
  var me=document.currentScript||document.querySelector('script[src*="app.js"]');
  var base=me?new URL('.',me.src).href:'/';
  if('serviceWorker' in navigator&&location.protocol==='https:'&&document.querySelector('link[rel=manifest]')){
    window.addEventListener('load',function(){navigator.serviceWorker.register(base+'sw.js').catch(function(){})});
  }
  var standalone=(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
  var ua=navigator.userAgent, ios=/iPhone|iPad|iPod/.test(ua), android=/Android/.test(ua), inApp=/SiteApp\//.test(ua);
  var deferred=null;
  window.addEventListener('beforeinstallprompt',function(ev){ev.preventDefault();deferred=ev;
    document.querySelectorAll('.pwa-install').forEach(function(b){b.hidden=false});
    document.querySelectorAll('.pwa-manual').forEach(function(p){p.hidden=true});});
  document.addEventListener('click',function(ev){
    var b=ev.target.closest&&ev.target.closest('.pwa-install'); if(!b||!deferred)return;
    deferred.prompt(); deferred.userChoice.finally(function(){deferred=null;b.hidden=true});
  });
  // install page
  var pg=document.querySelector('.apppg .appgrid');
  if(pg){
    if(standalone||inApp){document.querySelector('.appdone').hidden=false}
    if(ios){pg.insertBefore(document.getElementById('iphone'),pg.firstChild)}
    var cl=document.querySelector('.copylink');
    if(cl)cl.addEventListener('click',function(){var u=location.href.split('#')[0];
      var t=function(m){var d=document.createElement('div');d.className='toast';d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},3000)};
      if(navigator.clipboard){navigator.clipboard.writeText(u).then(function(){t('لینک کپی شد؛ در Safari بچسبانید')},function(){prompt('لینک:',u)})}else{prompt('لینک:',u)}});
  }
  // small dismissible banner on phones that don't have the app yet
  if(!pg&&!standalone&&!inApp&&(ios||android)&&document.querySelector('link[rel=manifest]')){
    try{if(localStorage.getItem('appbar')==='x')return}catch(e){}
    var bar=document.createElement('div');bar.className='appbar';
    bar.innerHTML='<img src="'+base+'icons/icon-192.png" alt=""><span>اپلیکیشن <b>'+(document.querySelector('meta[name=apple-mobile-web-app-title]')||{}).content+'</b> را روی گوشی نصب کنید</span><a href="'+base+'app.html">نصب</a><button aria-label="بستن">×</button>';
    bar.querySelector('button').addEventListener('click',function(){bar.remove();try{localStorage.setItem('appbar','x')}catch(e){}});
    setTimeout(function(){document.body.appendChild(bar)},2500);
  }
})();

// catalogue: 2 or 3 columns on phones (remembered)
(function(){
  var g=document.getElementById('grid'), v=document.querySelector('.views'); if(!g||!v)return;
  var set=function(n){g.classList.toggle('v3',n==='3');v.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===n)});try{localStorage.setItem('cols',n)}catch(e){}};
  try{var s=localStorage.getItem('cols');if(s)set(s)}catch(e){}
  v.addEventListener('click',function(ev){var b=ev.target.closest('button');if(b)set(b.dataset.v)});
})();
