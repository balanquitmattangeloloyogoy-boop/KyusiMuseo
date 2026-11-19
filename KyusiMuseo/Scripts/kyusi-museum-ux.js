/* Shared enhancements for existing Kyusi Museo museum pages; no carousel or quiz state changes. */
(function(){
'use strict';
var root=document.querySelector('.pcmuseum,.qms-page,.qh-page,.qh-detail-page,.qr1,.qr2');if(!root)return;
var portrait=/portrait|aurora|romulo|roxas|murphy|recto|quezon|president|lady|ladies|woman|women|tandang|sora|manuel|family|person|emigdio|cruz|hero/i;
var images=Array.prototype.slice.call(root.querySelectorAll('img'));
images.forEach(function(img){
 var source=(img.getAttribute('src')||'')+' '+(img.alt||'')+' '+img.className;
 if(portrait.test(source)&&!/(logo|emblem|wordmark|car-|vehicle|house|monument|shrine|museum-hero|floor|stairs|flag|plan|map|architecture|gallery|overview)/i.test(source)){
  img.classList.add('km-person-glow');
  var frame=img.closest('figure,.qr2-tribute-card,.pc-romulo,.qh-aurora-feature');
  if(frame)frame.classList.add('km-person-frame');
 }
});
/* Image enlargement is opt-in for stable exhibit images only: interactive carousels and
   galleries with existing click handlers keep their own interactions. */
if(root.matches('.qr1,.qr2'))return;
var eligible=images.filter(function(img){
 if(img.closest('button,a,[role="button"],.pc-carousel,.pc-car-carousel,.pc-showcase-carousel,.pc-car-card,.pc-floating-actions,.km-floating-actions,.qh-scroll-story,.qh-ethics,.qh-modal,.qms-dialog,.pc-modal,.pc-passport-modal'))return false;
 if(img.classList.contains('pc-hero-photo')||img.classList.contains('qh-aurora-upper-portrait'))return false;
 if(img.closest('figure')||img.classList.contains('qms-overview-photo')||img.classList.contains('pc-overview-image'))return true;
 return false;
});
if(!eligible.length)return;
var viewer=document.createElement('div');viewer.className='km-ux-viewer';viewer.hidden=true;viewer.setAttribute('role','dialog');viewer.setAttribute('aria-modal','true');viewer.setAttribute('aria-label','Museum image viewer');
var inner=document.createElement('div');inner.className='km-ux-viewer-inner';
var close=document.createElement('button');close.type='button';close.className='km-ux-viewer-close';close.textContent='×';close.setAttribute('aria-label','Close image viewer');
var image=document.createElement('img');image.alt='';
var caption=document.createElement('p');var controls=document.createElement('div');controls.className='km-ux-viewer-controls';
var prev=document.createElement('button');prev.type='button';prev.textContent='← Previous';
var counter=document.createElement('span');
var next=document.createElement('button');next.type='button';next.textContent='Next →';
controls.appendChild(prev);controls.appendChild(counter);controls.appendChild(next);
inner.appendChild(close);inner.appendChild(image);inner.appendChild(caption);inner.appendChild(controls);viewer.appendChild(inner);document.body.appendChild(viewer);
var index=0,opener=null;
function show(i){index=(i+eligible.length)%eligible.length;var item=eligible[index];image.src=item.currentSrc||item.src;image.alt=item.alt||'Museum exhibit';var fig=item.closest('figure'),text=fig&&fig.querySelector('figcaption');caption.textContent=(text&&text.textContent.trim())||item.alt||'Museum exhibit';counter.textContent=(index+1)+' / '+eligible.length;prev.hidden=next.hidden=eligible.length<2;}
function open(i){opener=document.activeElement;show(i);viewer.hidden=false;document.body.classList.add('km-ux-viewer-open');close.focus();}
function dismiss(){viewer.hidden=true;document.body.classList.remove('km-ux-viewer-open');image.removeAttribute('src');if(opener&&opener.focus)opener.focus();}
eligible.forEach(function(img,i){img.classList.add('km-ux-exhibit');img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','Enlarge '+(img.alt||'museum exhibit'));img.addEventListener('click',function(){open(i);});img.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i);}});});
close.addEventListener('click',dismiss);prev.addEventListener('click',function(){show(index-1);});next.addEventListener('click',function(){show(index+1);});
viewer.addEventListener('click',function(e){if(e.target===viewer)dismiss();});
document.addEventListener('keydown',function(e){if(viewer.hidden)return;if(e.key==='Escape'){e.preventDefault();dismiss();}else if(e.key==='ArrowRight'){e.preventDefault();show(index+1);}else if(e.key==='ArrowLeft'){e.preventDefault();show(index-1);}else if(e.key==='Tab'){var items=eligible.length>1?[close,prev,next]:[close],first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
})();
