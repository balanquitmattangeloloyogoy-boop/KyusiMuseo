(()=>{
"use strict";
const root=document.getElementById("ts-museum"),data=window.TANDANG_SORA_DATA;
if(!root||!data)return;
document.body.classList.add("ts-page");
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
const E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const images=root.dataset.images,ground=data.exhibits.filter(x=>x.floor==="ground"),second=data.exhibits.filter(x=>x.floor==="second"),floors={ground,second};
const main=$("#ts-main"),detail=$("#ts-detail");
let active=null,previousHash="",pageY=null,chapterArrowStep=null;
// Some second-floor images use unpadded names (05-09). The Figma source
// has no real photo for 01, 10, 16, 18 or 21, so keep an intentional art
// treatment instead of rendering placeholder files or fabricated images.
const secondWithFigmaPhotos=new Set([2,3,4,5,6,7,8,9,11,12,13,14,15,17,19,20,22,23,24]);
const hasPhoto=x=>x.floor==="ground"||(x.floor==="second"&&secondWithFigmaPhotos.has(x.num));
const img=x=>images+(x.floor==="second"&&x.num>=5&&x.num<=9?"second-"+x.num+".png":x.image);
function exhibitArt(item){
 const art=E("span","ts-exhibit-art");
 art.setAttribute("aria-hidden","true");
 art.append(
  E("span","ts-art-label",item.floor==="ground"?"GROUND FLOOR":"SECOND FLOOR"),
  E("span","ts-art-number",String(item.num).padStart(2,"0"))
 );
 return art;
}
function makeCard(item){
 const b=E("button","ts-exhibit-card");b.type="button";b.setAttribute("aria-label","Open "+item.title);
 if(hasPhoto(item)){
  const photo=E("img");photo.src=img(item);photo.loading="lazy";photo.alt=item.title;
  photo.onerror=()=>photo.replaceWith(exhibitArt(item));
  b.append(photo);
 }else{
  b.append(exhibitArt(item));
 }
 const info=E("span","ts-card-info");info.append(E("span","ts-card-title",item.title),E("span","ts-card-meta",String(item.num).padStart(2,"0")+" / Exhibit"));
 b.append(E("span","ts-card-shade"),info,E("span","ts-card-arrow","\u2192"));
 b.addEventListener("click",()=>open(item,true));return b;
}
// Keep carousel selection independent of scroll. This reaches 04/04
// even when all four cards fit inside a wide desktop viewport.
const floorIndex={ground:0,second:0},ignoreScrollUntil={ground:0,second:0};
function updateCount(floor){
 const row=$("#ts-"+floor+"-cards"),cards=[...row.children];if(!cards.length)return;
 const i=Math.max(0,Math.min(cards.length-1,floorIndex[floor]));
 floorIndex[floor]=i;
 $("#ts-"+floor+"-count").textContent=String(i+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0");
 const previous=$('[data-floor-nav="'+floor+'"][data-dir="-1"]');
 const next=$('[data-floor-nav="'+floor+'"][data-dir="1"]');
 if(previous)previous.disabled=i===0;
 if(next)next.disabled=i===cards.length-1;
 cards.forEach((card,n)=>{
  card.classList.toggle("is-selected",n===i);
  card.setAttribute("aria-current",n===i?"true":"false");
 });
}
function moveFloor(floor,delta){
 const row=$("#ts-"+floor+"-cards"),cards=[...row.children];if(!cards.length)return;
 floorIndex[floor]=Math.max(0,Math.min(cards.length-1,floorIndex[floor]+delta));
 updateCount(floor);
 const target=cards[floorIndex[floor]];
 ignoreScrollUntil[floor]=Date.now()+900;
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 row.scrollTo({left:target.offsetLeft-cards[0].offsetLeft,behavior:reduced?"auto":"smooth"});
}
function syncSwipe(floor){
 const row=$("#ts-"+floor+"-cards"),cards=[...row.children];
 if(!cards.length||Date.now()<ignoreScrollUntil[floor])return;
 const left=row.getBoundingClientRect().left;
 let nearest=0,best=Infinity;
 cards.forEach((card,i)=>{
  const dist=Math.abs(card.getBoundingClientRect().left-left);
  if(dist<best){best=dist;nearest=i;}
 });
 floorIndex[floor]=nearest;updateCount(floor);
}
for(const floor of ["ground","second"]){
 const row=$("#ts-"+floor+"-cards");floors[floor].forEach(x=>row.append(makeCard(x)));
 row.addEventListener("scroll",()=>syncSwipe(floor),{passive:true});
 row.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();moveFloor(floor,e.key==="ArrowLeft"?-1:1);}});
 updateCount(floor);
}
$$("[data-floor-nav]").forEach(b=>b.addEventListener("click",()=>moveFloor(b.dataset.floorNav,Number(b.dataset.dir))));
if("ResizeObserver" in window){
 const observer=new ResizeObserver(()=>{updateCount("ground");updateCount("second");});
 observer.observe($("#ts-ground-cards"));observer.observe($("#ts-second-cards"));
}else{
 addEventListener("resize",()=>{updateCount("ground");updateCount("second");});
}

