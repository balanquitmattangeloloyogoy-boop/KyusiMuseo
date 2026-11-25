/* Presidential Car Museum interactions
 * Overview entrance, showcase selection, vehicle controls, and legacy passport progress.
 * Presentation lives in museum CSS; vehicle data lives in the Razor view.
 */
(function(){

    // Reveal the overview once it enters the viewport; no repeat flicker.
    (function () {
        var overview = document.getElementById('pc-overview');
        if (!overview) return;
        if (!('IntersectionObserver' in window) ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            overview.classList.add('pc-overview-visible');
            return;
        }
        var observer = new IntersectionObserver(function (entries) {
            if (entries.some(function (entry) { return entry.isIntersecting; })) {
                overview.classList.add('pc-overview-visible');
                observer.disconnect();
            }
        }, { threshold: 0.12 });
        observer.observe(overview);
    })();


    // Align navigation with the start of each full-screen section.
    function pcAlignAnchor(hash, smooth) {
      if (!hash || hash.charAt(0) !== '#') return;
      var id;
      try { id = decodeURIComponent(hash.slice(1));
 } catch (e) { return;
 }
      var section = document.getElementById(id);
      if (!section || !section.closest('.pcmuseum')) return;
      var top = window.pageYOffset + section.getBoundingClientRect().top;
      window.scrollTo({top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto'});
    }

    document.querySelectorAll('.pcmuseum a[href^="#pc-"]').forEach(function(link) {
      link.addEventListener('click', function(event) {
        var hash = link.getAttribute('href');
        if (!document.getElementById(hash.slice(1))) return;
        event.preventDefault();
        if (window.location.hash !== hash) history.pushState(null, '', hash);
        pcAlignAnchor(hash, true);
      });
    });
    window.addEventListener('hashchange', function() { pcAlignAnchor(window.location.hash, false); });
    if (window.location.hash.indexOf('#pc-') === 0) {
      window.addEventListener('load', function() { pcAlignAnchor(window.location.hash, false); });
    }


    // Keep all sections readable even during fast scrolling or when scripts are delayed.
    var revealTargets=document.querySelectorAll('.pcmuseum .pc-section .pc-container > *');
    if('IntersectionObserver' in window && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)){
      var observer=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting){entry.target.classList.add('is-visible');
observer.unobserve(entry.target);
}
        });
      },{threshold:0,rootMargin:'0px 0px 120px 0px'});
      Array.prototype.forEach.call(revealTargets,function(el){
        if(el.getBoundingClientRect().top < window.innerHeight + 100){return;
}
        el.classList.add('pc-reveal');
        observer.observe(el);
      });
    }
    var more=document.getElementById('pc-romulo-toggle'),extra=document.getElementById('pc-romulo-extra');
    if(more&&extra){var portrait=document.getElementById('pc-romulo-portrait');
more.addEventListener('click',function(){var open=extra.hidden;extra.hidden=!open;if(portrait){portrait.hidden=false;}more.setAttribute('aria-expanded',String(open));more.textContent=open?'Show Less -':'Show More +';});
}
    var tabs=Array.prototype.slice.call(document.querySelectorAll('#pc-showcase-tabs [data-showcase]'));
    var items=[["Congressional Medal Award (Silver Plated)","United States Marine Corps. Plaque","Carlos P. Romulo Centennial Philippine Silver Proof 500 - Piso Coin","Congressional Medal Award (Gold Plated)","ASEAN Ministerial Commemorative Pen","Portrait of C.P Romulo made from metal","Vintage Imexal World Time Desk Clock featuring a 15-jewel 8-day Swiss Movement","Carnegie Institute of Technology, Honorary Doctor of Humane Certificate","Plaque of Recognition from Malaysia","Imhof 1960s GMT World Time Vintage Swiss Clock"],["Photo of Carlos P. Romulo and Gen. Douglas MacArthur","Handwritten statement of Gen. Douglas MacArthur on the Gallantry and unwavering loyalty of the soldiers in Corregidor","Philippine Independence Ribbon","United States Silver Star Medal, awarded by Gen. Douglas MacArthur to Gen. Romulo","The Philippine Defense Ribbon of Gen. Romulo","World War II United States Senior Officer White Visor Cap","Presidential Unit Citation & Oak Leaf Cluster Bronze Large (double)","Philippine Legion of Honor with the Degree of Commander"],["Legion of Merit with Degree of Commander (badge ribbon)","Legion of Merit with Degree of Commander (neck ribbon)","Citation of Legion of Merit by US President Harry S. Truman","National Artist for Literature Medallion","French Legion of Honour Medal","French Legion of Honour Breast Star","Asiatic Pacific Campaign Medal and Bronze Star Attachment"],["Deed of Appreciation Medal from Korea (Korean War)","Plaque of Appreciation presented by the National Defense College of the Republic of Korea","Honorary Doctor of Laws Conferred by the Graduate School of Seoul National University","Korean Order of National Merit","The Supreme Council for National Reconstruction - Republic of Korea","Ceremonial Key to Seoul","Order of the Diplomatic Service Merit"],["Bust of Carlos P. Romulo by National Artist Guillermo Tolentino","Certificate of Merit - The International Federation of Body Builders","Decoration of Honour for Services to the Republic of Austria","Omani Khanjar","Plaque presented during Carlos P. Romulo's First Visit to RMC","Wall Decor, Ship Steering Wheel","South Korea Order of Civil Merit","Asian Institute of Technology, 1959, Bangkok, Thailand","Most Noble Order of the Crown of Thailand"],["Oblation Award - The Board of Directors of the UP Alumni Association. Sculpted by National Artist Napoleon Abueva","Star of the Republic of Indonesia","Lions Gold Medal for Distinguished Service","1981 United Nations Peace Medal","Plaque with the seal of the Republic of the Philippines","Gavel made from wood","Plaque of Appreciation as President of the Third Ministerial Meeting of the Group 77","Sylvestrine Order/ Pontifical Order of Pope St. Sylvester"]];
    // SHOWCASE CONTENT: interactive artifacts and descriptions.
    var imageBase=(document.querySelector('.pcmuseum').getAttribute('data-pc-image-base') || '/Content/images/');
    var descriptions=["The display features the honors and personal items of Carlos P. Romulo, reflecting his life in diplomacy and public service.","This display highlights the honors of Carlos P. Romulo, alongside personal mementos that reflect his close ties with Douglas MacArthur.","This display brings together decorations that reflect a life lived in service beyond borders. Each medal and order marks a moment when diplomacy became action, when words carried the weight of a nation. Together, they trace a journey of honor, recognition, and responsibility, reminding us that true distinction is not merely worn, but earned through a lifetime of representing one's country before the world.","This display gathers honors and citations bestowed in recognition of service during the Korean War and the years of diplomatic engagement that followed. Each decoration reflects a moment of solidarity between nations, where courage in conflict gave way to partnership in peace. Together, they stand as enduring symbols of gratitude, mutual respect, and the lasting ties forged between the Philippines and Republic of Korea.","This display brings together recognitions from across Asia and beyond, reflecting a life that resonated far beyond. Each honor speaks of shared ideals, mutual respect, and the strengthening of international ties. Together, they tell a story of diplomacy in action, where dialogue fostered understanding, and service to one nation helped build connections among many.","This display reminds us that lasting peace is not forged in a single moment, but built through dialogue, courage, and memory. It honors the quiet victories of diplomacy—where conflict gives way to understanding, and nations choose cooperation over division."];
        var current=0;
    function setShowcase(n){current=(n+tabs.length)%tabs.length;
tabs.forEach(function(tab,i){tab.classList.toggle('is-selected',i===current);tab.setAttribute('aria-selected',String(i===current));});
document.getElementById('pc-showcase-counter').textContent=String(current+1).padStart(2,'0')+' / 06';
document.getElementById('pc-showcase-title').textContent=String(current+1).padStart(2,'0')+'  Showcase '+(current+1);
document.getElementById('pc-showcase-description').textContent=descriptions[current];
document.getElementById('pc-showcase-image-label').textContent='';
var photo=document.getElementById('pc-showcase-image');
var thumbnail=tabs[current].querySelector('.pc-thumb-image img');
photo.style.removeProperty('display');
photo.src=thumbnail ? thumbnail.src : imageBase+'showcase-'+(current+1)+'.png';
photo.alt='Showcase '+(current+1)+' exhibition';
document.getElementById('pc-showcase-next-title').textContent='Showcase '+((current+1)%6+1)+' >';
var list=document.getElementById('pc-items-list');
list.innerHTML='';
items[current].forEach(function(item){var li=document.createElement('li');li.textContent=item;list.appendChild(li);});
document.getElementById('pc-item-count').textContent=String(items[current].length);
}
    tabs.forEach(function(tab){tab.addEventListener('click',function(){setShowcase(Number(tab.getAttribute('data-showcase')));});});
    document.getElementById('pc-showcase-prev').addEventListener('click',function(){setShowcase(current-1);});
    document.getElementById('pc-showcase-next').addEventListener('click',function(){setShowcase(current+1);});
    document.getElementById('pc-showcase-next-bottom').addEventListener('click',function(){setShowcase(current+1);});
    // VEHICLE GALLERY
    // Vehicle content is maintained in PresidentialCarMuseum.cshtml, not in JavaScript.
    // Keep the markup list as the source of truth for names, specifications and images.
