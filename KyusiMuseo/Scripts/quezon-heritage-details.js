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

/* Ethics carousel: one principle per view, with regular page scrolling elsewhere. */
(function(){
 var section=document.querySelector('.qh-ethics-section');
 if(!section)return;
 var cards=Array.prototype.slice.call(section.querySelectorAll('.qh-ethics-item'));
 var prev=section.querySelector('.qh-ethics-prev');
 var next=section.querySelector('.qh-ethics-next');
 var counter=section.querySelector('.qh-ethics-counter');
 if(!cards.length||!prev||!next)return;
 var index=0;
 function show(n){
  index=Math.max(0,Math.min(cards.length-1,n));
  cards.forEach(function(card,i){
   var active=i===index;
   card.classList.toggle('qh-ethics-active',active);
   card.setAttribute('aria-hidden',active?'false':'true');
  });
  prev.disabled=index===0;
  next.disabled=index===cards.length-1;
  if(counter)counter.textContent=String(index+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
 }
 prev.addEventListener('click',function(){show(index-1)});
 next.addEventListener('click',function(){show(index+1)});
 show(0);
})();