const allTitles=new Set(data.exhibits.map(x=>x.title));
const ignored=new Set(["Home","Museums","About","Bibliography","Contacts","Kyusi Museo","Read more \u2192","Read more","Read Exhibit \u2192","Next exhibit \u2192","Back to Museum Overview \u2192"]);
const groundLabels=[
 ["Key Figures:","Locations / Focus:","Themes:"],
 ["Key Figure:","Nickname:","Known As:"],
 ["Key Figure:","Her Journey:","Focus Areas:"],
 ["Born:","Given Name / Nickname:","Education:"]
];
function contentLines(item){
 const used=new Set(),out=[];
 for(const x of item.details||[]){
  const t=(x.text||"").trim(),name=x.name||"";
  if(!t||used.has(t)||t===item.title||allTitles.has(t)||ignored.has(t))continue;
 if(/^(insert image|image placeholder|photo here)$/i.test(t))continue;
  if(/^(\u2190 Back|EXHIBIT \d+$|GROUND FLOOR \u00b7|SECOND FLOOR \u00b7)/.test(t))continue;
  if(/^\d{1,2}(?: \/ \d{1,2})?$/.test(t)&&/Counter|Number|Label/.test(name))continue;
  if(["Brand / Logo","Footer Quote","Summary","Phone Text","Email Text","Location Text","Arrow","Counter","Chapter Number"].includes(name))continue;
  if(name==="Pill Label"&&/GROUND FLOOR|SECOND FLOOR|EXHIBIT/i.test(t))continue;
  used.add(t);out.push({name,t});
 }
 return out;
}

