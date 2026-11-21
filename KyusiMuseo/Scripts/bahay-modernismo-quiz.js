/* Bahay Modernismo quiz and E-QC Passport, separate from museum navigation. */
(function () {
    "use strict";
    const context=window.BahayModernismoQuizContext;
    if(!context)return;
    const {q,E,button,lockBackground,unlockBackground,scheduleAutoIdle}=context;
    delete window.BahayModernismoQuizContext;
    // This page intentionally uses no login. The saved quiz belongs to the active browser profile.


    // The Figma flow is one compact card at a time: choose, Next, Claim E-QC Stamp.
    const quizQuestions=[
        {q:"What does Bahay Modernismo showcase?",opts:["Ancient dinosaurs","Modern homes and lifestyle","Sea animals","Space vehicles"],a:1},
        {q:"During what period does the museum focus on modern living?",opts:["1500s–1600s","1700s–1800s","1950s–1960s","2000s–2020s"],a:2},
        {q:"What type of house is the museum built in?",opts:["Bungalow","Castle","Treehouse","Apartment building"],a:0},
        {q:"What appliance changed how Filipino families enjoyed entertainment?",opts:["Refrigerator","Television","Washing machine","Electric fan"],a:1},
        {q:"What city does the museum mainly talk about?",opts:["Cebu City","Davao City","Quezon City","Baguio City"],a:2}
    ];
    const quizKey="kyusi-museo/bahay-modernismo/figma-quiz-v2",oldQuizKey="kyusi-museo/bahay-modernismo/quiz-v1";
    const blankAnswers=()=>quizQuestions.map(()=>null);
    let quizState={answers:blankAnswers(),submitted:false,score:null,stamp:false,current:0};
    try{
        const saved=JSON.parse(localStorage.getItem(quizKey)||"null");
        const old=JSON.parse(localStorage.getItem(oldQuizKey)||"null");
        if(saved&&Array.isArray(saved.answers)&&saved.answers.length===quizQuestions.length){
            quizState.answers=saved.answers.map(v=>Number.isInteger(v)&&v>=0&&v<4?v:null);
            quizState.submitted=saved.submitted===true&&Number.isInteger(saved.score);
            quizState.score=quizState.submitted?saved.score:null;
            quizState.current=Math.max(0,Math.min(4,Number(saved.current)||0));
            quizState.stamp=saved.stamp===true; // Preserve earned stamps, require Claim for new ones.
        }
        if(old&&old.stamp===true)quizState.stamp=true;
    }catch(_){}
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
    
    if(readPassportStamps().modernismo)quizState.stamp=true;
    function saveQuiz(){try{localStorage.setItem(quizKey,JSON.stringify(quizState));}catch(_){}}
    const quizDialog=q("#bm-quiz-dialog"),passportDialog=q("#bm-passport-dialog"),questionsArea=q("#bm-quiz-questions"),quizResult=q("#bm-quiz-result");
    function showStamp(){
        const stamps=readPassportStamps(),count=passportIds.filter(id=>stamps[id]).length;
        q("#bm-passport-count").textContent=count+"/5";
        q("#bm-passport-fill").style.width=(count*20)+"%";
        q("#bm-passport-summary").textContent=count+" of 5 stamps collected";
        q(".bm-stamp-grid").querySelectorAll(".bm-stamp-slot").forEach((slot,i)=>{
            const earned=!!stamps[passportIds[i]];
            slot.classList.toggle("is-earned",earned);
            const name=slot.querySelector("strong")?.textContent||passportIds[i];
            slot.setAttribute("aria-label",name+", "+(earned?"stamp earned":"not collected"));
            const state=slot.querySelector(".bm-stamp-state")||slot.querySelector(".bm-visually-hidden");
            if(state)state.textContent=earned?"Stamp earned":"Not collected";
        });
    }
    // Master-branch sequence: select -> instant feedback -> Next -> results -> Claim.
    const quizForm=q("#bm-quiz-form");
    const quizKicker=quizDialog.querySelector(".bm-quiz-shell > .bm-kicker");
    const already=E("section","bm-quiz-earned");
    already.hidden=true;
    already.append(
      E("h2","bm-quiz-earned-title","You already earned this stamp!"),
      E("p","bm-quiz-earned-description","Congratulations! You have already completed the Bahay Modernismo quiz and collected its E-QC Passport stamp."),
      E("p","bm-quiz-earned-description","Your stamp is safely saved. You can explore another museum to collect more stamps, or retake this quiz just for fun. Retaking will not remove your stamp.")
    );
    const earnedActions=E("div","bm-quiz-earned-actions");
    const earnedPassport=button("bm-quiz-primary","View Passport","View Passport →");
    const earnedRetake=button("bm-quiz-secondary","Retake Quiz","Retake Quiz");
    earnedActions.append(earnedPassport,earnedRetake);already.append(earnedActions);
    quizForm.before(already);
    function openQuizPassport(){showStamp();lockBackground();passportDialog.showModal();}
    function resetQuiz(){
      quizState.answers=blankAnswers();quizState.current=0;
      quizState.submitted=false;quizState.score=null;
      // Never revoke a previously earned stamp.
      saveQuiz();renderQuiz();
    }
    function showEarned(){
      quizForm.hidden=true;already.hidden=false;
      quizDialog.classList.remove("is-complete");quizDialog.classList.add("is-earned");
      quizKicker.textContent="E-QC PASSPORT · STAMP COLLECTED";
      showStamp();
    }
    function renderQuiz(){
      quizForm.hidden=false;already.hidden=true;
      quizKicker.textContent="QUICK QUIZ · EARN AN E-QC STAMP";
      quizDialog.classList.remove("is-earned");
      questionsArea.replaceChildren();
      const done=quizState.submitted,i=quizState.current,qitem=quizQuestions[i];
      const chosen=quizState.answers[i],answered=chosen!==null,passed=done&&quizState.score>=4;
      quizDialog.classList.toggle("is-complete",done);
      q("#bm-quiz-progress").textContent=done?"QUIZ COMPLETE":"QUESTION "+(i+1)+" OF 5";
      if(!done){
        const field=E("fieldset","bm-quiz-question"),legend=E("legend","",qitem.q);
        field.append(legend);
        qitem.opts.forEach((option,choice)=>{
          const label=E("label","bm-quiz-option"),radio=E("input");
          radio.type="radio";radio.name="bm-answer";radio.value=String(choice);
          radio.checked=chosen===choice;radio.disabled=answered;
          if(answered){
            label.classList.add(choice===qitem.a?"is-right":choice===chosen?"is-wrong":"is-muted");
            if(choice===qitem.a||choice===chosen)label.append(E("span","bm-quiz-answer-mark",choice===qitem.a?"✓":"✕"));
          }
          radio.addEventListener("change",()=>{
            if(quizState.answers[i]!==null)return;
            quizState.answers[i]=choice;saveQuiz();renderQuiz();
            q("#bm-quiz-submit").focus({preventScroll:true});
          });
          label.append(radio,E("span","bm-quiz-option-text",option));
          field.append(label);
        });
        questionsArea.append(field);
      }else{
        const result=E("section","bm-quiz-finished");
        const description=passed
          ?(quizState.stamp?"Your previously earned stamp is safely saved.":"Great work! You made it! Claim your E-QC stamp below.")
          :(quizState.stamp?"Your previously earned stamp is still saved. You can retry to improve your score.":"You need at least 4 out of 5 correct answers to collect your museum stamp. Try again!");
        result.append(
          E("h2","bm-quiz-finished-title",passed?"Congratulations! You passed!":"Not quite there — try again!"),
          E("p","bm-quiz-score","Your score: "+quizState.score+" out of 5 correct answers."),
          E("p","bm-quiz-finished-description",description)
        );
        questionsArea.append(result);
      }
      quizResult.classList.remove("is-right","is-wrong","is-pass");
      if(!done&&answered){
        const right=chosen===qitem.a;
        quizResult.classList.add(right?"is-right":"is-wrong");
        quizResult.textContent=right?"Correct!":"Incorrect. The correct answer is "+qitem.opts[qitem.a]+".";
      }else quizResult.textContent="";
      const submit=q("#bm-quiz-submit"),retry=q("#bm-quiz-retake");
      submit.hidden=done&&!passed;submit.disabled=!done&&!answered;
      submit.textContent=done?(quizState.stamp?"View E-QC Passport →":"Claim E-QC Stamp →"):"Next →";
      retry.hidden=!done||passed;retry.textContent="Try Again →";
      showStamp();
    }
    quizForm.addEventListener("submit",e=>{
      e.preventDefault();
      if(quizState.submitted){
        if(quizState.score>=4){
          // Award only on a separate Claim click on the completed result.
          if(!quizState.stamp){quizState.stamp=true;saveQuiz();}
          claimPassportStamp("modernismo");
          quizDialog.close();openQuizPassport();
        }
        return;
      }
      const i=quizState.current;
      if(quizState.answers[i]===null){quizResult.textContent="Choose one answer to continue.";return;}
      if(i<quizQuestions.length-1){
        quizState.current=i+1;saveQuiz();renderQuiz();return;
      }
      quizState.score=quizQuestions.reduce((sum,question,index)=>sum+(quizState.answers[index]===question.a?1:0),0);
      quizState.submitted=true;saveQuiz();renderQuiz();
    });
    // Enter moves to the next question only after an answer is locked.
    // Completing question five shows results; claiming remains a separate step.
    quizDialog.addEventListener("keydown",e=>{
      if(e.key!=="Enter"||e.repeat||e.defaultPrevented||quizForm.hidden||quizState.submitted)return;
      if(quizState.answers[quizState.current]===null)return;
      if(e.target.closest("button")&&e.target.id!=="bm-quiz-submit")return;
      e.preventDefault();
      quizForm.requestSubmit();
    });
    q("#bm-quiz-retake").addEventListener("click",resetQuiz);
    earnedRetake.addEventListener("click",resetQuiz);
    earnedPassport.addEventListener("click",()=>{quizDialog.close();openQuizPassport();});
    q("#bm-quiz-open").addEventListener("click",()=>{
      if(quizState.stamp)showEarned();else renderQuiz();
      lockBackground();quizDialog.showModal();
    });
    q("#bm-passport-open").addEventListener("click",openQuizPassport);
    q("#bm-passport-to-quiz").addEventListener("click",()=>passportDialog.close());
    q("#bm-quiz-close").addEventListener("click",()=>quizDialog.close());
    q("#bm-passport-close").addEventListener("click",()=>passportDialog.close());
    [quizDialog,passportDialog].forEach(dialog=>{
      dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
      dialog.addEventListener("close",()=>{unlockBackground();scheduleAutoIdle();});
    });
    renderQuiz();
})();