var cars=Array.prototype.map.call(document.querySelectorAll('#pc-car-data .pc-car-entry'),function(entry){
 var specs=Array.prototype.map.call(entry.querySelectorAll('.pc-entry-specs > div'),function(row){return row.querySelector('dt').textContent+'|'+row.querySelector('dd').textContent;});
 return [entry.querySelector('.pc-entry-name').textContent,entry.querySelector('.pc-entry-model').textContent,entry.querySelector('.pc-entry-year').textContent,entry.querySelector('.pc-entry-description').textContent,specs,entry.getAttribute('data-car-image')];
});
var car=0;
var carStage=document.querySelector('#pc-cars .pc-car-stage');
var carSection=document.getElementById('pc-cars');
var carMotionReduced=window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
var carTransitionTimer=null;
var carContentTimer=null;
var carTransitionSequence=0;
// Restart only the car-stage animation when moving between vehicles.
// A sequence token prevents an earlier timeout from clearing a newer transition.
function animateCarChange(direction){
 if(!carStage || carMotionReduced)return;
 carTransitionSequence++;
 var sequence=carTransitionSequence;
 if(carTransitionTimer)window.clearTimeout(carTransitionTimer);
 if(carContentTimer)window.clearTimeout(carContentTimer);
 if(carSection){carSection.classList.remove('pc-content-changing');
void carSection.offsetWidth;
carSection.classList.add('pc-content-changing');
 carContentTimer=window.setTimeout(function(){if(sequence===carTransitionSequence)carSection.classList.remove('pc-content-changing');},850);
}

 carStage.classList.remove('pc-car-entering','pc-car-from-next','pc-car-from-prev');
 void carStage.offsetWidth;
 carStage.classList.add(direction<0?'pc-car-from-prev':'pc-car-from-next','pc-car-entering');
 carTransitionTimer=window.setTimeout(function(){
  if(sequence===carTransitionSequence)carStage.classList.remove('pc-car-entering','pc-car-from-next','pc-car-from-prev');
 },720);
}
// Render the selected vehicle without reloading the page; preserve wraparound.
function setCar(n,initial){
 var previousCar=car;

 car=(n+cars.length)%cars.length;
 var d=cars[car],pos=String(car+1).padStart(2,'0');
 document.getElementById('pc-car-heading').textContent=d[0];
 var subtitle=document.getElementById('pc-car-model-caption');
if(subtitle)subtitle.textContent=d[1];
 var vehicleLabel=document.getElementById('pc-car-vehicle-label');
if(vehicleLabel)vehicleLabel.textContent='VEHICLE - '+pos+' / '+cars.length;
 document.getElementById('pc-car-category').textContent=d[0];
 document.getElementById('pc-car-title').textContent=d[1];
 document.getElementById('pc-spec-title').textContent=d[1];
 document.getElementById('pc-car-description').textContent=d[3];
 document.getElementById('pc-car-year').textContent=d[2];
 document.getElementById('pc-car-position').textContent=pos+' / '+cars.length;
 document.getElementById('pc-car-status').textContent=pos+' / '+cars.length;
 var specs=document.getElementById('pc-car-specs');
specs.textContent='';
 d[4].forEach(function(pair){var p=pair.split('|'),cell=document.createElement('div'),label=document.createElement('small'),value=document.createElement('b');label.textContent=p[0].toUpperCase();value.textContent=p[1];cell.appendChild(label);cell.appendChild(value);specs.appendChild(cell);});
 var photo=document.getElementById('pc-car-photo');
photo.style.display='block';
photo.src=d[5];
photo.alt=d[1];
document.getElementById('pc-car-photo-label').textContent='';
 if(!initial)animateCarChange(n<previousCar?-1:1);
 var indices=document.querySelectorAll('#pc-car-indices button');
Array.prototype.forEach.call(indices,function(btn,i){btn.classList.toggle('is-active',i===car);btn.setAttribute('aria-current',i===car?'true':'false');});
}
var indicesRoot=document.getElementById('pc-car-indices');
if(indicesRoot){cars.forEach(function(item,i){var btn=document.createElement('button');btn.type='button';btn.className='pc-car-index'+(i===car?' is-active':'');btn.textContent=String(i+1).padStart(2,'0');btn.title=item[1];btn.setAttribute('aria-label','Show vehicle '+(i+1)+': '+item[1]);btn.setAttribute('aria-current',i===car?'true':'false');btn.addEventListener('click',function(){setCar(i);});indicesRoot.appendChild(btn);});
}
document.getElementById('pc-car-prev').addEventListener('click',function(){setCar(car-1);});
document.getElementById('pc-car-next').addEventListener('click',function(){setCar(car+1);});
// Initialize the first vehicle immediately, without requiring a Next click.
if (cars.length) setCar(0,true);
// Keyboard navigation works when the car gallery is in view, without hijacking text fields.
if(carSection){
 carSection.setAttribute('tabindex','0');
 carSection.setAttribute('aria-label','Presidential car gallery. Use left and right arrow keys to change vehicles.');
 carSection.addEventListener('keydown',function(event){
  if(event.altKey||event.ctrlKey||event.metaKey)return;
  if(event.target.closest('input, textarea, select'))return;
  if(event.key==='ArrowRight'){event.preventDefault();
setCar(car+1);
}
  else if(event.key==='ArrowLeft'){event.preventDefault();
setCar(car-1);
}
 });
}
// Keep keyboard navigation discoverable after clicking the gallery arrows.
['pc-car-prev','pc-car-next'].forEach(function(id){var button=document.getElementById(id);if(button)button.setAttribute('aria-keyshortcuts',id==='pc-car-prev'?'ArrowLeft':'ArrowRight');});
})();