function timeline(main){
 main.append(E("h2","ts-article-heading","HERSTORICAL PHILIPPINE TIMELINE"));
 const tabs=E("div","ts-era-tabs"),section=E("section","ts-era-body");
 tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Historical eras");
 section.setAttribute("aria-live","polite");main.append(tabs,section);
 const eras=Array.isArray(data.timeline)?data.timeline:[];
 function select(i){
  const era=eras[i],track=E("div","ts-dated-timeline");
  section.replaceChildren(E("h3","ts-era-title",era.title));
  (era.content||[]).forEach(row=>{
   if(!row.text?.trim())return;
   const event=E("div","ts-dated-milestone");
   event.append(E("strong","ts-dated-year",row.year||era.title),E("p","ts-dated-description",row.text.trim()));
   track.append(event);
  });
  section.append(track);
  [...tabs.children].forEach((b,j)=>{b.classList.toggle("is-active",j===i);b.setAttribute("aria-pressed",String(j===i));});
 }
 eras.forEach((era,i)=>{const b=E("button","",era.title);b.type="button";b.addEventListener("click",()=>select(i));tabs.append(b);});
 if(eras.length)select(0);
}
// Figma chapter 01-12: numbered pills, centered editorial text and a real photo panel.
function renderChapterShowcase(parent,rows){
 const chapters=window.TANDANG_SORA_CHAPTERS||[];
 if(!chapters.length)return;
 const section=E("section","ts-chapter-showcase");
 section.id="ts-chapter-showcase";
 section.setAttribute("aria-label","Alma Karlin's world journey chapters");
 const top=E("div","ts-chapter-head"),heading=E("div","ts-chapter-heading");
 heading.append(
  E("p","ts-kicker","ALMA KARLIN'S WORLD JOURNEY"),
  E("h2","","Chapters of Her Odyssey")
 );
 const ctrls=E("div","ts-chapter-controls"),count=E("span","ts-chapter-count","");
 count.setAttribute("aria-live","polite");
 const previous=E("button","ts-chapter-arrow","‹"),next=E("button","ts-chapter-arrow","›");
 previous.type=next.type="button";
 previous.setAttribute("aria-label","Previous chapter");
 next.setAttribute("aria-label","Next chapter");
 ctrls.append(count,previous,next);top.append(heading,ctrls);
 const pills=E("nav","ts-chapter-pills");pills.setAttribute("aria-label","Choose a chapter");
 const buttons=[];
 const plate=E("div","ts-chapter-plate");
 const editorial=E("article","ts-chapter-editorial"),index=E("p","ts-chapter-index");
 const title=E("h3","ts-chapter-title"),rule=E("span","ts-chapter-divider"),content=E("p","ts-chapter-copy");
 rule.setAttribute("aria-hidden","true");editorial.append(index,title,rule,content);
 const matte=E("div","ts-chapter-matte"),photo=E("img","ts-chapter-photo");
 photo.loading="lazy";photo.decoding="async";
 matte.append(photo);plate.append(editorial,matte);
 let current=0;
 function select(n){
  current=Math.max(0,Math.min(chapters.length-1,n));
  const chapter=chapters[current];
  count.textContent=String(current+1).padStart(2,"0")+" / "+chapters.length;
  index.textContent=count.textContent;
  title.textContent=chapter.title;
  content.textContent=chapter.text;
  photo.src=images+chapter.image;photo.alt="Alma Karlin's world journey: "+chapter.title;
  previous.disabled=current===0;next.disabled=current===chapters.length-1;
  buttons.forEach((b,i)=>{b.classList.toggle("is-active",i===current);b.setAttribute("aria-pressed",String(i===current));});
  const selected=buttons[current];
  if(selected&&pills.scrollWidth>pills.clientWidth){
   pills.scrollTo({left:Math.max(0,selected.offsetLeft-pills.offsetLeft-pills.clientWidth/2+selected.offsetWidth/2),behavior:"smooth"});
  }
 }
 chapters.forEach((chapter,i)=>{
  const b=E("button","ts-chapter-pill",String(i+1).padStart(2,"0"));
  b.type="button";b.setAttribute("aria-label","Chapter "+(i+1)+": "+chapter.title);
  b.addEventListener("click",()=>select(i));pills.append(b);buttons.push(b);
 });
 previous.addEventListener("click",()=>select(current-1));
 next.addEventListener("click",()=>select(current+1));
 // Keyboard arrows navigate these twelve chapters while the chapter panel is in view.
 chapterArrowStep=direction=>select(current+direction);
 section.append(top,pills,plate);parent.append(section);select(0);
}

