(()=>{
"use strict";
const root=document.getElementById("ts-museum"),data=window.TANDANG_SORA_DATA;
if(!root||!data)return;
document.body.classList.add("ts-page");
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
const E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const images=root.dataset.images,ground=data.exhibits.filter(x=>x.floor==="ground"),second=data.exhibits.filter(x=>x.floor==="second"),floors={ground,second};
const main=$("#ts-main"),detail=$("#ts-detail");
let active=null,previousHash="",pageY=null;
// Image files numbered 05-09 were imported without leading zeros. The
// 01 timeline thumbnail and 10-24 files in this branch are placeholder
// images, so they must never be presented as exhibit photographs.
const hasPhoto=x=>x.floor==="ground"||(x.floor==="second"&&x.num>=2&&x.num<=9);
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
  const era=eras[i];section.replaceChildren();section.append(E("h3","",era.title));
  const list=E("ol","ts-era-events");
  (era.content||[]).forEach(row=>{if(row.text?.trim())list.append(E("li","",row.text.trim()));});
  section.append(list);
  [...tabs.children].forEach((b,j)=>b.setAttribute("aria-pressed",String(j===i)));
 }
 eras.forEach((era,i)=>{
  const button=E("button","",era.title);button.type="button";
  button.addEventListener("click",()=>select(i));tabs.append(button);
 });
 if(eras.length)select(0);
}
// The Figma file's imported content contains chapter 01 of 12. Keep that
// copy exact. The other 11 designs have not been imported as text/images;
// show numbered slots rather than fabricating titles or artwork.
function renderChapterShowcase(parent,rows){
 const chapter=rows.find(x=>x.name==="Chapter Title");
 if(!chapter)return;
 const description=rows.find(x=>x.name==="Chapter Paragraph");
 const section=E("section","ts-chapter-showcase");
 section.id="ts-chapter-showcase";
 section.setAttribute("aria-label","Alma Karlin's world journey chapter showcase");
 const top=E("div","ts-chapter-head");
 const heading=E("div","ts-chapter-heading");
 heading.append(
  E("p","ts-kicker",rows.find(x=>x.name==="Eyebrow")?.t||"ALMA KARLIN'S WORLD JOURNEY"),
  E("h2","",rows.find(x=>x.name==="Heading")?.t||"Chapters of Her Odyssey")
 );
 const ctrls=E("div","ts-chapter-controls");
 const count=E("span","ts-chapter-count","01 / 12");
 const previous=E("button","ts-chapter-arrow","\u2190"),next=E("button","ts-chapter-arrow","\u2192");
 previous.type="button";next.type="button";
 previous.setAttribute("aria-label","Previous chapter");
 next.setAttribute("aria-label","Next chapter");
 ctrls.append(count,previous,next);top.append(heading,ctrls);
 const spotlight=E("article","ts-chapter-spotlight");
 const index=E("p","ts-chapter-index","CHAPTER 01 / 12");
 const title=E("h3","ts-chapter-title",chapter.t);
 const content=E("p","ts-chapter-copy",description?.t||"");
 spotlight.append(index,title,content);
 const rail=E("div","ts-chapter-rail");
 rail.setAttribute("aria-label","Chapter thumbnails");
 rail.setAttribute("role","group");
 const cards=[];
 let current=0;
 for(let n=0;n<12;n++){
  const button=E("button","ts-chapter-thumb");
  button.type="button";
  button.append(E("span","ts-chapter-thumb-index",String(n+1).padStart(2,"0")+" / 12"),
                E("span","ts-chapter-thumb-title",n===0?chapter.t:"Chapter "+String(n+1).padStart(2,"0")));
  button.setAttribute("aria-label","Show chapter "+(n+1)+" of 12");
  button.addEventListener("click",()=>select(n));
  rail.append(button);cards.push(button);
 }
 function select(n){
  current=Math.max(0,Math.min(11,n));
  count.textContent=String(current+1).padStart(2,"0")+" / 12";
  index.textContent="CHAPTER "+String(current+1).padStart(2,"0")+" / 12";
  title.textContent=current===0?chapter.t:"Chapter "+String(current+1).padStart(2,"0");
  content.textContent=current===0?(description?.t||""):
    "This chapter's original Figma text and image have not been included in the imported exhibit files.";
  spotlight.classList.toggle("ts-chapter-unavailable",current!==0);
  previous.disabled=current===0;next.disabled=current===11;
  cards.forEach((button,i)=>{
   button.classList.toggle("is-active",i===current);
   button.setAttribute("aria-pressed",String(i===current));
  });
  // Keep the selected thumbnail visible without moving the whole page.
  const button=cards[current];
  if(button&&rail.scrollTo){
   rail.scrollTo({left:Math.max(0,button.offsetLeft-cards[0].offsetLeft-rail.clientWidth/3),behavior:"smooth"});
  }
 }
 previous.addEventListener("click",()=>select(current-1));
 next.addEventListener("click",()=>select(current+1));
 section.append(top,spotlight,rail);parent.append(section);select(0);
}
function renderContent(item){
 const body=$("#ts-detail-content");body.replaceChildren();
 const grid=E("div","ts-editorial-grid"),main=E("div","ts-editorial-main");
 grid.append(main);body.append(grid);
 const rows=contentLines(item);
 if(item.floor==="second"&&item.num===1){
  grid.classList.add("ts-editorial-solo");timeline(main);return;
 }
 if(item.floor==="ground"){
  const chips=E("div","ts-detail-pills");
  rows.filter(x=>x.name==="Pill Label"&&!/GROUND FLOOR|EXHIBIT/i.test(x.t)).forEach(x=>chips.append(E("span","",x.t)));
  if(chips.children.length)main.append(chips);
  const heading=rows.find(x=>x.name==="Sub-heading");
  main.append(E("h2","ts-article-heading",heading?.t||String(item.num).padStart(2,"0")+" \u2014 Exhibit Overview"));
  rows.filter(x=>/^Paragraph \d+$/.test(x.name)).forEach(x=>main.append(E("p","ts-article-paragraph",x.t)));
  // Exhibit 04's complete chapter feature is inserted after the two-column overview.
  const values=rows.filter(x=>x.name==="Value");
  if(values.length){
   const aside=E("aside","ts-editorial-facts");aside.setAttribute("aria-label","Exhibit facts");
   values.forEach((x,i)=>{
    const part=E("div","ts-fact-row");
    part.append(E("h4","",groundLabels[item.num-1]?.[i]||""),E("p","",x.t));aside.append(part);
   });
   grid.append(aside);
  }else grid.classList.add("ts-editorial-solo");
  if(item.num===4)renderChapterShowcase(body,rows);
 }else{
  grid.classList.add("ts-editorial-solo");
  for(const row of rows){
   const n=row.name,t=row.t;
   if(n==="Byline"||n==="Pill Label"||/^Read more/.test(t))continue;
   if(["Date Label","Section Label","Eyebrow"].includes(n)){
    main.append(E("p","ts-content-kicker",t));continue;
   }
   const heading=["Heading","Sub-heading","Title","Chapter Title","Name","Date / Org Header","HONORS & LEGACY","Caption Title","Year","Section Title"].includes(n)||
      (t.length<90&&n===t&&t===t.toUpperCase());
   main.append(E(heading?"h3":"p",heading?"ts-content-heading":/^Photo Credit|Caption/.test(n)?"ts-source-note":"ts-article-paragraph",t));
  }
 }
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
  if(b){
   const rect=b.getBoundingClientRect(),parent=tabs.getBoundingClientRect();
   if(rect.left<parent.left)tabs.scrollLeft+=rect.left-parent.left-16;
   else if(rect.right>parent.right)tabs.scrollLeft+=rect.right-parent.right+16;
  }
 });
 renderContent(item);
 $("#ts-detail-back").textContent="\u2190 Back to "+(item.floor==="ground"?"Ground Floor":"Second Floor");
 $("#ts-detail-next").textContent=item.num===floors[item.floor].length?"Back to Museum Overview \u2192":"Next exhibit \u2192";
}
function open(item,push){
 const isSwitch=!!active;
 const previousY=window.scrollY;
 if(!isSwitch)previousHash=location.hash;
 // The browser clamps scroll as soon as the old article disappears.
 // Preserve enough document height before replacing it so tab/Next
 // navigation keeps the reader at the same position.
 if(isSwitch){
  detail.style.minHeight=Math.max(window.innerHeight,previousY+window.innerHeight+80)+"px";
 }
 render(item);main.hidden=true;detail.hidden=false;
 if(push)history.pushState({ts:true},"","#ts-"+item.floor+"-"+String(item.num).padStart(2,"0"));
 if(isSwitch){
  // The hero and index are already in the page: preserve the reader's
  // position when switching tabs, pressing Next, or using arrow keys.
  requestAnimationFrame(()=>{
   const limit=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
   window.scrollTo({top:Math.min(previousY,limit),behavior:"instant"});
  });
 }else{
  window.scrollTo({top:0,behavior:"instant"});
 }
}
function back(push){
 if(!active)return;
 const floor=active.floor;
 active=null;detail.hidden=true;detail.style.minHeight="";main.hidden=false;
 if(push)history.pushState({tsMain:true},"",previousHash||"#ts-"+floor);
 requestAnimationFrame(()=>$("#ts-"+floor).scrollIntoView({block:"start"}));
}
function next(direction){
 if(!active)return;const list=floors[active.floor];
 if(direction>0&&active.num===list.length){back(true);return;}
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
 if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();next(e.key==="ArrowRight"?1:-1);}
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