(function(){
 var root=document.querySelector('.pcmuseum'),shade=document.getElementById('pc-passport-shade'),dialog=document.getElementById('pc-passport-dialog');
 if(!root||!shade)return;
 // LEGACY EXHIBIT PROGRESS: separate from the shared E-QC quiz stamp system.
 // Preserve saved progress keys to avoid clearing existing visitor data.
 var key='kyusimuseo-presidential-passport-v1',data={earned:{},cars:[],showcases:[]};
 try{var saved=JSON.parse(localStorage.getItem(key));
if(saved&&typeof saved==='object'){data.earned=saved.earned||{};
data.cars=Array.isArray(saved.cars)?saved.cars:[];
data.showcases=Array.isArray(saved.showcases)?saved.showcases:[];
}}catch(e){}
 function render(){var count=0;
document.querySelectorAll('[data-stamp]').forEach(function(el){var ok=!!data.earned[el.getAttribute('data-stamp')];el.classList.toggle('is-earned',ok);if(ok)count++;});
document.getElementById('pc-passport-count').textContent=count+'/5';
document.getElementById('pc-passport-fill').style.width=(count/5*100)+'%';
var summaryCount=document.getElementById('pc-passport-summary-count'),summaryFill=document.getElementById('pc-passport-summary-fill');
if(summaryCount)summaryCount.textContent=count+' of 5 stamps collected';
if(summaryFill)summaryFill.style.width=(count/5*100)+'%';
document.getElementById('pc-passport-status').textContent=count===5?"You're a Museum Curator. Come visit in person - it's free!":'You have '+count+' of 5 stamps. Keep exploring!';
}
 function save(){try{localStorage.setItem(key,JSON.stringify(data));
}catch(e){}render();
}
 function earn(name){if(!data.earned[name]){data.earned[name]=true;
save();
}}
 function track(list,name,value,needed){if(value===null||value===undefined)return;
value=String(value);
if(data[list].indexOf(value)===-1){data[list].push(value);
if(data[list].length>=needed)data.earned[name]=true;
save();
}}
 var open=document.getElementById('pc-passport-open'),close=document.getElementById('pc-passport-close');
 function show(){shade.classList.add('is-open');
dialog.focus();
document.body.style.overflow='hidden';
}
 function hide(){shade.classList.remove('is-open');
document.body.style.overflow='';
open.focus();
}
 open.addEventListener('click',show);
close.addEventListener('click',hide);
var quizLink=document.getElementById('pc-passport-quiz-link');
if(quizLink)quizLink.addEventListener('click',hide);
 shade.addEventListener('click',function(e){if(e.target===shade)hide();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&shade.classList.contains('is-open'))hide();});
 var targets=[['pc-overview','arrived'],['pc-impetus','romulo'],['pc-filipino','issue']];
 if('IntersectionObserver' in window){var observer=new IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){var name=entry.target.getAttribute('data-passport-section');earn(name);observer.unobserve(entry.target);}});},{threshold:0.22});