/* Original image assets exported from the corresponding Figma content frames. */
const figmaMedia={"4":[["second-04-mother-ignacia.png","Mother Ignacia del Espiritu Santo"],["second-04-beaterio-constitution.png","Beaterio Constitution"],["second-04-sister-mary-mananzan.png","Sister Mary John Mananzan"],["second-04-ciudad-mistica.png","CIUDAD MISTICA"]],"5":[["second-05-katipunan-flag.png","Katipunan Flag"],["second-05-philippine-flag.png","Philippine Flag"],["second-05-balangiga.png","Balangiga"],["second-05-marcela-certificate.png","Marcela Marcelo Certificate"],["second-05-oraciones.png","Oraciones"],["second-05-gumamela-celis.png","Gumamela Celis"]],"6":[["second-06-gabriela-silang.png","Gabriela Silang"],["second-06-marina-dizon.png","Marina Dizon"],["second-06-trinidad-tecson.png","Trinidad Tecson"],["second-06-gregoria-de-jesus.png","Gregoria de Jesus"],["second-06-marcela-marcelo.png","Marcela Marcelo"],["second-06-rosa-sevilla-florentina-arellano.png","Rosa Sevilla Alvero & Florentina Arellano"]],"7":[["second-07-hilaria-aguinaldo.png","Hilaria del Rosario de Aguinaldo"],["second-07-agueda-kahabagan.png","Agueda Kahabagan"],["second-07-teresa-magbanua.png","Teresa Magbanua"],["second-07-casiana-nacionales.png","Casiana Nacionales"],["second-07-remedios-gomez.png","Remedios Gomez"],["second-07-nieves-fernandez.png","Nieves Fernandez"],["second-07-josefina-guerrero.png","Josefina Guerrero"],["second-07-maria-rosa-henson.png","Maria Rosa Henson"]],"8":[["second-08-petra-macliing.png","PETRA MACLI-ING"],["second-08-bai-hadja-fatima.png","BAI HADJA FATIMA MATABAY PLANG"],["second-08-princess-tarhata.png","PRINCESS TARHATA ALONTO LUCMAN"]],"11":[["second-11-mercedes.png","Mercedes Tiongson"],["second-11-girls-school.png","Girls' school in Manila"]],"12":[["second-12-concepcion.png","Concepcion Felix de Calderon"],["second-12-josefa-llanes-escoda.png","Josefa Llanes Escoda"],["second-12-trinidad-rizal.png","Trinidad Rizal"],["second-12-pura-kalaw.png","Pura Villanueva Kalaw"],["second-12-aurora-quezon.png","Aurora Antonia Aragon Quezon"]],"13":[["second-13-rally-mendiola.png","MAKIBAKA"],["second-13-gabriela.png","GABRIELA rally"],["second-13-kalayaan.png","KALAYAAN"],["second-13-pilipina.png","PILIPINA"],["second-13-rally-liwasang-boni.png","MAKIBAKA"]],"15":[["second-15-ipaglaban.png","Ipaglaban!"]],"17":[["second-17-geronima.png","Geronima T. Pecson"],["second-17-leticia-shahani.png","Leticia Ramos-Shahani"],["second-17-santanina-rasul.png","Santanina Tillah Rasu"],["second-17-miriam-santiago.png","Miriam Defensor Santiago"],["second-17-tecla-ziga.png","Tecla San Andres Ziga"]],"19":[["second-19-hidilyn.png","Hidilyn Diaz"],["second-19-encarnacion-alzona.png","Encarnación Amoranto Alzona"],["second-19-maria-orosa.png","Maria Ylagan Orosa"],["second-19-honoria-sison.png","Dr. Honoria Acosta Sison"],["second-19-lydia-de-vega.png","Lydia de Vega"]],"20":[["second-20-tattooed-woman.png","Tattooed Woman"],["second-20-leona-florentino.png","Leona Josefa Florentino"],["second-20-pelagia-mendoza.png","Pelagia Mendoza"]],"22":[["second-22-maria-ressa.png","Maria Ressa"],["second-22-women-writers.png","Women Writers in Media Now"]]};
function secondHeading(row){
 const n=row.name,t=row.t;
 return ["Heading","Sub-heading","Title","Chapter Title","Name","Date / Org Header","HONORS & LEGACY","Caption Title","Year","Section Title","T’boli Babaylan","Iraya Mangyan Ritual"].includes(n)
 || (t.length<95&&n===t);
}
function figure(item){
 if(!hasPhoto(item))return null;
 const figure=E("figure","ts-exhibit-figure"),photo=E("img","ts-exhibit-inline-photo");
 photo.loading="lazy";photo.src=item.floor==="second"&&item.num===3?images+"figma/babaylan-portrait.png":img(item);photo.alt=item.title;
 photo.onerror=()=>figure.remove();
 figure.append(photo);return figure;
}

