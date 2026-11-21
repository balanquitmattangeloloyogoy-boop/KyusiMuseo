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
 // Previously claimed stamps remain earned. A new pass must wait for the Claim button.
 state.stamp=!!saved.stamp;
}}catch(_){}
// Use master's five-stamp passport key while preserving older earned stamps.
const passportKey="kyusimuseo-eqc-stamps-v1";
const passportIds=["presidential","modernismo","heritage","tandang","shrine"];
function readPassportStamps(){
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||"null")||{};}catch(_){return {};}};
 const master=read(passportKey),stamps={};
 passportIds.forEach(id=>stamps[id]=master[id]===true);
 if(read("kyusi-museo/bahay-modernismo/figma-quiz-v2").stamp===true||
    read("kyusi-museo/bahay-modernismo/quiz-v1").stamp===true)stamps.modernismo=true;
 if(read("kyusi-museo/tandang-sora/quiz-v1").stamp===true)stamps.tandang=true;
 return stamps;
}
function claimPassportStamp(id){
 const stamps=readPassportStamps();
 stamps[id]=true;
 try{localStorage.setItem(passportKey,JSON.stringify(stamps));}catch(_){}
}
if(readPassportStamps().tandang)state.stamp=true;
const save=()=>{try{localStorage.setItem(quizKey,JSON.stringify(state));}catch(_){}};
function earned(){
 const stamps=readPassportStamps();
 return passportIds.map(id=>!!stamps[id]);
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
const quizForm=$("#ts-quiz-form");
const quizKicker=quizDialog.querySelector(".ts-dialog-shell > .ts-kicker");
const earnedPanel=E("section","ts-quiz-earned");
earnedPanel.hidden=true;
const earnedTitle=E("h2","ts-quiz-earned-title","You already earned this stamp!");
const earnedDescription=E("p","ts-quiz-earned-description",
 "Congratulations! You have already completed the Tandang Sora Women's Museum quiz and collected its E-QC Passport stamp.");
const earnedDetails=E("p","ts-quiz-earned-description",
 "Your stamp is safely saved. You can explore another museum to collect more stamps, or retake this quiz just for fun. Retaking will not remove your stamp.");
const earnedActions=E("div","ts-quiz-earned-actions");
const viewPassportButton=E("button","ts-primary","View Passport →");
const retakeEarnedButton=E("button","ts-primary ts-primary-ghost","Retake Quiz");
viewPassportButton.type="button";retakeEarnedButton.type="button";
earnedActions.append(viewPassportButton,retakeEarnedButton);
earnedPanel.append(earnedTitle,earnedDescription,earnedDetails,earnedActions);
quizForm.before(earnedPanel);
function openPassport(){
 passport();passportDialog.showModal();lock();
}
function resetQuiz(){
 // Retakes never remove a stamp that was earned earlier.
 state.answers=[null,null,null,null,null];
 state.current=0;state.score=null;state.submitted=false;
 save();showQuiz();
}
function showEarned(){
 quizKicker.textContent="E-QC PASSPORT · STAMP COLLECTED";
 quizForm.hidden=true;earnedPanel.hidden=false;
 passport();
}
function optionBadge(correct){
 const badge=E("span","ts-option-icon "+(correct?"is-correct":"is-wrong"));
 badge.setAttribute("aria-hidden","true");
 badge.innerHTML=correct
  ?'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#173b29" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4 10-10"/></svg>'
  :'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#f87171" stroke-width="3" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>';
 return badge;
}
function showQuiz(){
 earnedPanel.hidden=true;quizForm.hidden=false;
 quizKicker.textContent="QUICK QUIZ · EARN AN E-QC STAMP";
 const done=state.submitted,i=state.current,item=data.quiz[i],target=$("#ts-quiz-answers");
 const choice=state.answers[i],answered=choice!==null;
 target.replaceChildren();
 $("#ts-quiz-progress").textContent=done?"YOUR RESULT":"QUESTION "+(i+1)+" OF 5";
 $("#ts-question-title").textContent=done?"":item.q;
 if(!done){
  item.options.forEach((text,index)=>{
   const correct=index===item.answer;
   const label=E("label","ts-option");
   const radio=E("input");radio.type="radio";radio.name="ts-answer";
   radio.value=String(index);radio.checked=choice===index;
   radio.disabled=answered;
   const caption=E("span","ts-option-text",text);
   label.append(radio,caption);
   if(answered){
    label.classList.add(correct?"is-correct":index===choice?"is-wrong":"is-muted");
    if(correct||index===choice)label.append(optionBadge(correct));
   }
   radio.addEventListener("change",()=>{
    if(state.answers[i]!==null)return;
    state.answers[i]=index;save();showQuiz();
    $("#ts-quiz-next").focus({preventScroll:true});
   });
   target.append(label);
  });
 }else{
  const passed=state.score>=4;
  const heading=E("h2","ts-quiz-result-title",passed?"Congratulations! You passed!":"Not quite there — try again!");
  const score=E("p","ts-quiz-score","Your score: "+state.score+" out of 5 correct answers.");
  const summary=E("p","ts-quiz-score-description",passed
   ?(state.stamp?"Your previously earned stamp is safely saved.":"Great work! You need at least 4 correct answers to earn a stamp, and you made it. Claim your stamp below.")
   :(state.stamp?"Your previously earned stamp is still saved. You can try again to improve your score.":"You need at least 4 out of 5 correct answers to earn a stamp. Review the exhibits and give it another try!"));
  target.append(heading,score,summary);
 }
 const feedback=$("#ts-quiz-feedback");
 feedback.classList.remove("is-correct","is-wrong");
 if(done){
  feedback.textContent=state.score>=4?"QUIZ COMPLETE":"You can retake the quiz to earn the stamp.";
 }else if(answered){
  const correct=choice===item.answer;
  feedback.classList.add(correct?"is-correct":"is-wrong");
  feedback.textContent=correct?"Correct!":"Incorrect. The correct answer is "+item.options[item.answer]+".";
 }else{feedback.textContent="";}
 const next=$("#ts-quiz-next");
 next.hidden=done&&state.score<4;
 next.disabled=!done&&!answered;
 next.textContent=done?(state.stamp?"View E-QC Passport →":"Claim E-QC Stamp →"):"Next →";
 const retry=$("#ts-quiz-retake");retry.hidden=!done||state.score>=4;
 retry.textContent="Try Again →";
 passport();
}
$("#ts-quiz-form").addEventListener("submit",e=>{
 e.preventDefault();
 if(state.submitted){
  if(state.score>=4){
   if(!state.stamp){state.stamp=true;save();}
   claimPassportStamp("tandang");
   quizDialog.close();openPassport();
  }
  return;
 }
 const i=state.current;
 if(state.answers[i]===null){$("#ts-quiz-feedback").textContent="Select an answer to continue.";return;}
 if(i<4){state.current=i+1;save();showQuiz();return;}
 state.score=data.quiz.reduce((sum,q,index)=>sum+(state.answers[index]===q.answer?1:0),0);
 state.submitted=true;
 // Master flow: display the result first. The stamp is only saved on Claim.
 save();showQuiz();
});
// Keyboard shortcut: Enter advances ONLY an answered question. Results
// still require a separate, deliberate Claim click as in master.
quizDialog.addEventListener("keydown",e=>{
 if(e.key!=="Enter"||e.repeat||e.defaultPrevented||quizForm.hidden||state.submitted)return;
 if(state.answers[state.current]===null)return;
 if(e.target.closest("button")&&e.target.id!=="ts-quiz-next")return;
 e.preventDefault();
 quizForm.requestSubmit();
});
$("#ts-quiz-retake").addEventListener("click",resetQuiz);
retakeEarnedButton.addEventListener("click",resetQuiz);
viewPassportButton.addEventListener("click",()=>{
 quizDialog.close();
 openPassport();
});
$("#ts-quiz-open").addEventListener("click",()=>{
 if(state.stamp)showEarned();else showQuiz();
 quizDialog.showModal();lock();
});
$("#ts-passport-open").addEventListener("click",openPassport);
$("#ts-quiz-close").addEventListener("click",()=>quizDialog.close());
$("#ts-passport-close").addEventListener("click",()=>passportDialog.close());
$("#ts-passport-done").addEventListener("click",()=>passportDialog.close());
for(const dialog of [quizDialog,passportDialog]){
 dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
 dialog.addEventListener("close",()=>requestAnimationFrame(unlock));
}
passport();
})();