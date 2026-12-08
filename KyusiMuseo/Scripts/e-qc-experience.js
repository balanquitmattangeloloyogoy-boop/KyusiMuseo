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

/* PRE-TEST / POST-TEST: same five assessment items are used before and after
   exploring each museum so visitors can compare their learning progress. */
var assessmentQuestions={
presidential:[
["What is the Filipino name of the Presidential Car Museum?",["Museo ng Sining","Museo ng Pampangulong Sasakyan","Museo ng mga Bata","Museo ng Kasaysayan"],1],
["When did the Presidential Car Museum open to the public?",["August 19, 2018","June 12, 1898","December 30, 1896","February 25, 1986"],0],
["How many distinct cars are featured in the museum's collection?",["5","10","15","20"],2],
["What does the TASK Central Hub teach visitors about?",["Cooking","Road safety and traffic rules","Modern architecture","Philippine music"],1],
["Who was the first Asian President of the United Nations General Assembly?",["Manuel L. Quezon","Carlos P. Romulo","Jose P. Laurel","Manuel Roxas"],1]
],
modernismo:[
["Which decades does Bahay Modernismo mainly explore?",["1900s–1910s","1930s–1940s","1950s–1960s","1980s–1990s"],2],
["What type of building houses the museum?",["A split-level bungalow","A stone fortress","A high-rise apartment","A bahay kubo"],0],
["What street was the original Aquino residence reconstructed from?",["Roxas Boulevard","25 Times Street","Taft Avenue","España Boulevard"],1],
["Which methods became important in postwar reconstruction?",["Hand carving only","Traditional thatched roofing","Mass manufacture, modularity, and assembly-line production","Underground construction"],2],
["What architectural movement does the museum help tell the story of?",["Gothic architecture","Philippine modernism","Baroque architecture","Brutalism only"],1]
],
heritage:[
["When was the Quezon House originally built?",["1890s","1910s","1920s","1950s"],2],
["Who built the Quezon House?",["Pablo S. Antonio","Juan Nakpil","Leandro Locsin","Juan Arellano"],1],
["How did the Quezon family use the house?",["As a tuberculosis recovery retreat and weekend home","As a public school","As a military headquarters","As a commercial store"],0],
["When was the house relocated to Quezon Memorial Circle?",["1998","2005","2010","2013"],3],
["Which institution is connected to the house's history through Doña Aurora Quezon's consent?",["Philippine Red Cross","National Museum of the Philippines","Philippine Sports Commission","National Library"],0]
],
tandang:[
["Who is Tandang Sora?",["Gabriela Silang","Melchora Aquino-Ramos","Teresa Magbanua","Gregoria de Jesus"],1],
["What title is Tandang Sora known by?",["Mother of the Philippine Revolution","Queen of Philippine Cinema","First Filipina President","Mother of Philippine Literature"],0],
["What historical periods do the museum's stories cover?",["Only the Spanish colonial period","Only the post-war period","From pre-colonial times to the contemporary women's movement","Only the 21st century"],2],
["What struggles are highlighted in the museum?",["Road safety and transportation","Women's rights and freedom struggles","Modern architecture","Agricultural development"],1],
["What is one purpose of the museum?",["To display presidential vehicles","To sell historical books","To teach computer programming","To honor women who helped uplift the status of Filipino women"],3]
],
shrine:[
["How tall are the Quezon Memorial Shrine's three vertical pylons?",["66 meters","30 meters","45 meters","100 meters"],0],
["What does the 66-meter height symbolize?",["The number of Quezon's cabinet members","Manuel L. Quezon's age when he passed away","The year Quezon City was founded","The number of provinces in Luzon"],1],
["What do the three mourning angels hold?",["Philippine flags","Sampaguita wreaths","Books","Torches"],1],
["Whose tombs are housed inside the mausoleum?",["Jose Rizal and Andres Bonifacio","Emilio Aguinaldo and Manuel Roxas","Manuel L. Quezon and Doña Aurora Aragon Quezon","Sergio Osmeña and Carlos P. Garcia"],2],
["Who designed the Quezon Memorial Shrine?",["Federico Ilustre","Juan Nakpil","Pablo S. Antonio","Leandro Locsin"],0]
]
};