targets.forEach(function(pair){var el=document.getElementById(pair[0]);if(el){el.setAttribute('data-passport-section',pair[1]);observer.observe(el);}});
}
 else{targets.forEach(function(pair){var el=document.getElementById(pair[0]);if(el)el.addEventListener('click',function(){earn(pair[1]);});});
}
 var carPrev=document.getElementById('pc-car-prev'),carNext=document.getElementById('pc-car-next');
 function recordCar(){var position=document.getElementById('pc-car-position');if(position){var match=position.textContent.match(/\d+/);if(match)track('cars','cars',match[0],5);}}
 [carPrev,carNext].forEach(function(btn){if(btn)btn.addEventListener('click',function(){setTimeout(recordCar,0);});});
 var carSection=document.getElementById('pc-cars');
if(carSection&&'IntersectionObserver' in window){var carObserver=new IntersectionObserver(function(entries){if(entries[0].isIntersecting){recordCar();carObserver.disconnect();}},{threshold:0.15});
carObserver.observe(carSection);
}
 function recordShowcase(){var selected=document.querySelector('#pc-showcase-tabs [data-showcase].is-selected');
if(selected)track('showcases','showcases',selected.getAttribute('data-showcase'),3);
}
 var showcaseSection=document.getElementById('pc-showcases');
 if(showcaseSection){showcaseSection.addEventListener('click',function(){setTimeout(recordShowcase,0);});
if('IntersectionObserver' in window){var showcaseObserver=new IntersectionObserver(function(entries){if(entries[0].isIntersecting){recordShowcase();showcaseObserver.disconnect();}},{threshold:0.15});
showcaseObserver.observe(showcaseSection);
}}
 render();
})();
