/* Shared passport, quiz, and stamp handling across the three pages. */
(()=>{"use strict";
const root=document.getElementById("ts-museum"),data=window.TANDANG_SORA_DATA;
if(!root||!data)return;
const $=s=>root.querySelector(s);
const E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
let pageY=null;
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