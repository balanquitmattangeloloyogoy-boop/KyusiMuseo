/* Landing museum floor previews; selection does not depend on leftmost card. */
(()=>{"use strict";
const root=document.getElementById("ts-museum"),data=window.TANDANG_SORA_DATA;
if(!root||!data)return;document.body.classList.add("ts-page");
const $=s=>root.querySelector(s),E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const images=root.dataset.images,selection={ground:0,second:0};
const valid=new Set([2,3,4,5,6,7,8,9,11,12,13,14,15,17,19,20,22,23,24]);
const urlFor=floor=>floor==="ground"?root.dataset.groundUrl:root.dataset.secondUrl;
const photoFor=item=>images+(item.floor==="second"&&item.num>=5&&item.num<=9?"second-"+item.num+".png":item.image);
const open=item=>location.assign(urlFor(item.floor)+"#ts-"+item.floor+"-"+String(item.num).padStart(2,"0"));
function makeCard(item){
 const b=E("button","ts-exhibit-card");b.type="button";b.setAttribute("aria-label","Open "+item.title);
 if(item.floor==="ground"||valid.has(item.num)){
  const photo=E("img");photo.src=photoFor(item);photo.alt=item.title;photo.loading="lazy";photo.onerror=()=>photo.remove();b.append(photo);
 }else b.append(E("span","ts-exhibit-art",String(item.num).padStart(2,"0")));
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
  row.scrollTo({left:row.children[selection[floor]].offsetLeft-row.children[0].offsetLeft,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 }
 left.addEventListener("click",()=>move(-1));right.addEventListener("click",()=>move(1));
 row.addEventListener("keydown",e=>{
  if(["ArrowLeft","ArrowRight","<",">"].includes(e.key)){e.preventDefault();move(e.key==="ArrowLeft"||e.key==="<"?-1:1);}
  else if(e.key==="Enter"&&e.target===row){e.preventDefault();open(items[selection[floor]]);}
 });
 $("#ts-"+floor).addEventListener("click",e=>{if(!e.target.closest("a,button,.ts-card-scroll"))location.assign(urlFor(floor));});
 paint();
}
const legacy=location.hash.match(/^#ts-(ground|second)-([0-9]{2})$/);
if(legacy)location.replace(urlFor(legacy[1])+location.hash);
})();