function figmaPicture(file,label){
 const frame=E("figure","ts-figma-picture"),photo=E("img");
 photo.src=images+"figma/"+file;photo.alt=label;photo.loading="lazy";photo.decoding="async";
 photo.onerror=()=>frame.remove();
 frame.append(photo,E("figcaption","",label));
 return frame;
}
function narrative(main,rows,item){
 const wrapper=E("div","ts-second-story"),lead=E("div","ts-exhibit-lead");
 const intro=E("div","ts-second-story-text"),cover=(figmaMedia[item.num]||[]).length?null:figure(item);
 lead.append(intro);if(cover)lead.append(cover);wrapper.append(lead);
 const imagesForThisExhibit=figmaMedia[item.num]||[],used=new Set();
 const nameKey=s=>s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 let current=intro,poem=null;
 const poetry=new Set(["I doubt and do not understand","What is the intent of the One","Who created this earth doomed to destruction?","There will be changes on this land;","Some people will take possession of it,","Others will inherit it.","This town shall be destroyed,","This province, this kingdom, this island."]);
 for(const row of rows){
  const n=row.name,t=row.t;
  if(n==="Byline"||n==="Pill Label"||/^Read more/.test(t))continue;
  if(poetry.has(t)){
   if(!poem){poem=E("blockquote","ts-exhibit-poem");current.append(poem);}
   poem.append(E("p","",t));continue;
  }
  const kicker=["Date Label","Section Label","Eyebrow"].includes(n),heading=secondHeading(row);
  if(kicker||heading){
   const section=E("section","ts-story-block");
   section.append(E(kicker?"p":"h3",kicker?"ts-content-kicker":"ts-content-heading",t));
   const matching=imagesForThisExhibit.find(([file,name])=>!used.has(file)&&(nameKey(t)===nameKey(name)||nameKey(t).includes(nameKey(name))));
   const rowbox=E("div",matching?"ts-story-block-spread":"ts-story-block-copy");
   const copy=E("div","ts-story-copy");
   rowbox.append(copy);
   if(matching){rowbox.append(figmaPicture(...matching));used.add(matching[0]);}
   section.append(rowbox);wrapper.append(section);current=copy;poem=null;
   continue;
  }
  current.append(E("p",/^Photo Credit|Caption/i.test(n)?"ts-source-note":"ts-article-paragraph",t));
 }
 const remainder=imagesForThisExhibit.filter(([file])=>!used.has(file));
 if(remainder.length){
  const gallery=E("section","ts-figma-gallery");
  const tiles=E("div","ts-figma-gallery-grid");
  remainder.forEach(([file,name])=>tiles.append(figmaPicture(file,name)));
  gallery.append(tiles);wrapper.append(gallery);
 }
 main.append(wrapper);
}

