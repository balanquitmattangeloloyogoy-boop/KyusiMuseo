/* Floor details: section reveals, ethics, and exhibits */


(function () {
  var page = document.querySelector('.qh-detail-page');
  if (!page || !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sections = Array.prototype.slice.call(page.querySelectorAll('.qh-scroll-story'));
  if (!sections.length) return;
  var observer = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('qh-is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -8% 0px' });
  sections.forEach(function(section) {
    if (section.getBoundingClientRect().top < window.innerHeight * 0.9) {
      section.classList.add('qh-is-visible');
    } else {
      observer.observe(section);
    }
  });
  page.classList.add('qh-reveal-ready');
})();


(function(){
 var section=document.querySelector('.qh-ethics-section');
 if(!section || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 var rows=Array.prototype.slice.call(section.querySelectorAll('.qh-ethics-item'));
 var observer=new IntersectionObserver(function(entries){
  entries.forEach(function(entry){if(entry.isIntersecting){entry.target.classList.add('qh-ethics-visible');observer.unobserve(entry.target);}});
 },{threshold:0.12,rootMargin:'0px 0px -5% 0px'});
 rows.forEach(function(row){
  if(row.getBoundingClientRect().top < window.innerHeight*.92){row.classList.add('qh-ethics-visible');}
  else{observer.observe(row);}
 });
 section.classList.add('qh-ethics-animate');
})();


(function(){
 var ethics=document.querySelector('.qh-ethics-section');
 var list=ethics && ethics.querySelector('.qh-ethics-list');
 var desktop=window.matchMedia('(min-width: 801px)');
 if(ethics && list){
  ethics.addEventListener('wheel',function(e){
   if(!desktop.matches || e.ctrlKey || !e.deltaY)return;
   var max=list.scrollHeight-list.clientHeight;
   if(max<2)return;
   var delta=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?window.innerHeight:1);
   var canMove=delta>0?list.scrollTop<max-1:list.scrollTop>1;
   if(canMove){
    e.preventDefault();
    list.scrollTop=Math.max(0,Math.min(max,list.scrollTop+delta));
   }
  },{passive:false});
 }
 var container=document.querySelector('.qh-lower-exhibits');
 if(!container)return;
 var items=Array.prototype.slice.call(container.querySelectorAll('.qh-exhibit-reveal,.qh-stamp-grid>div,.qh-aurora-timeline>li'));
 if(!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 var observer=new IntersectionObserver(function(entries){
  entries.forEach(function(entry){
   if(entry.isIntersecting){
    entry.target.classList.add('qh-exhibit-visible');
    observer.unobserve(entry.target);
   }
  });
 },{threshold:0.08,rootMargin:'0px 0px -8% 0px'});
 items.forEach(function(item){
  if(item.getBoundingClientRect().top<window.innerHeight*.92){
   item.classList.add('qh-exhibit-visible');
  }else{
   observer.observe(item);
  }
 });
 container.classList.add('qh-exhibits-animate');
})();
