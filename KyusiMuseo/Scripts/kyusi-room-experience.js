/* Shared room exploration UX: progress, section navigation and accessible image viewer. */
(function () {
 'use strict';
 var root=document.querySelector('.qr1, .qr2');if(!root)return;
 var isRoom1=root.classList.contains('qr1');
 var prefix=isRoom1?'qr1':'qr2';
 var tabs=root.querySelector('.'+prefix+'-tabs');
 if(!tabs)return;
 var links=Array.prototype.slice.call(tabs.querySelectorAll('a[href^="#"]'));
 var sections=links.map(function(a){return document.getElementById(a.getAttribute('href').slice(1));});
 if(!links.length||sections.some(function(s){return !s;}))return;
 var meter=document.createElement('div');meter.className='km-room-meter';meter.setAttribute('aria-hidden','true');
 var fill=document.createElement('span');meter.appendChild(fill);tabs.appendChild(meter);
 var status=document.createElement('span');status.className='km-room-status';status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
 tabs.appendChild(status);
 var active=-1,queued=false;
 function update(){
  queued=false;
  var marker=Math.max(100,window.innerHeight*.33),current=0;
  sections.forEach(function(section,i){if(section.getBoundingClientRect().top<=marker)current=i;});
  if(current!==active){
   active=current;
   links.forEach(function(a,i){a.classList.toggle('active',i===active);if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
   status.textContent='SECTION '+(active+1)+' / '+sections.length;
  }
  var doc=document.documentElement;
  var scrollable=Math.max(1,doc.scrollHeight-window.innerHeight);
  fill.style.width=Math.min(100,Math.max(0,window.scrollY/scrollable*100))+'%';
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('resize',schedule,{passive:true});
 window.addEventListener('hashchange',schedule);
 schedule();
 sections.forEach(function(section,i){
  var next=links[i+1];if(!next)return;
  var foot=document.createElement('div');foot.className='km-room-next';
  var label=document.createElement('span');label.textContent='CONTINUE EXPLORING';
  var link=document.createElement('a');link.href=next.getAttribute('href');link.textContent=next.textContent.trim()+' →';
  foot.appendChild(label);foot.appendChild(link);section.appendChild(foot);
 });
 var figures=Array.prototype.slice.call(root.querySelectorAll('figure'));
 var images=figures.map(function(f){return f.querySelector('img');}).filter(function(img){return img&&img.getAttribute('src');});
 if(!images.length)return;
 var overlay=document.createElement('div');overlay.className='km-room-lightbox';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Exhibit image viewer');
 var panel=document.createElement('div');panel.className='km-room-lightbox-panel';
 var close=document.createElement('button');close.type='button';close.className='km-room-lightbox-close';close.setAttribute('aria-label','Close image viewer');close.textContent='×';
 var picture=document.createElement('img');picture.alt='';
 var caption=document.createElement('p');caption.className='km-room-lightbox-caption';
 var controls=document.createElement('div');controls.className='km-room-lightbox-controls';
 var prev=document.createElement('button');prev.type='button';prev.textContent='← Previous image';
 var count=document.createElement('span');count.className='km-room-lightbox-count';
 var next=document.createElement('button');next.type='button';next.textContent='Next image →';
 controls.appendChild(prev);controls.appendChild(count);controls.appendChild(next);
 panel.appendChild(close);panel.appendChild(picture);panel.appendChild(caption);panel.appendChild(controls);overlay.appendChild(panel);
 document.body.appendChild(overlay);
 var index=0,opener=null;
 function show(i){
  index=(i+images.length)%images.length;
  var img=images[index];picture.src=img.currentSrc||img.src;picture.alt=img.alt||'Museum exhibit';
  var figure=img.closest('figure'),figcaption=figure&&figure.querySelector('figcaption');
  caption.textContent=(figcaption&&figcaption.textContent.trim())||img.alt||'Museum exhibit';
  count.textContent=(index+1)+' / '+images.length;
  prev.hidden=next.hidden=images.length<2;
 }
 function open(i){opener=document.activeElement;show(i);overlay.hidden=false;document.body.classList.add('km-room-lightbox-open');close.focus();}
 function dismiss(){overlay.hidden=true;document.body.classList.remove('km-room-lightbox-open');picture.removeAttribute('src');if(opener&&opener.focus)opener.focus();}
 images.forEach(function(img,i){
  img.classList.add('km-room-zoomable');img.setAttribute('role','button');img.setAttribute('tabindex','0');
  img.setAttribute('aria-label','Enlarge exhibit: '+(img.alt||'museum image'));
  img.addEventListener('click',function(){open(i);});
  img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i);}});
 });
 close.addEventListener('click',dismiss);
 prev.addEventListener('click',function(){show(index-1);});
 next.addEventListener('click',function(){show(index+1);});
 overlay.addEventListener('click',function(e){if(e.target===overlay)dismiss();});
 document.addEventListener('keydown',function(e){
  if(overlay.hidden)return;
  if(e.key==='Escape'){e.preventDefault();dismiss();}
  else if(e.key==='ArrowRight'){e.preventDefault();show(index+1);}
  else if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}
  else if(e.key==='Tab'){
   var controlsVisible=[close].concat(images.length>1?[prev,next]:[]);
   var first=controlsVisible[0],last=controlsVisible[controlsVisible.length-1];
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
   else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 });
})();
