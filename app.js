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
        var ok=(f==='all'||c.dataset.f===f)&&(!t||toEn(c.dataset.q.toLowerCase()).indexOf(t)>-1);
        c.hidden=!ok; if(ok)n++;
      });
      $('#empty').hidden=n>0;
    };
    q.addEventListener('input',run);
    document.querySelectorAll('.chips button').forEach(function(b){
      b.addEventListener('click',function(){
        document.querySelectorAll('.chips button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
        f=b.dataset.f; run();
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
      var url=location.href.split('#')[0], title=sh.dataset.title;
      if(navigator.share){navigator.share({title:title,text:title,url:url}).catch(function(){});return}
      var done=function(){var t=document.createElement('div');t.className='toast';t.textContent='لینک کپی شد';document.body.appendChild(t);setTimeout(function(){t.remove()},2000)};
      if(navigator.clipboard){navigator.clipboard.writeText(url).then(done,function(){prompt('لینک:',url)})}else{prompt('لینک:',url)}
    });
  }
})();

// owner page: share card image + caption to Telegram / Instagram via the phone's share sheet
(function(){
  var posts=document.querySelectorAll('.post'); if(!posts.length)return;
  var toast=function(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove()},2200)};
  var copy=function(txt){if(navigator.clipboard)return navigator.clipboard.writeText(txt);var a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();return Promise.resolve()};
  posts.forEach(function(p){
    var files=[], txt=p.querySelector('textarea').value, urls=p.dataset.imgs.split(',');
    // fetch the images ahead of time so the share runs straight from the tap
    urls.forEach(function(url,i){fetch(url).then(function(r){return r.blob()}).then(function(b){files[i]=new File([b],url.split('/').pop(),{type:b.type||'image/jpeg'})}).catch(function(){})});
    p.querySelector('.copy').addEventListener('click',function(){copy(txt).then(function(){toast('متن کپی شد')},function(){toast('کپی نشد؛ متن را نگه دارید و کپی کنید')})});
    p.querySelector('.share').addEventListener('click',function(){
      copy(txt).catch(function(){});
      var fs=files.filter(Boolean);
      if(fs.length&&navigator.canShare&&navigator.canShare({files:fs})){
        navigator.share({files:fs,text:txt}).catch(function(){});
      }else if(navigator.share){navigator.share({text:txt}).catch(function(){})}
      else{toast('این گوشی ارسال مستقیم ندارد؛ عکس را ذخیره و متن را کپی کنید')}
    });
  });
})();
