(function(){
  function init(){
    document.querySelectorAll('[data-rv1-gallery]:not([data-on])').forEach(function(g){
      g.dataset.on='1';
      var t=g.querySelector('[data-rv1-track]'),b=[].slice.call(g.querySelectorAll('[data-rv1-thumb]'));
      function mark(){var n=Math.round(t.scrollLeft/t.clientWidth);b.forEach(function(x,i){x.setAttribute('aria-current',i===n)})}
      b.forEach(function(x,i){x.addEventListener('click',function(){t.scrollTo({left:i*t.clientWidth,behavior:'smooth'})})});
      t.addEventListener('scroll',function(){requestAnimationFrame(mark)},{passive:true});
    });
    var f=document.querySelector('[data-rv1-form]');
    var v=f&&f.querySelector('[data-rv1-variant]');
    if(v&&!v.dataset.on){v.dataset.on='1';v.addEventListener('change',function(){
      var o=v.selectedOptions[0];
      document.querySelectorAll('[data-rv1-price]').forEach(function(p){p.textContent=o.dataset.price});
    });}
    document.querySelectorAll('[data-rv1-buy]:not([data-on])').forEach(function(a){a.dataset.on='1';a.addEventListener('click',function(){
      var form=document.querySelector('[data-rv1-form] form')||document.querySelector('form[data-rv1-form]');
      var btn=form&&form.querySelector('[name=add]');if(btn)btn.click();
    })});
    var k=document.querySelector('[data-rv1-sticky]'),m=f&&f.querySelector('[name=add]');
    if(k&&m&&!k.dataset.on&&'IntersectionObserver' in window){k.dataset.on='1';
      new IntersectionObserver(function(e){k.classList.toggle('is-on',!e[0].isIntersecting)}).observe(m);}
    // clips play only while on screen
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){
      if(e.isIntersecting){var p=e.target.play();if(p)p.catch(function(){})}else e.target.pause()})},{threshold:.25});
      document.querySelectorAll('.rv1-c__l video').forEach(function(x){x.muted=true;io.observe(x)});}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
  document.addEventListener('shopify:section:load',init);
})();