function melchora(main,rows,item){
 const feature=E("div","ts-melchora-feature"),chapters=E("div","ts-melchora-chapters");
 const top=[];let current=null,isHistory=false;
 const period=new Set(["1896 REVOLUTION","1903–1919","HONORS & LEGACY"]);
 for(const row of rows){
  const n=row.name,t=row.t;
  if(n==="Byline"||n==="Pill Label")continue;
  if(n==="Section Label"||t==="# Historical Chapters"){isHistory=true;chapters.append(E("p","ts-content-kicker","# Historical Chapters"));current=null;continue;}
  if(period.has(t)){
   isHistory=true;current=E("section","ts-melchora-chapter");
   current.append(E("p","ts-chapter-label",t));chapters.append(current);continue;
  }
  if(secondHeading(row)){
   if(isHistory){
    if(!current){current=E("section","ts-melchora-chapter");chapters.append(current);}
   }else{current=E("section","ts-melchora-intro");top.push(current);}
   current.append(E("h3","ts-content-heading",t));continue;
  }
  if(!current){current=E("section","ts-melchora-intro");top.push(current);}
  current.append(E("p","ts-article-paragraph",t));
 }
 if(top[0])feature.append(top[0]);
 const photo=figure(item);if(photo)feature.append(photo);
 if(top[1])feature.append(top[1]);
 top.slice(2).forEach(x=>feature.append(x));
 main.append(feature,chapters);
}
function renderContent(item){
 const body=$("#ts-detail-content");chapterArrowStep=null;body.replaceChildren();
 const grid=E("div","ts-editorial-grid"),main=E("div","ts-editorial-main");
 grid.append(main);body.append(grid);
 const rows=contentLines(item);
 if(item.floor==="second"&&item.num===1){grid.classList.add("ts-editorial-solo");timeline(main);return;}
 if(item.floor==="ground"){
  const chips=E("div","ts-detail-pills");
  rows.filter(x=>x.name==="Pill Label"&&!/GROUND FLOOR|EXHIBIT/i.test(x.t)).forEach(x=>chips.append(E("span","",x.t)));
  if(chips.children.length)main.append(chips);
  const heading=rows.find(x=>x.name==="Sub-heading");
  main.append(E("h2","ts-article-heading",heading?.t||String(item.num).padStart(2,"0")+" — Exhibit Overview"));
  rows.filter(x=>/^Paragraph \d+$/.test(x.name)).forEach(x=>main.append(E("p","ts-article-paragraph",x.t)));
  const values=rows.filter(x=>x.name==="Value");
  if(values.length){
   const aside=E("aside","ts-editorial-facts");aside.setAttribute("aria-label","Exhibit facts");
   values.forEach((x,i)=>{const part=E("div","ts-fact-row");part.append(E("h4","",groundLabels[item.num-1]?.[i]||""),E("p","",x.t));aside.append(part);});
   grid.append(aside);
  }else grid.classList.add("ts-editorial-solo");
  if(item.num===4)renderChapterShowcase(body,rows);
  return;
 }
 grid.classList.add("ts-editorial-solo","ts-second-editorial");
 if(item.num===2)melchora(main,rows,item);else narrative(main,rows,item);
}
function render(item){
 active=item;
 $("#ts-detail-heading").textContent=item.title;
 $("#ts-detail-floor").textContent=(item.floor==="ground"?"GROUND FLOOR":"SECOND FLOOR")+" \u00b7 "+String(item.num).padStart(2,"0")+" / "+String(floors[item.floor].length).padStart(2,"0");
 const photo=$("#ts-detail-photo"),art=$("#ts-detail-art");
 art.replaceChildren(exhibitArt(item));
 if(hasPhoto(item)){
  photo.hidden=false;art.hidden=true;photo.src=img(item);photo.alt=item.title;
  photo.onerror=()=>{photo.hidden=true;art.hidden=false;};
 }else{
  photo.hidden=true;art.hidden=false;photo.removeAttribute("src");photo.alt="";
 }
 const tabs=$("#ts-detail-index");tabs.replaceChildren();
 floors[item.floor].forEach(x=>{
  const b=E("button",x===item?"is-active":"",String(x.num).padStart(2,"0")+" \u00b7 "+x.title);
  b.type="button";b.setAttribute("aria-current",String(x===item));
  b.addEventListener("click",()=>open(x,true));tabs.append(b);
 });
 requestAnimationFrame(()=>{
  const b=tabs.querySelector(".is-active");
  if(b)tabs.scrollTo({
   left:Math.max(0,b.offsetLeft-tabs.offsetLeft),
   behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"
  });
 });
 renderContent(item);
 $("#ts-detail-back").textContent="\u2190 Back to "+(item.floor==="ground"?"Ground Floor":"Second Floor");
 $("#ts-detail-next").textContent=item.num===floors[item.floor].length?(item.floor==="ground"?"Go to Second Floor →":"Back to Second Floor →"):"Next exhibit →";
}