// PERSISTENCE: save earned stamps in the visitor's browser (per origin).
var key='kyusimuseo-eqc-stamps-v1',stamps={};
function loadStamps(){try{stamps=JSON.parse(localStorage.getItem(key))||{};
}catch(e){stamps={};
}}
loadStamps();
var assessmentKey='kyusimuseo-learning-assessment-v1',assessmentProgress={};
function loadAssessmentProgress(){
 try{var saved=JSON.parse(localStorage.getItem(assessmentKey));assessmentProgress=saved&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};}
 catch(e){assessmentProgress={};}
}
function hasAssessmentScore(value){return typeof value==='number'&&isFinite(value);}
function saveAssessmentProgress(update){
 loadAssessmentProgress();
 var current=assessmentProgress[museum.id]||{};
 Object.keys(update).forEach(function(k){current[k]=update[k];});
 assessmentProgress[museum.id]=current;
 try{localStorage.setItem(assessmentKey,JSON.stringify(assessmentProgress));}catch(e){}
}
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
var assessmentType=null,assessmentIndex=0,assessmentSelected=-1,assessmentScore=0;
function el(tag,cls,txt){var x=document.createElement(tag);
if(cls)x.className=cls;
if(txt!==undefined)x.textContent=txt;
return x}
function add(parent,tag,cls,txt){var x=el(tag,cls,txt);
parent.appendChild(x);
return x}
function open(){if(overlay.hidden){previous=document.activeElement;overlay.hidden=false;}
modal.setAttribute('aria-modal',entryGateActive?'false':'true');
document.body.classList.add('eqc-open');
modal.focus()}
var entryGateActive=false;
function close(force){
 if(entryGateActive&&!force)return;
 overlay.hidden=true;
 document.body.classList.remove('eqc-open','eqc-pretest-active');
 if(previous&&previous.focus)previous.focus();
}
function updatePill(){
 var n=museums.filter(function(m){return stamps[m.id]}).length;
 document.querySelectorAll('.km-floating-actions .km-pill-count').forEach(function(el){el.textContent=n+'/5'});
 document.querySelectorAll('.km-floating-actions .km-pill-meter>span').forEach(function(el){el.style.width=(n/5*100)+'%'});
}
function save(){loadStamps();
stamps[museum.id]=true;
try{localStorage.setItem(key,JSON.stringify(stamps))}catch(e){}updatePill()}

function assessmentScoreSummary(parent,progress){
 var grid=add(parent,'div','eqc-assessment-score-grid');
 var pre=add(grid,'div','eqc-assessment-score-card');
 add(pre,'span','eqc-assessment-score-label','PRE-TEST');
 add(pre,'strong','eqc-assessment-score-value',progress.preScore+'/5');
 add(pre,'small','eqc-assessment-score-percent',Math.round(progress.preScore/5*100)+'%');
 var post=add(grid,'div','eqc-assessment-score-card');
 add(post,'span','eqc-assessment-score-label','POST-TEST');
 add(post,'strong','eqc-assessment-score-value',progress.postScore+'/5');
 add(post,'small','eqc-assessment-score-percent',Math.round(progress.postScore/5*100)+'%');
 var change=progress.postScore-progress.preScore;
 var message=change>0?'You improved by '+change+' point'+(change===1?'':'s')+' ('+(change*20)+' percentage points).':
  change<0?'Your post-test score is '+Math.abs(change)+' point'+(Math.abs(change)===1?'':'s')+' lower than your pre-test score.':
  'Your pre-test and post-test scores are the same.';
 add(parent,'p','eqc-assessment-delta',message);
}
function assessmentPanel(){
 loadAssessmentProgress();
 var progress=assessmentProgress[museum.id]||{};
 var panel=add(content,'section','eqc-assessment-panel');
 add(panel,'p','eqc-eyebrow','LEARNING ASSESSMENT');
 add(panel,'h3','eqc-assessment-title','Pre-Test & Post-Test');
 add(panel,'p','eqc-assessment-copy','Take the Pre-Test before exploring. After viewing the exhibits, return to your E-QC Passport and mark your exploration complete to unlock the Post-Test. Both tests use the same five questions so you can compare your scores.');
 var status=add(panel,'div','eqc-assessment-status');
 var actions=add(panel,'div','eqc-assessment-actions');
 if(!hasAssessmentScore(progress.preScore)){
  add(status,'span','eqc-assessment-step','STEP 1 · BEFORE EXPLORING');
  var pre=add(actions,'button','eqc-gold eqc-assessment-button','Start Pre-Test');
  pre.type='button';
  pre.addEventListener('click',function(){startAssessment('pre');});
  return;
 }
 add(status,'span','eqc-assessment-step is-complete','Pre-Test: '+progress.preScore+'/5');
 if(!progress.explorationCompleted){
  add(panel,'p','eqc-assessment-note','Your starting score is saved. Explore the museum exhibits, then return here and confirm that you have finished exploring.');
  var done=add(actions,'button','eqc-gold eqc-assessment-button','I’ve finished exploring');
  done.type='button';
  done.addEventListener('click',function(){markExplorationComplete();});
  return;
 }
 add(status,'span','eqc-assessment-step is-complete','Exploration complete');
 if(!hasAssessmentScore(progress.postScore)){
  add(panel,'p','eqc-assessment-note','You can now take the Post-Test to check what you learned from the exhibits.');
  var post=add(actions,'button','eqc-gold eqc-assessment-button','Start Post-Test');
  post.type='button';
  post.addEventListener('click',function(){startAssessment('post');});
  return;
 }
 add(status,'span','eqc-assessment-step is-complete','Post-Test: '+progress.postScore+'/5');
 add(panel,'p','eqc-assessment-note','Your learning results are ready. Compare your scores below.');
 assessmentScoreSummary(panel,progress);
 var retake=add(actions,'button','eqc-gold eqc-assessment-button','Retake Post-Test');
 retake.type='button';
 retake.addEventListener('click',function(){startAssessment('post');});
}

