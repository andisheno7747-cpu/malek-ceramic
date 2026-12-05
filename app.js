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

  // box calculator on product pages: area x 1.05 / m2 per box, rounded up
  var calc=$('.calc');
  if(calc){
    var m2=parseFloat(calc.dataset.m2), per=parseInt(calc.dataset.per,10)||0, inp=$('#area'), res=$('#res');
    inp.addEventListener('input',function(){
      var a=parseFloat(toEn(inp.value));
      if(!(a>0)){res.textContent='متراژ را وارد کنید تا تعداد کارتن (با ۵٪ اضافه برای برش) حساب شود.';return}
      var boxes=Math.ceil(a*1.05/m2);
      res.innerHTML='<b>'+fa(boxes)+' کارتن</b><br>'+(per?fa(boxes*per)+' عدد کاشی · ':'')+fa(+(boxes*m2).toFixed(2))+' متر مربع (حدودی؛ قبل از خرید با ما هماهنگ کنید)';
    });
  }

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
