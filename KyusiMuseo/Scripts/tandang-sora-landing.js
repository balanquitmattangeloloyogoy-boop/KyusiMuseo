/* Landing museum floor previews; selection does not depend on leftmost card. */
(()=>{"use strict";
const root=document.getElementById("ts-museum"),data=window.TANDANG_SORA_DATA;
if(!root||!data)return;document.body.classList.add("ts-page");
const $=s=>root.querySelector(s),E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
// Image fallback for locally optimized assets: the GitHub source uses PNG, while the
// local optimizer saves PNG images as filename.png.webp. If PNG is missing,
// retry its WebP counterpart before any existing image-error placeholder runs.
root.addEventListener("error",function(event){
 const image=event.target;
 if(!(image instanceof HTMLImageElement))return;
 const source=image.getAttribute("src")||"";
 if(!/\/Content\/images\/tandang-sora\//i.test(source)||!/\.png(?:\?.*)?$/i.test(source))return;
 event.stopPropagation();
 image.setAttribute("src",source.replace(/\.png(\?.*)?$/i,".png.webp$1"));
},true);
const images=root.dataset.images,selection={ground:0,second:0},navigation={},sections={};
let activeFloor=null,visibilityScheduled=false;
const manualScrollUntil={ground:0,second:0},automatedScrollUntil={ground:0,second:0};
const valid=new Set([2,3,4,5,6,7,8,9,11,12,13,14,15,17,19,20,22,23,24]);
const urlFor=floor=>floor==="ground"?root.dataset.groundUrl:root.dataset.secondUrl;
const photoFor=item=>images+(item.floor==="second"&&item.num>=5&&item.num<=9?"second-"+item.num+".png":item.image);
const open=item=>location.assign(urlFor(item.floor)+"#ts-"+item.floor+"-"+String(item.num).padStart(2,"0"));
function makeCard(item){
 const b=E("button","ts-exhibit-card");b.type="button";b.setAttribute("aria-label","Open "+item.title);
 if(item.floor==="ground"||valid.has(item.num)){
  const photo=E("img");photo.src=photoFor(item);photo.alt=item.title;photo.loading="lazy";photo.onerror=()=>photo.remove();b.append(photo);
 } else b.append(E("span", "ts-exhibit-art", ""));
 const info=E("span","ts-card-info");info.append(E("span","ts-card-title",item.title),E("span","ts-card-meta",String(item.num).padStart(2,"0")+" / Exhibit"));
 b.append(E("span","ts-card-shade"),info,E("span","ts-card-arrow","→"));b.addEventListener("click",()=>open(item));return b;
}
for(const floor of ["ground","second"]){
 const items=data.exhibits.filter(x=>x.floor===floor),row=$("#ts-"+floor+"-cards");
 items.forEach(x=>row.append(makeCard(x)));
 const left=$('[data-floor-nav="'+floor+'"][data-dir="-1"]'),right=$('[data-floor-nav="'+floor+'"][data-dir="1"]');
 function paint(){
  const n=selection[floor];$("#ts-"+floor+"-count").textContent=String(n+1).padStart(2,"0")+" / "+String(items.length).padStart(2,"0");
  left.disabled=n===0;right.disabled=n===items.length-1;
  [...row.children].forEach((card,i)=>{card.classList.toggle("is-selected",i===n);card.setAttribute("aria-current",i===n?"true":"false");});
 }
 function move(delta){
  selection[floor]=Math.max(0,Math.min(items.length-1,selection[floor]+delta));paint();
  automatedScrollUntil[floor]=Date.now()+1300;
  row.scrollTo({left:row.children[selection[floor]].offsetLeft-row.children[0].offsetLeft,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 }
 navigation[floor]={move,items};
 sections[floor]=$("#ts-"+floor);
 left.addEventListener("click",()=>move(-1));right.addEventListener("click",()=>move(1));
 row.addEventListener("keydown",e=>{
  if(["ArrowLeft","ArrowRight","<",">"].includes(e.key)){e.preventDefault();move(e.key==="ArrowLeft"||e.key==="<"?-1:1);}
  else if(e.key==="Enter"&&e.target===row){e.preventDefault();open(items[selection[floor]]);}
 });
 // A floor section or heading is not a link. Only clicking an exhibit card opens it.
 row.addEventListener("touchstart",()=>{manualScrollUntil[floor]=Date.now()+2000;},{passive:true});
 row.addEventListener("pointerdown",()=>{manualScrollUntil[floor]=Date.now()+2000;},{passive:true});
 row.addEventListener("wheel",e=>{
  if(Math.abs(e.deltaX)>Math.abs(e.deltaY))manualScrollUntil[floor]=Date.now()+2000;
 },{passive:true});
 row.addEventListener("scroll",()=>{
  if(Date.now()>manualScrollUntil[floor]||Date.now()<automatedScrollUntil[floor])return;
  const center=row.getBoundingClientRect().left+row.clientWidth/2;
  let nearest=0,dist=Infinity;
  [...row.children].forEach((card,i)=>{
   const box=card.getBoundingClientRect();
   const d=Math.abs((box.left+box.width/2)-center);
   if(d<dist){nearest=i;dist=d;}
  });
  if(selection[floor]!==nearest){selection[floor]=nearest;paint();}
 },{passive:true});
 paint();
}
// The visible floor, not keyboard focus or a click, controls the arrow keys.
function visiblePixels(section){
 const rect=section.getBoundingClientRect();
 return Math.max(0,Math.min(window.innerHeight,rect.bottom)-Math.max(0,rect.top));
}
function detectFloor(){
 visibilityScheduled=false;
 const a=visiblePixels(sections.ground),b=visiblePixels(sections.second);
 const limit=Math.min(120,window.innerHeight*.16),largest=Math.max(a,b);
 const candidate=a>=b?"ground":"second";
 if(largest<limit){activeFloor=null;}
 else if(activeFloor===null||activeFloor===candidate){activeFloor=candidate;}
 else {
  // Do not switch floors repeatedly when both sections share the viewport.
  const previous=activeFloor==="ground"?a:b;
  if(largest-previous>Math.max(25,window.innerHeight*.07))activeFloor=candidate;
 }
 for(const floor of ["ground","second"])
  sections[floor].classList.toggle("is-keyboard-active",floor===activeFloor);
}
function queueDetection(){
 if(visibilityScheduled)return;
 visibilityScheduled=true;
 requestAnimationFrame(detectFloor);
}
window.addEventListener("scroll",queueDetection,{passive:true});
window.addEventListener("resize",queueDetection,{passive:true});
if("IntersectionObserver" in window){
 const watcher=new IntersectionObserver(queueDetection,{threshold:[0,.1,.25,.5,.75,1]});
 watcher.observe(sections.ground);watcher.observe(sections.second);
}
document.addEventListener("keydown",e=>{
 if(e.defaultPrevented||!activeFloor||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||
    root.querySelector("dialog[open]")||e.target.closest("input,textarea,select,[contenteditable='true']"))return;
 const interactive=e.target.closest("a,button,[role='button']");
 if(interactive&&!interactive.matches("[data-floor-nav],.ts-exhibit-card"))return;
 const direction=(e.key==="ArrowLeft"||e.key==="<")?-1:(e.key==="ArrowRight"||e.key===">")?1:0;
 if(direction){
  e.preventDefault();navigation[activeFloor].move(direction);
 }else if(e.key==="Enter"){
  e.preventDefault();open(navigation[activeFloor].items[selection[activeFloor]]);
 }
});
queueDetection();
const legacy=location.hash.match(/^#ts-(ground|second)-([0-9]{2})$/);
if(legacy)location.replace(urlFor(legacy[1])+location.hash);
})();