// PASSPORT SCREEN: show the complete stamp collection.
function passport(){
 loadStamps();
updatePill();
 content.replaceChildren();
add(content,'h2','eqc-heading','Your E-QC Passport');
add(content,'p','eqc-sub','Complete each museum’s quick quiz to collect all 5 Quezon City heritage stamps.');
 var grid=add(content,'div','eqc-stamp-grid');
 museums.forEach(function(m){var card=add(grid,'div','eqc-stamp'+(stamps[m.id]?' is-unlocked':''));add(card,'span','eqc-stamp-icon',m.icon);add(card,'span','eqc-stamp-name',m.name);add(card,'span','eqc-lock',stamps[m.id]?'✓':'♙')});
assessmentPanel();
 var foot=add(content,'div','eqc-foot');
add(foot,'span','',museums.filter(function(m){return stamps[m.id]}).length+' of 5 stamps collected');
var btn=add(foot,'button','eqc-gold','Keep exploring');
btn.type='button';
btn.addEventListener('click',close);
open()
}
function alreadyEarned(){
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
function startQuiz(){index=0;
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

function markExplorationComplete(){
 saveAssessmentProgress({explorationCompleted:true,explorationCompletedAt:Date.now()});
 passport();
}
function startAssessment(type,force){
 loadAssessmentProgress();
 var progress=assessmentProgress[museum.id]||{};
 if(type==='pre'&&hasAssessmentScore(progress.preScore)&&!force){showAssessmentResult('pre');return;}
 if(type==='post'&&(!hasAssessmentScore(progress.preScore)||!progress.explorationCompleted)){passport();return;}
 assessmentType=type;
 assessmentIndex=0;
 assessmentSelected=-1;
 assessmentScore=0;
 drawAssessment();
 open();
}
function drawAssessment(){
 var bank=assessmentQuestions[museum.id]||[];
 var question=bank[assessmentIndex];
 if(!question){finishAssessment();return;}
 content.replaceChildren();
 add(content,'p','eqc-eyebrow',assessmentType==='pre'?'PRE-TEST · BEFORE EXPLORING':'POST-TEST · AFTER EXPLORING');
 add(content,'h2','eqc-question',question[0]);
 add(content,'p','eqc-sub','Choose one answer. Your score will appear after you submit all five questions.');
 var choices=add(content,'div','eqc-assessment-choices');
 question[1].forEach(function(label,i){
  var choice=add(choices,'button','eqc-assessment-choice',label);
  choice.type='button';
  choice.addEventListener('click',function(){
   assessmentSelected=i;
   Array.prototype.forEach.call(choices.children,function(button,j){button.classList.toggle('is-selected',j===i);});
   next.disabled=false;
   next.classList.add('is-ready');
  });
 });
 var foot=add(content,'div','eqc-foot');
 add(foot,'span','','QUESTION '+(assessmentIndex+1)+' OF '+bank.length);
 var next=add(foot,'button','eqc-gold','');
 next.textContent=assessmentIndex===bank.length-1?'Submit Test':'Next →';
 next.type='button';
 next.disabled=true;
 next.addEventListener('click',function(){
  if(assessmentSelected<0)return;
  if(assessmentSelected===question[2])assessmentScore++;
  if(assessmentIndex===bank.length-1){finishAssessment();}
  else{assessmentIndex++;drawAssessment();}
 });
}
function finishAssessment(){
 var now=Date.now();
 if(assessmentType==='pre'){
  saveAssessmentProgress({
   preScore:assessmentScore,
   preCompletedAt:now,
   entryGateCompleted:true,
   explorationCompleted:false,
   postScore:null,
   postCompletedAt:null
  });
  showAssessmentResult('pre');
 }else{
  saveAssessmentProgress({postScore:assessmentScore,postCompletedAt:now});
  showAssessmentResult('post');
 }
}
function showAssessmentResult(type){
 loadAssessmentProgress();
 var progress=assessmentProgress[museum.id]||{};
 content.replaceChildren();
 if(type==='pre'){
  add(content,'p','eqc-eyebrow','PRE-TEST COMPLETE');
  add(content,'h2','eqc-heading','Your starting score');
  add(content,'p','eqc-sub','You scored '+progress.preScore+' out of 5 ('+Math.round(progress.preScore/5*100)+'%).');
  add(content,'p','eqc-sub','Your starting score has been saved. You can now enter the museum and explore its exhibits. After exploring, return to your E-QC Passport to unlock the Post-Test.');
  var continueButton=add(content,'button','eqc-gold','Enter Museum');
  continueButton.type='button';
  continueButton.addEventListener('click',function(){
   entryGateActive=false;
   overlay.classList.remove('eqc-pretest-gate');
   close(true);
  });
  return;
 }
 add(content,'p','eqc-eyebrow','POST-TEST COMPLETE · '+museum.name.toUpperCase());
 add(content,'h2','eqc-heading','Your learning results');
 add(content,'p','eqc-sub','Here is your score before and after exploring this museum.');
 assessmentScoreSummary(content,progress);
 add(content,'p','eqc-sub','Your original Pre-Test score is kept as your starting point. You can retake the Post-Test after reviewing the exhibits.');
 var actions=add(content,'div','eqc-assessment-actions');
 var view=add(actions,'button','eqc-gold eqc-assessment-button','View E-QC Passport');
 view.type='button';
 view.addEventListener('click',passport);
 var retry=add(actions,'button','eqc-gold eqc-assessment-button','Retake Post-Test');
 retry.type='button';
 retry.addEventListener('click',function(){startAssessment('post');});
}

function showEntryPreTest(){
 loadAssessmentProgress();
 var progress=assessmentProgress[museum.id]||{};
 // One-time migration: show the required entry Pre-Test again for Quezon Heritage House
 // if an earlier test run had already saved its completion flag.
 if(museum.id==='heritage'&&progress.entryGateVersion!=='qh-entry-pretest-v2'){
  saveAssessmentProgress({entryGateCompleted:false,entryGateVersion:'qh-entry-pretest-v2'});
  progress=assessmentProgress[museum.id]||{};
 }
 if(progress.entryGateCompleted)return;
 entryGateActive=true;
 document.body.classList.add('eqc-pretest-active');
 overlay.classList.add('eqc-pretest-gate');
 content.replaceChildren();
 add(content,'p','eqc-eyebrow','WELCOME · BEFORE ENTERING THE MUSEUM');
 add(content,'h2','eqc-heading','Take the Pre-Test First');
 add(content,'p','eqc-sub','Before entering '+museum.name+', answer five short questions to measure your current knowledge. This test is not graded and will not affect your E-QC Passport stamps.');
 add(content,'p','eqc-sub','After completing the Pre-Test, you can enter the museum and explore its exhibits. A Post-Test will be available after your exploration so you can compare your scores.');
 var start=add(content,'button','eqc-gold eqc-assessment-button','Start Pre-Test');
 start.type='button';
 start.addEventListener('click',function(){startAssessment('pre',true);});
 open();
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
showEntryPreTest();
})();