function open(item,push){
 // Do not jump back to the hero on every exhibit change.
 const sameFloor=!!active&&active.floor===item.floor;
 const previousY=window.scrollY;
 if(!active)previousHash=location.hash;
 render(item);main.hidden=true;detail.hidden=false;detail.style.minHeight="";
 if(push)history.pushState({ts:true},"","#ts-"+item.floor+"-"+String(item.num).padStart(2,"0"));
 if(!sameFloor){window.scrollTo({top:0,behavior:"instant"});return;}
 requestAnimationFrame(()=>{
  const maxY=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
  window.scrollTo({top:Math.min(previousY,maxY),behavior:"instant"});
 });
}
function back(push,destinationFloor){
 if(!active)return;
 const floor=destinationFloor||active.floor;
 active=null;detail.hidden=true;detail.style.minHeight="";main.hidden=false;
 if(push)history.pushState({tsMain:true},"",previousHash||"#ts-"+floor);
 requestAnimationFrame(()=>$("#ts-"+floor).scrollIntoView({block:"start"}));
}
function next(direction){
 if(!active)return;const list=floors[active.floor];
 if(direction>0&&active.num===list.length){back(true,active.floor==="ground"?"second":undefined);return;}
 if(direction<0&&active.num===1)return;
 open(list[active.num-1+direction],true);
}
$("#ts-detail-back").addEventListener("click",()=>back(true));
$("#ts-detail-next").addEventListener("click",()=>next(1));
function syncHash(){
 const m=location.hash.match(/^#ts-(ground|second)-([0-9]{2})$/);
 if(m){const item=floors[m[1]][Number(m[2])-1];if(item)open(item,false);}
 else if(active)back(false);
}
addEventListener("popstate",syncHash);syncHash();
document.addEventListener("keydown",e=>{
 if(!active||e.altKey||e.ctrlKey||e.metaKey||root.querySelector("dialog[open]")||e.target.closest("input,textarea,select"))return;
 if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
  e.preventDefault();
  const direction=e.key==="ArrowRight"?1:-1;
  const chapter=$("#ts-chapter-showcase");
  if(active.floor==="ground"&&active.num===4&&chapter&&chapterArrowStep){
   const bounds=chapter.getBoundingClientRect();
   const visible=Math.min(bounds.bottom,window.innerHeight)-Math.max(bounds.top,0);
   if(visible>Math.min(window.innerHeight*.22,160)){chapterArrowStep(direction);return;}
  }
  next(direction);
 }
 else if(e.key==="Escape")back(true);
});
let priorBodyStyles=null;
function lock(){
 if(pageY!==null)return;
 pageY=scrollY;
 const b=document.body,html=document.documentElement;
 priorBodyStyles={position:b.style.position,top:b.style.top,width:b.style.width,left:b.style.left,
   right:b.style.right,overflow:b.style.overflow,gutter:html.style.scrollbarGutter};
 html.style.scrollbarGutter="stable";
 b.style.position="fixed";b.style.top=(-pageY)+"px";b.style.left="0";b.style.right="auto";
 b.style.width=html.clientWidth+"px";b.style.overflow="hidden";
}
function unlock(){
 if(pageY===null||root.querySelector("dialog[open]"))return;
 const y=pageY,b=document.body,html=document.documentElement,s=priorBodyStyles;
 pageY=null;priorBodyStyles=null;
 for(const k of ["position","top","width","left","right","overflow"])b.style[k]=s[k];
 html.style.scrollbarGutter=s.gutter;
 const old=html.style.scrollBehavior;html.style.scrollBehavior="auto";scrollTo(0,y);html.style.scrollBehavior=old;
}
const quizKey="kyusi-museo/tandang-sora/quiz-v1";
let state={answers:[null,null,null,null,null],current:0,score:null,submitted:false,stamp:false};
try{const saved=JSON.parse(localStorage.getItem(quizKey)||"null");if(saved&&Array.isArray(saved.answers)&&saved.answers.length===5){
 state.answers=saved.answers.map(x=>Number.isInteger(x)&&x>=0&&x<4?x:null);
 state.current=Math.max(0,Math.min(4,Number(saved.current)||0));
 state.submitted=!!saved.submitted&&Number.isInteger(saved.score);state.score=state.submitted?saved.score:null;
 state.stamp=!!saved.stamp||(state.submitted&&state.score>=4);
}}catch(_){}
const save=()=>{try{localStorage.setItem(quizKey,JSON.stringify(state));}catch(_){}};
function earned(){
 let bahay=false;
 try{for(const key of ["kyusi-museo/bahay-modernismo/figma-quiz-v2","kyusi-museo/bahay-modernismo/quiz-v1"]){if(JSON.parse(localStorage.getItem(key)||"null")?.stamp)bahay=true;}}catch(_){}
 return [false,bahay,false,state.stamp,false];
}
const names=["Presidential Car Museum","Bahay Modernismo","Quezon Heritage House","Tandang Sora Women's Museum","Libingan ni Manuel L. Quezon"];
const icons=[
 '<path d="m5 11 1.5-4h11L19 11M5 11H4a1 1 0 0 0-1 1v6h2m14-7h1a1 1 0 0 1 1 1v6h-2M5 18h14M5 11h14M5 16h2m10 0h2M7 18v2M17 18v2"/>',
 '<path d="M3 11 12 4l9 7v9H3zM9 20v-7h6v7M7 11h2m6 0h2"/>',
 '<path d="m3 10 9-6 9 6M5 10v10m14-10v10M2 20h20M9 20v-7h6v7M3 10h18"/>',
 '<circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V22m-4-3.5h8"/>',
 '<path d="m10 4 2-2 2 2 2 15H8zM7 19h10v3H7z"/>'
];
const svgIcon=path=>'<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
function passport(){
 const stamps=earned(),count=stamps.filter(Boolean).length;
 $("#ts-stamp-count").textContent=count+"/5";$("#ts-meter-fill").style.width=(count*20)+"%";
 $("#ts-passport-summary").textContent=count+" of 5 stamps collected";
 const grid=$("#ts-passport-stamps");grid.replaceChildren();
 names.forEach((name,i)=>{
  const c=E("div","ts-stamp"+(stamps[i]?" is-earned":""));
  c.setAttribute("aria-label",name+(stamps[i]?", stamp earned":", not collected"));
  const badge=E("span","ts-stamp-badge"),circle=E("span","ts-stamp-circle");
  badge.innerHTML=svgIcon(stamps[i]?'<path d="m5 12 4 4 10-10"/>':'<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>');
  circle.innerHTML=svgIcon(icons[i]);
  c.append(badge,circle,E("strong","",name));
  grid.append(c);
 });
}
const quizDialog=$("#ts-quiz-dialog"),passportDialog=$("#ts-passport-dialog");
function showQuiz(){
 const done=state.submitted,i=state.current,item=data.quiz[i],target=$("#ts-quiz-answers");
 target.replaceChildren();
 $("#ts-quiz-progress").textContent=done?"YOUR RESULT":"QUESTION "+(i+1)+" OF 5";
 $("#ts-question-title").textContent=done?"Your result":item.q;
 if(!done)item.options.forEach((text,choice)=>{
  const label=E("label","ts-option"),radio=E("input");radio.type="radio";radio.name="ts-answer";radio.value=choice;radio.checked=state.answers[i]===choice;
  radio.addEventListener("change",()=>{state.answers[i]=choice;save();$("#ts-quiz-feedback").textContent="";});
  label.append(radio,E("span","",text));target.append(label);
 });
 $("#ts-quiz-feedback").textContent=done?"You scored "+state.score+"/5. "+(state.score>=4?"Your E-QC stamp is collected!":"Score 4 or 5 to earn your stamp. You can retake the quiz."):"";
 $("#ts-quiz-next").hidden=done;$("#ts-quiz-next").textContent=i===4?"Claim E-QC Stamp \u2192":"Next \u2192";
 $("#ts-quiz-retake").hidden=!done;passport();
}
$("#ts-quiz-form").addEventListener("submit",e=>{
 e.preventDefault();if(state.submitted)return;const i=state.current;
 if(state.answers[i]===null){$("#ts-quiz-feedback").textContent="Select an answer to continue.";return;}
 if(i<4){state.current=i+1;save();showQuiz();return;}
 state.score=data.quiz.reduce((s,x,index)=>s+(state.answers[index]===x.answer?1:0),0);
 state.submitted=true;if(state.score>=4)state.stamp=true;save();showQuiz();
 if(state.score>=4){quizDialog.close();passport();passportDialog.showModal();lock();}
});
$("#ts-quiz-retake").addEventListener("click",()=>{
 state.answers=[null,null,null,null,null];state.current=0;state.score=null;state.submitted=false;save();showQuiz();
});
$("#ts-quiz-open").addEventListener("click",()=>{showQuiz();quizDialog.showModal();lock();});
$("#ts-passport-open").addEventListener("click",()=>{passport();passportDialog.showModal();lock();});
$("#ts-quiz-close").addEventListener("click",()=>quizDialog.close());
$("#ts-passport-close").addEventListener("click",()=>passportDialog.close());
$("#ts-passport-done").addEventListener("click",()=>passportDialog.close());
for(const dialog of [quizDialog,passportDialog]){
 dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener("close",()=>requestAnimationFrame(unlock));
}
passport();
})();