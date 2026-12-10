// fallback zoom for browsers without cross-page view transitions
(function(){
  if('PageRevealEvent' in window)return;
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a[href]');
    if(!a||a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey)return;
    var u=new URL(a.href,location.href);
    if(u.origin!==location.origin||u.pathname===location.pathname)return;
    e.preventDefault();
    var r=document.documentElement;if(a.hasAttribute('data-back'))r.classList.add('back');
    r.classList.add('vt-leave');setTimeout(function(){location.href=a.href},430);
  });
  addEventListener('pageshow',function(){document.documentElement.classList.remove('vt-leave','back')});
})();
