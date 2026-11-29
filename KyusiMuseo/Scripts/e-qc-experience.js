/* E-QC Passport & Museum Quiz
 * Shared quiz flow across museums. Keep answer keys and stamp logic consistent.
 * Passing score: 4 of 5 correct answers; stamps persist in localStorage.
 */
(function(){
'use strict';
// QUIZ DATA: museum identifiers, questions, choices, and correct answer indices.
var museums=[
{id:'presidential',name:'Presidential Car Museum',icon:'🚘',questions:[
['What can you see inside the Presidential Car Museum?',['Animals','Presidential cars','Paintings only','Toys'],1],
['Where is the Presidential Car Museum located?',['Quezon Memorial Circle','Manila Zoo','Luneta Park','Rizal Park'],0],
['Who used the cars displayed in the museum?',['Teachers','Doctors','Philippine presidents','Athletes'],2],
['What is the Filipino name of the Presidential Car Museum?',['Museo ng Sining','Museo ng Pampangulong Sasakyan','Museo ng Kasaysayan','Museo ng mga Bata'],1],
['What does the museum also promote through its TASK Central Hub?',['Road safety','Cooking','Dancing','Sports'],0]]},
{id:'modernismo',name:'Bahay Modernismo',icon:'⌂',questions:[
['What does Bahay Modernismo showcase?',['Ancient dinosaurs','Modern homes and lifestyle','Sea animals','Space vehicles'],1],
['During what period does the museum focus on modern living?',['1500s–1600s','1700s–1800s','1950s–1960s','2000s–2020s'],2],
['What type of house is the museum built in?',['Bungalow','Castle','Treehouse','Apartment building'],0],
['What appliance changed how Filipino families enjoyed entertainment?',['Refrigerator','Television','Washing machine','Electric fan'],1],
['What city does the museum mainly talk about?',['Cebu City','Davao City','Quezon City','Baguio City'],2]]},
{id:'heritage',name:'Quezon Heritage House',icon:'♜',questions:[
['Whose former home is the Quezon Heritage House?',['Jose Rizal','Manuel L. Quezon','Emilio Aguinaldo','Andres Bonifacio'],1],
['What can visitors see inside the house?',['Family furniture','Farm animals','Space rockets','Sports equipment'],0],
['What was the house used for by the Quezon family?',['School','Hospital','Weekend home','Shopping mall'],2],
['What kind of staircase can be found inside the house?',['Spiral staircase','Wooden ladder','Escalator','Moving stairs'],0],
['Who was the wife of President Manuel L. Quezon?',['Gabriela Silang','Melchora Aquino','Doña Aurora Quezon','Gregoria de Jesus'],2]]},
{id:'tandang',name:'Tandang Sora Women’s Museum',icon:'♀',questions:[
['Who is Tandang Sora?',['Melchora Aquino','Gabriela Silang','Maria Clara','Teresa Magbanua'],0],
['What is Tandang Sora known as?',['Mother of the Philippine Revolution','Mother of Philippine Music','Queen of the Philippines','First Filipino President'],0],
['What does the museum celebrate?',['Women’s contributions','Car racing','Modern technology','Philippine sports'],0],
['What does the museum promote?',['Women’s rights and freedom','Video games','Shopping','Cooking competitions'],0],
['What is the main purpose of the museum?',['To honor Filipino women','To display expensive cars','To teach mathematics','To sell clothes'],0]]},
{id:'shrine',name:'Libingan ni Manuel L. Quezon',icon:'♙',questions:[
['Whose remains are kept inside the Quezon Memorial Shrine?',['Jose Rizal','Manuel L. Quezon','Andres Bonifacio','Emilio Aguinaldo'],1],
['How many tall pillars does the monument have?',['One','Two','Three','Four'],2],
['What do the three pillars represent?',['Luzon, Visayas, and Mindanao','Three Philippine presidents','Three historical events','Three cities'],0],
['What statues can be seen on top of the monument?',['Three soldiers','Three kings','Three children','Three mourning angels'],3],
['Who is also buried in the shrine with Manuel L. Quezon?',['Melchora Aquino','Doña Aurora Aragon Quezon','Gabriela Silang','Gregoria de Jesus'],1]]}
];
// PERSISTENCE: save earned stamps in the visitor's browser (per origin).
var key='kyusimuseo-eqc-stamps-v1',stamps={};
function loadStamps(){try{stamps=JSON.parse(localStorage.getItem(key))||{};
}catch(e){stamps={};
}}
loadStamps();
var museum=document.querySelector('.pcmuseum')?museums[0]:
 document.querySelector('#bm')?museums[1]:
 document.querySelector('.qh-page')?museums[2]:
 document.querySelector('#ts-museum')?museums[3]:
 document.querySelector('.qms-page')?museums[4]:null;
if(!museum)return;
var controls=document.querySelector('.km-floating-actions');
if(controls&&controls.parentElement!==document.body)document.body.appendChild(controls);

// MODAL UI: created once and shared by the passport and quiz views.
var overlay=document.createElement('div');
overlay.className='eqc-overlay';
overlay.hidden=true;
overlay.innerHTML='<div class="eqc-modal" role="dialog" aria-modal="true" aria-labelledby="eqc-title" tabindex="-1"><button class="eqc-x" type="button" aria-label="Close">×</button><div id="eqc-content"></div></div>';
document.body.appendChild(overlay);
var modal=overlay.querySelector('.eqc-modal'),content=overlay.querySelector('#eqc-content'),index=0,selected=-1,score=0,previous=null;
function el(tag,cls,txt){var x=document.createElement(tag);
if(cls)x.className=cls;
if(txt!==undefined)x.textContent=txt;
return x}
function add(parent,tag,cls,txt){var x=el(tag,cls,txt);
parent.appendChild(x);
return x}
function open(){previous=document.activeElement;
overlay.hidden=false;
document.body.classList.add('eqc-open');
modal.focus()}
function close(){overlay.hidden=true;
document.body.classList.remove('eqc-open');
if(previous&&previous.focus)previous.focus()}
function updatePill(){
 var n=museums.filter(function(m){return stamps[m.id]}).length;
 document.querySelectorAll('.km-floating-actions .km-pill-count').forEach(function(el){el.textContent=n+'/5'});
 document.querySelectorAll('.km-floating-actions .km-pill-meter>span').forEach(function(el){el.style.width=(n/5*100)+'%'});
}
function save(){loadStamps();
stamps[museum.id]=true;
try{localStorage.setItem(key,JSON.stringify(stamps))}catch(e){}updatePill()}
// PASSPORT SCREEN: show the complete stamp collection.
function passport(){
 modal.classList.add('eqc-passport-view');
 loadStamps();
updatePill();
 content.replaceChildren();
add(content,'h2','eqc-heading','Your E-QC Passport');
add(content,'p','eqc-sub','Complete each museum’s quick quiz to collect all 5 Quezon City heritage stamps.');
 var grid=add(content,'div','eqc-stamp-grid');
 museums.forEach(function(m){var card=add(grid,'div','eqc-stamp'+(stamps[m.id]?' is-unlocked':''));add(card,'span','eqc-stamp-icon',m.icon);add(card,'span','eqc-stamp-name',m.name);add(card,'span','eqc-lock',stamps[m.id]?'✓':'♙')});
 var foot=add(content,'div','eqc-foot');
add(foot,'span','',museums.filter(function(m){return stamps[m.id]}).length+' of 5 stamps collected');
var btn=add(foot,'button','eqc-gold','Keep exploring');
btn.type='button';
btn.addEventListener('click',close);
open()
}
function alreadyEarned(){
 modal.classList.remove('eqc-passport-view');
 content.replaceChildren();
 add(content,'p','eqc-eyebrow','E-QC PASSPORT · STAMP COLLECTED');
 add(content,'h2','eqc-heading','You already earned this stamp!');
 add(content,'p','eqc-sub','Congratulations! You have already completed the '+museum.name+' quiz and collected its E-QC Passport stamp.');
 add(content,'p','eqc-sub','Your stamp is safely saved. You can explore another museum to collect more stamps, or retake this quiz just for fun. Retaking will not remove your stamp.');
 var actions=add(content,'div','eqc-foot');
 var view=add(actions,'button','eqc-gold','View Passport →');
view.type='button';
view.addEventListener('click',passport);
 var retake=add(actions,'button','eqc-gold','Retake Quiz');
retake.type='button';
retake.addEventListener('click',function(){startQuiz()});
 open();
}
// QUIZ FLOW: present five questions, calculate score, then allow claiming/retaking.
function startQuiz(){modal.classList.remove('eqc-passport-view');index=0;
score=0;
drawQuiz();
open()}
function quiz(){
 loadStamps();
updatePill();
 if(stamps[museum.id]){alreadyEarned();
return;
}
 startQuiz();
}
function drawQuiz(){
 selected=-1;
content.replaceChildren();
add(content,'p','eqc-eyebrow','QUICK QUIZ · EARN AN E-QC STAMP');
add(content,'h2','eqc-question',museum.questions[index][0]);
var choices=add(content,'div','eqc-choices');
 museum.questions[index][1].forEach(function(t,i){var btn=add(choices,'button','eqc-choice',t);btn.type='button';btn.addEventListener('click',function(){if(selected!==-1)return;selected=i;if(i===museum.questions[index][2])score++;Array.prototype.forEach.call(choices.children,function(b,j){b.disabled=true;if(j===museum.questions[index][2])b.classList.add('is-right');else if(j===i)b.classList.add('is-wrong')});next.disabled=false;next.classList.add('is-ready')})});
 var foot=add(content,'div','eqc-foot');
add(foot,'span','', 'QUESTION '+(index+1)+' OF 5');
var next=add(foot,'button','eqc-gold','Next →');
next.type='button';
next.disabled=true;
next.addEventListener('click',function(){if(selected<0)return;if(index===4){finish()}else{index++;drawQuiz()}})
}
function finish(){
 modal.classList.remove('eqc-passport-view');
 content.replaceChildren();
 add(content,'p','eqc-eyebrow','QUIZ COMPLETE · '+museum.name.toUpperCase());
 var passed=score>=4;
 add(content,'h2','eqc-heading',passed?'Congratulations! You passed!':'Not quite there — try again!');
 add(content,'p','eqc-sub','Your score: '+score+' out of 5 correct answers.');
 if(passed){
  add(content,'p','eqc-sub',score===5?'Perfect score! You earned your museum stamp.':'Great work! You need at least 4 correct answers to earn a stamp, and you made it.');
  var claim=add(content,'button','eqc-gold',stamps[museum.id]?'View E-QC Passport →':'Claim E-QC Stamp →');
  claim.type='button';
  claim.addEventListener('click',function(){stamps[museum.id]=true;save();passport()});
 }else{
  add(content,'p','eqc-sub',stamps[museum.id]?'Your previously earned stamp is still saved. You can try again to improve your score!':'You need at least 4 out of 5 correct answers to collect this museum stamp. Review the exhibits and give it another try!');
  var retry=add(content,'button','eqc-gold','Try Again →');
  retry.type='button';
  retry.addEventListener('click',function(){startQuiz()});
 }
}
overlay.querySelector('.eqc-x').addEventListener('click',close);
overlay.addEventListener('click',function(e){if(e.target===overlay)close()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!overlay.hidden)close()});
// EVENT DELEGATION: intercept museum passport/quiz triggers consistently.
document.addEventListener('click',function(e){var target=e.target.closest('#pc-passport-open,#qms-passport-open,#qh-passport-open,#qms-quiz,#qh-quiz,.pc-floating-actions a[href="#pc-quiz"],#bm-passport-open,#bm-quiz-open,#ts-passport-open,#ts-quiz-open');if(!target)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(target.id.indexOf('passport')>=0)passport();else quiz()},true);
document.addEventListener('keydown',function(e){
 if(e.key!=='Enter'||e.repeat||overlay.hidden||e.defaultPrevented)return;
 var next=content.querySelector('.eqc-foot button.eqc-gold');
 if(!next||next.disabled||!content.querySelector('.eqc-choices'))return;
 if(e.target.closest('button')&&e.target!==next)return;
 e.preventDefault();
next.click();
});
window.addEventListener('storage',function(e){if(e.key===key){loadStamps();updatePill();}});
updatePill();
})();
