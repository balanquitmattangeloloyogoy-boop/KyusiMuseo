/* Tandang Sora exhibit interactions
 * Builds the ground-floor and second-floor exhibit content from TANDANG_SORA_DATA.
 * Keeps floor navigation, selected exhibits, and chapter controls in sync.
 */
(()=> {
"use strict";
const root=document.getElementById("ts-museum"),data=window.TANDANG_SORA_DATA;
if(!root||!data)return;
document.body.classList.add("ts-page");
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
const E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const images=root.dataset.images,ground=data.exhibits.filter(x=>x.floor==="ground"),second=data.exhibits.filter(x=>x.floor==="second"),floors={ground,second};
const main=$("#ts-main"),detail=$("#ts-detail"),currentFloor=root.dataset.floor;
let active=null,previousHash="",chapterArrowStep=null;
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
const floorIndex={ground:0,second:0};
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
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 row.scrollTo({left:target.offsetLeft-cards[0].offsetLeft,behavior:reduced?"auto":"smooth"});
}
// Counter follows the selected exhibit, not the leftmost visible card.
// This allows 24 / 24 even when the strip cannot physically scroll further.
for(const floor of [currentFloor]){
 const row=$("#ts-"+floor+"-cards");floors[floor].forEach(x=>row.append(makeCard(x)));
 updateCount(floor);
}
$$("[data-floor-nav]").forEach(b=>b.addEventListener("click",()=>moveFloor(b.dataset.floorNav,Number(b.dataset.dir))));
if("ResizeObserver" in window){
 const observer=new ResizeObserver(()=>updateCount(currentFloor));
 observer.observe($("#ts-"+currentFloor+"-cards"));
}else{
 addEventListener("resize",()=>updateCount(currentFloor));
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
const tsHero3x=(item)=>{const m={ground:{2:"hero-ground-02-3x.png",3:"hero-ground-03-3x.png"},second:{14:"hero-second-14-3x.png",15:"hero-second-15-3x.png",23:"hero-second-23-3x.png",24:"hero-second-24-3x.png"}};const f=(m[item.floor]||{})[item.num];return f?images+f:img(item);};
function render(item){
 active=item;
 $("#ts-detail-heading").textContent=item.title;
 $("#ts-detail-floor").textContent=(item.floor==="ground"?"GROUND FLOOR":"SECOND FLOOR")+" \u00b7 "+String(item.num).padStart(2,"0")+" / "+String(floors[item.floor].length).padStart(2,"0");
 const photo=$("#ts-detail-photo"),art=$("#ts-detail-art");
 art.replaceChildren(exhibitArt(item));
 if(hasPhoto(item)){
  photo.hidden=false;art.hidden=true;photo.style.objectPosition=(item.floor==="second"&&item.num===15)?"center top":"center 40%";photo.src=tsHero3x(item);photo.alt=item.title;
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
 $("#ts-detail-next").textContent=item.num===floors[item.floor].length?(currentFloor==="ground"?"Go to Second Floor →":"Back to Second Floor →"):"Next exhibit →";
}

function open(item,push){
 // Do not jump back to the hero on every exhibit change.
 const sameFloor=!!active&&active.floor===item.floor;
 const previousY=window.scrollY;
 if(!active)previousHash=location.hash;
 render(item);main.hidden=true;detail.hidden=false;detail.style.minHeight="";
 // Update the shared floating menu after switching from the floor overview to this hero.
 requestAnimationFrame(()=>window.dispatchEvent(new Event("resize")));
 if(push)history.pushState({ts:true},"","#ts-"+item.floor+"-"+String(item.num).padStart(2,"0"));
 if(!sameFloor){window.scrollTo({top:0,behavior:"instant"});return;}
 requestAnimationFrame(()=>{
  const maxY=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
  window.scrollTo({top:Math.min(previousY,maxY),behavior:"instant"});
 });
}
// Exhibit details are reached from the continuous Women's Museum landing page.
// Both exit buttons return to a landing-page section, not a separate floor listing.
function openLandingFloor(floor){
 const landingLink=root.querySelector(".ts-floor-breadcrumb a");
 if(!landingLink)return;
 const landingUrl=new URL(landingLink.href,window.location.href);
 landingUrl.hash="ts-"+floor;
 window.location.assign(landingUrl.href);
}
function back(push){
 openLandingFloor(currentFloor);
}
function next(direction){
 if(!active)return;
 const list=floors[currentFloor];
 if(direction>0&&active.num===list.length){
  openLandingFloor("second");
  return;
 }
 if(direction<0&&active.num===1)return;
 open(list[active.num-1+direction],true);
}
// Keep the floating menu clear of the sticky exhibit numbers, including
// at browser zoom levels where the index grows taller.
function positionExhibitFloatingMenu(){
 const toggle=document.getElementById("floatingNavToggle");
 const index=$("#ts-detail-index");
 if(!toggle||detail.hidden||!index)return;
 const box=index.getBoundingClientRect();
 // When the index sticks to the viewport, position the button below it.
 if(box.top<=2&&box.bottom>0){
  toggle.style.top=Math.ceil(box.bottom+12)+"px";
 }else{
  toggle.style.removeProperty("top");
 }
}
window.addEventListener("scroll",()=>requestAnimationFrame(positionExhibitFloatingMenu),{passive:true});
window.addEventListener("resize",()=>requestAnimationFrame(positionExhibitFloatingMenu),{passive:true});
requestAnimationFrame(positionExhibitFloatingMenu);
$("#ts-detail-back").addEventListener("click",()=>back(true));
$("#ts-detail-next").addEventListener("click",()=>next(1));
function syncHash(){
 const found=location.hash.match(/^#ts-(ground|second)-([0-9]{2})$/);
 if(found&&found[1]!==currentFloor){location.replace(root.dataset.otherFloorUrl+location.hash);return;}
 if(found){const item=floors[currentFloor][Number(found[2])-1];if(item)open(item,false);}
 else if(active)back(false);
}
addEventListener("popstate",syncHash);syncHash();
document.addEventListener("keydown",e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||root.querySelector("dialog[open]")||
    e.target.closest("input,textarea,select,[contenteditable='true']"))return;
 const direction=(e.key==="ArrowLeft"||e.key==="<")?-1:(e.key==="ArrowRight"||e.key===">")?1:0;
 if(!active){
  if(direction&&(!e.target.closest("a,button")||e.target.closest("[data-floor-nav]"))){
   e.preventDefault();moveFloor(currentFloor,direction);
  }else if(e.key==="Enter"&&(!e.target.closest("a,button,summary")||e.target.closest("[data-floor-nav]"))){
   e.preventDefault();open(floors[currentFloor][floorIndex[currentFloor]],true);
  }
  return;
 }
 if(direction){
  e.preventDefault();
  const chapter=$("#ts-chapter-showcase");
  if(currentFloor==="ground"&&active.num===4&&chapter&&chapterArrowStep){
   const bounds=chapter.getBoundingClientRect();
   const visible=Math.min(bounds.bottom,window.innerHeight)-Math.max(bounds.top,0);
   if(visible>Math.min(window.innerHeight*.22,160)){chapterArrowStep(direction);return;}
  }
  next(direction);
 }else if(e.key==="Escape"){e.preventDefault();back(true);}
});
})();