(()=>{
"use strict";
const root=document.getElementById("ts-museum"),data=window.TANDANG_SORA_DATA;
if(!root||!data)return;
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
const E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
const images=root.dataset.images,ground=data.exhibits.filter(x=>x.floor==="ground"),second=data.exhibits.filter(x=>x.floor==="second"),floors={ground,second};
const main=$("#ts-main"),detail=$("#ts-detail");
let active=null,previousHash="",pageY=null;
const img=x=>images+x.image;
function makeCard(item){
 const b=E("button","ts-exhibit-card");b.type="button";b.setAttribute("aria-label","Open "+item.title);
 const photo=E("img");photo.src=img(item);photo.loading="lazy";photo.alt=item.title;
 photo.onerror=()=>{photo.onerror=null;photo.src=images+"hero.png";};
 const info=E("span","ts-card-info");info.append(E("span","ts-card-title",item.title),E("span","ts-card-meta",String(item.num).padStart(2,"0")+" · Exhibit"));
 b.append(photo,E("span","ts-card-shade"),info,E("span","ts-card-arrow","→"));
 b.addEventListener("click",()=>open(item,true));return b;
}
function updateCount(floor){
 const el=$("#ts-"+floor+"-cards"),cards=[...el.children];if(!cards.length)return;
 const left=el.getBoundingClientRect().left;
 const index=cards.reduce((prev,c,i)=>Math.abs(c.getBoundingClientRect().left-left)<Math.abs(cards[prev].getBoundingClientRect().left-left)?i:prev,0);
 $("#ts-"+floor+"-count").textContent=String(index+1).padStart(2,"0")+" / "+String(cards.length).padStart(2,"0");
 $('[data-floor-nav="'+floor+'"][data-dir="-1"]').disabled=index===0;
 $('[data-floor-nav="'+floor+'"][data-dir="1"]').disabled=index===cards.length-1;
}
function moveFloor(floor,direction){
 const el=$("#ts-"+floor+"-cards"),cards=[...el.children];if(!cards.length)return;
 const left=el.getBoundingClientRect().left;
 const i=cards.reduce((prev,c,n)=>Math.abs(c.getBoundingClientRect().left-left)<Math.abs(cards[prev].getBoundingClientRect().left-left)?n:prev,0);
 cards[Math.max(0,Math.min(cards.length-1,i+direction))].scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth",inline:"start",block:"nearest"});
}
for(const floor of ["ground","second"]){
 const row=$("#ts-"+floor+"-cards");floors[floor].forEach(x=>row.append(makeCard(x)));
 row.addEventListener("scroll",()=>updateCount(floor),{passive:true});
 row.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();moveFloor(floor,e.key==="ArrowLeft"?-1:1);}});
 updateCount(floor);
}
$$("[data-floor-nav]").forEach(b=>b.addEventListener("click",()=>moveFloor(b.dataset.floorNav,Number(b.dataset.dir))));
const denyNames=new Set(["Brand / Logo","Footer Quote","Summary","Phone Text","Email Text","Location Text","Arrow","Counter","Chapter Number"]);
const navigation=new Set(["Home","Museums","About","Bibliography","Contacts","Kyusi Museo","Read more →","Next exhibit →","← Back to Ground Floor","← Back to Second Floor"]);
for(const item of data.exhibits)navigation.add(item.title);
function contentFor(item){
 const found=new Set(),parts=[];
 for(const row of item.details||[]){
  const text=(row.text||"").trim(),name=row.name||"";
  if(!text||found.has(name+"|"+text)||denyNames.has(name)||navigation.has(text))continue;
  if(text.length<11&&name!=="Heading"&&name!=="Title")continue;
  if(text==="GROUND FLOOR"||text==="SECOND FLOOR"||text==="Read more →"||text==="EXHIBIT 01")continue;
  if(/^(0?[1-9]|1[0-9]|2[0-4])$/.test(text))continue;
  if(text.startsWith("GROUND FLOOR ·")||text.startsWith("SECOND FLOOR ·")||text.startsWith("← Back")||text.startsWith("EXHIBIT "))continue;
  if(name==="Pill Label"||name==="Photo Credit"||name==="Caption"&&text.length<28)continue;
  const titleType=["Heading","Sub-heading","Title","Name","Section Label","Chapter Title","Caption Title","Date / Org Header","Date Label","HONORS & LEGACY","Eyebrow","Year"].some(x=>name===x||name.startsWith(x+" "));
  const paragraphType=["Paragraph","Description","Body","Value","Intro","Text","Chapter Paragraph","Tagline","Caption","Fact","Story","Summary"].some(x=>name===x||name.startsWith(x+" "));
  if(!titleType&&!paragraphType&&text.length<70)continue;
  parts.push({name,text,heading:titleType});found.add(name+"|"+text);
 }
 return parts;
}
function render(item){
 active=item;$("#ts-detail-heading").textContent=item.title;
 $("#ts-detail-floor").textContent=(item.floor==="ground"?"GROUND FLOOR":"SECOND FLOOR")+" · "+String(item.num).padStart(2,"0")+" / "+String(floors[item.floor].length).padStart(2,"0");
 const photo=$("#ts-detail-photo");photo.src=img(item);photo.alt=item.title;
 photo.onerror=()=>{photo.onerror=null;photo.src=images+"hero.png";};
 const index=$("#ts-detail-index");index.replaceChildren();
 floors[item.floor].forEach(x=>{
  const b=E("button",x===item?"is-active":"",String(x.num).padStart(2,"0")+" · "+x.title);b.type="button";
  b.setAttribute("aria-current",x===item?"true":"false");
  b.addEventListener("click",()=>open(x,true));index.append(b);
  if(x===item)requestAnimationFrame(()=>b.scrollIntoView({block:"nearest",inline:"center"}));
 });
 const body=$("#ts-detail-content");body.replaceChildren();
 for(const part of contentFor(item).slice(0,150)){
  const box=E("article","ts-article-entry"+(["Paragraph 1","Intro 1"].includes(part.name)?" is-intro":""));
  if(part.heading){box.append(E("p","ts-detail-label",part.name),E("h2","",part.text));}
  else{if(["Value","Tagline","Caption"].includes(part.name))box.append(E("p","ts-detail-label",part.name));box.append(E("p","",part.text));}
  body.append(box);
 }
 if(!body.children.length)body.append(E("article","ts-article-entry is-intro",item.title));
 $("#ts-detail-back").textContent="← Back to "+(item.floor==="ground"?"Ground Floor":"Second Floor");
}
function open(item,push){
 if(!active)previousHash=location.hash;
 render(item);main.hidden=true;detail.hidden=false;
 if(push)history.pushState({ts:true},"","#ts-"+item.floor+"-"+String(item.num).padStart(2,"0"));
 window.scrollTo(0,0);
}
function back(push){
 if(!active)return;const floor=active.floor;active=null;detail.hidden=true;main.hidden=false;
 if(push)history.pushState({tsMain:true},"",previousHash||"#ts-"+floor);
 requestAnimationFrame(()=>$("#ts-"+floor).scrollIntoView({block:"start"}));
}
function next(direction){
 if(!active)return;const list=floors[active.floor];
 open(list[(active.num-1+direction+list.length)%list.length],true);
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
function lock(){
 if(pageY!==null)return;pageY=scrollY;
 document.body.style.position="fixed";document.body.style.top=(-pageY)+"px";document.body.style.width="100%";
}
function unlock(){
 if(pageY===null||root.querySelector("dialog[open]"))return;
 const y=pageY;pageY=null;document.body.style.position="";document.body.style.top="";document.body.style.width="";scrollTo(0,y);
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
const icons=["▤","⌂","♜","♀","♟"];
function passport(){
 const stamps=earned(),count=stamps.filter(Boolean).length;
 $("#ts-stamp-count").textContent=count+"/5";$("#ts-meter-fill").style.width=(count*20)+"%";
 $("#ts-passport-summary").textContent=count+" of 5 stamps collected";
 const grid=$("#ts-passport-stamps");grid.replaceChildren();
 names.forEach((name,i)=>{
  const c=E("div","ts-stamp"+(stamps[i]?" is-earned":""));
  c.setAttribute("aria-label",name+(stamps[i]?", stamp earned":", not collected"));
  c.append(E("span","ts-stamp-badge",stamps[i]?"✓":"♙"),E("span","ts-stamp-circle",icons[i]),E("strong","",name));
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
 $("#ts-quiz-next").hidden=done;$("#ts-quiz-next").textContent=i===4?"Claim E-QC Stamp →":"Next →";
 $("#ts-quiz-retake").hidden=!done;passport();
}
$("#ts-quiz-form").addEventListener("submit",e=>{
 e.preventDefault();if(state.submitted)return;const i=state.current;
 if(state.answers[i]===null){$("#ts-quiz-feedback").textContent="Select an answer to continue.";return;}
 if(i<4){state.current=i+1;save();showQuiz();return;}
 state.score=data.quiz.reduce((s,x,index)=>s+(state.answers[index]===x.answer?1:0),0);
 state.submitted=true;if(state.score>=4)state.stamp=true;save();showQuiz();
 if(state.score>=4){quizDialog.close();passport();passportDialog.showModal();}
});
$("#ts-quiz-retake").addEventListener("click",()=>{
 state.answers=[null,null,null,null,null];state.current=0;state.score=null;state.submitted=false;save();showQuiz();
});
$("#ts-quiz-open").addEventListener("click",()=>{lock();showQuiz();quizDialog.showModal();});
$("#ts-passport-open").addEventListener("click",()=>{lock();passport();passportDialog.showModal();});
$("#ts-quiz-close").addEventListener("click",()=>quizDialog.close());
$("#ts-passport-close").addEventListener("click",()=>passportDialog.close());
$("#ts-passport-done").addEventListener("click",()=>passportDialog.close());
for(const dialog of [quizDialog,passportDialog]){
 dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener("close",unlock);
}
passport();
})();