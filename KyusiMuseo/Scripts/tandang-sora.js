/* Tandang Sora Women's Museum: independent behavior and saved quiz state. */
(() => {
    "use strict";
    const root=document.getElementById("tsw"), data=window.TSW_DATA;
    if(!root||!data)return;
    document.body.classList.add("tsw-page");
    const q=selector=>root.querySelector(selector);
    const qa=selector=>Array.from(root.querySelectorAll(selector));
    const el=(tag,cls,text)=>{
        const x=document.createElement(tag);if(cls)x.className=cls;
        if(text!==undefined&&text!==null)x.textContent=String(text);
        return x;
    };
    const photo=name=>name?root.dataset.assets+encodeURIComponent(name):"";
    const nums=n=>String(n).padStart(2,"0");
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const floors={ground:data.ground,second:data.second};
    let view={floor:null,index:0},lastFloorScroll=0;
    let backgroundLock=null;

    function lockPage(){
        if(backgroundLock)return;
        const body=document.body,html=document.documentElement;
        backgroundLock={x:window.scrollX,y:window.scrollY,css:{position:body.style.position,top:body.style.top,left:body.style.left,width:body.style.width,right:body.style.right,overflow:body.style.overflow},gutter:html.style.scrollbarGutter};
        html.style.scrollbarGutter="stable";
        body.style.position="fixed";
        body.style.top=-backgroundLock.y+"px";
        body.style.left="0";
        body.style.right="auto";
        body.style.width=html.clientWidth+"px";
        body.style.overflow="hidden";
    }
    function unlockPage(){
        if(!backgroundLock||root.querySelector("dialog[open]"))return;
        const x=backgroundLock,body=document.body,html=document.documentElement;
        backgroundLock=null;
        Object.assign(body.style,x.css);
        html.style.scrollbarGutter=x.gutter;
        const prev=html.style.scrollBehavior;
        html.style.scrollBehavior="auto";window.scrollTo(x.x,x.y);html.style.scrollBehavior=prev;
    }
    function openDialog(d){lockPage();d.showModal();}
    qa("dialog").forEach(d=>{
        d.addEventListener("close",unlockPage);
        d.addEventListener("click",e=>{if(e.target===d)d.close();});
    });
    qa("[data-close-dialog]").forEach(b=>b.addEventListener("click",()=>b.closest("dialog").close()));

    data.overview.paragraphs.forEach(text=>q("#tsw-intro-copy").append(el("p","",text)));
    q("#tsw-vision-text").textContent=data.overview.vision;
    q("#tsw-legacy-text").textContent=data.overview.legacy;

    function buildCarousel(floor){
        const track=q("#tsw-"+floor+"-track"),items=floors[floor];
        items.forEach((item,i)=>{
            const card=el("button","tsw-card");
            card.type="button";card.dataset.index=String(i);
            card.setAttribute("aria-label","Open exhibit "+nums(i+1)+": "+item.title);
            if(item.photo){const img=el("img");img.loading="lazy";img.src=photo(item.photo);img.alt="";card.append(img);}
            card.append(el("span","tsw-card-shade"));
            const txt=el("span","tsw-card-text");
            txt.append(el("strong","tsw-card-title",item.title),el("span","tsw-card-sub",item.byline||item.meta||nums(i+1)+" · Exhibit"));
            card.append(txt,el("span","tsw-card-arrow","→"));
            card.addEventListener("click",()=>openRoom(floor,i,true));
            track.append(card);
        });
        let scheduled=false;
        const count=q("#tsw-"+floor+"-position");
        const update=()=>{
            scheduled=false;
            const cards=Array.from(track.children);
            if(!cards.length)return;
            const left=track.getBoundingClientRect().left;
            const idx=cards.reduce((best,c,i)=>Math.abs(c.getBoundingClientRect().left-left)<Math.abs(cards[best].getBoundingClientRect().left-left)?i:best,0);
            count.value=nums(idx+1)+" / "+nums(items.length);
            const max=track.scrollWidth-track.clientWidth;
            const prev=q('[data-floor="'+floor+'"][data-direction="-1"]');
            const next=q('[data-floor="'+floor+'"][data-direction="1"]');
            if(prev)prev.disabled=track.scrollLeft<=3;
            if(next)next.disabled=track.scrollLeft>=max-3;
        };
        track.addEventListener("scroll",()=>{if(!scheduled){scheduled=true;requestAnimationFrame(update);}},{passive:true});
        window.addEventListener("resize",update,{passive:true});
        track.addEventListener("keydown",e=>{
            if(e.key!=="ArrowRight"&&e.key!=="ArrowLeft")return;
            e.preventDefault();
            const delta=(e.key==="ArrowRight"?1:-1)*(track.children[0]?.offsetWidth+18||360);
            track.scrollBy({left:delta,behavior:reduce?"auto":"smooth"});
        });
        update();
    }
    buildCarousel("ground");buildCarousel("second");
    qa("[data-floor][data-direction]").forEach(button=>{
        button.addEventListener("click",()=>{
            const track=q("#tsw-"+button.dataset.floor+"-track"),step=track.children[0]?.offsetWidth+18||360;
            track.scrollBy({left:Number(button.dataset.direction)*step,behavior:reduce?"auto":"smooth"});
        });
    });

    const overview=q("#tsw-overview"),details=q("#tsw-detail");
    function contentHeading(block){
        const name=block.name.toLowerCase(),t=block.text||"";
        if(/photo credit|source|caption/.test(name))return "caption";
        if(/heading|chapter title|section title|story title|heading 1|heading 2/.test(name))return "h3";
        if(/eyebrow|sub-heading|subheading/.test(name))return "kicker";
        if(/label/.test(name)&&t.length<100)return "kicker";
        if(/title/.test(name)&&t.length<115)return "h4";
        return "p";
    }
    function renderBlocks(target,blocks){
        target.replaceChildren();
        if(!blocks||!blocks.length){target.append(el("p","", "This exhibit's detail text is not included in the current Figma section."));return;}
        blocks.forEach((section,index)=>{
            const wrap=el("section","tsw-article-card");
            if(blocks.length>1)wrap.append(el("p","tsw-article-kicker",/Chapter Showcase/i.test(section.name)?"CHAPTER SHOWCASE":"EXHIBIT OVERVIEW"));
            let last="";
            (section.lines||[]).forEach(line=>{
                const text=(line.text||"").trim();
                if(!text||text===last||/^(\d+|→|‹|›)$/.test(text))return;
                last=text;
                const kind=contentHeading(line);
                if(kind==="caption")wrap.append(el("p","tsw-source-caption",text));
                else if(kind==="kicker")wrap.append(el("p","tsw-content-label",text));
                else wrap.append(el(kind==="p"?"p":kind,"",text));
            });
            target.append(wrap);
        });
    }
    function renderEra(index){
        const src=data.eras[index],area=q("#tsw-era-body");
        renderBlocks(area,src.blocks);
        qa(".tsw-eras button").forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
    }
    function roomContents(floor,index){
        const item=floors[floor][index],room=nums(index+1);
        q("#tsw-detail-counter").textContent=(floor==="ground"?"GROUND FLOOR · ":"SECOND FLOOR · ")+room+" / "+nums(floors[floor].length);
        q("#tsw-detail-title").textContent=item.title;
        q("#tsw-detail-subtitle").textContent=item.byline||item.meta||"";
        const img=q("#tsw-detail-image");
        img.hidden=!item.photo;
        if(item.photo){img.src=photo(item.photo);img.alt=item.title;}
        else img.removeAttribute("src");
        q("#tsw-detail-aside-heading").textContent=item.title;
        const first=(item.detail||[]).flatMap(section=>section.lines||[]).find(x=>x.text?.trim().length>80);
        q("#tsw-detail-aside-copy").textContent=first?first.text.slice(0,220)+(first.text.length>220?"…":""):"Explore this exhibit and its contributions to women's history.";
        const tabs=q("#tsw-room-tabs");tabs.replaceChildren();
        floors[floor].forEach((roomItem,j)=>{
            const b=el("button","",roomItem.title);
            b.type="button";b.setAttribute("aria-current",String(j===index));
            b.addEventListener("click",()=>openRoom(floor,j,true));
            tabs.append(b);
            if(j===index)requestAnimationFrame(()=>b.scrollIntoView({inline:"center",block:"nearest",behavior:"auto"}));
        });
        const content=q("#tsw-detail-article");
        if(floor==="second"&&index===0){
            content.replaceChildren();
            content.append(el("p","tsw-article-kicker","HERSTORICAL PHILIPPINE TIMELINE"),el("h2","",item.title));
            const bar=el("div","tsw-eras");
            data.eras.forEach((era,i)=>{
                const b=el("button","",era.title);b.type="button";b.setAttribute("aria-pressed",String(i===0));
                b.addEventListener("click",()=>renderEra(i));bar.append(b);
            });
            content.append(bar,el("div","",null));
            content.lastChild.id="tsw-era-body";
            renderEra(0);
        }else renderBlocks(content,item.detail);
        q("#tsw-detail-prev").disabled=index===0;
        q("#tsw-detail-next").disabled=index===floors[floor].length-1;
        q("#tsw-detail-prev").textContent="← Previous exhibit";
        q("#tsw-detail-next").textContent="Next exhibit →";
        qa("#tsw-detail-back,#tsw-back-side").forEach(b=>b.textContent="← Back to "+(floor==="ground"?"Ground":"Second")+" Floor");
    }
    function setUrl(floor,index){
        const url=new URL(window.location.href);
        if(floor){url.searchParams.set("floor",floor);url.searchParams.set("exhibit",String(index+1));}
        else{url.searchParams.delete("floor");url.searchParams.delete("exhibit");}
        history.pushState({floor,index}, "", url.pathname+url.search+url.hash);
    }
    function openRoom(floor,index,push=false){
        if(!floors[floor]||index<0||index>=floors[floor].length)return;
        if(!view.floor)lastFloorScroll=window.scrollY;
        view={floor,index};overview.hidden=true;details.hidden=false;
        roomContents(floor,index);
        if(push)setUrl(floor,index);
        window.scrollTo({top:0,behavior:"instant" in document.documentElement.style?"instant":"auto"});
    }
    function backToFloor(push=false){
        const floor=view.floor||"ground";
        details.hidden=true;overview.hidden=false;view={floor:null,index:0};
        if(push)setUrl(null,0);
        requestAnimationFrame(()=>{
            const node=q("#tsw-"+floor);
            if(node)node.scrollIntoView({block:"start",behavior:"auto"});
            else window.scrollTo({top:lastFloorScroll,behavior:"auto"});
        });
    }
    q("#tsw-detail-back").addEventListener("click",()=>backToFloor(true));
    q("#tsw-back-side").addEventListener("click",()=>backToFloor(true));
    q("#tsw-detail-prev").addEventListener("click",()=>openRoom(view.floor,view.index-1,true));
    q("#tsw-detail-next").addEventListener("click",()=>openRoom(view.floor,view.index+1,true));
    document.addEventListener("keydown",e=>{
        if(!view.floor||root.querySelector("dialog[open]")||e.altKey||e.metaKey||e.ctrlKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
        if(e.key==="Escape"){e.preventDefault();backToFloor(true);}
        if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
            if(e.target.closest(".tsw-room-tabs,.tsw-eras"))return;
            const step=e.key==="ArrowRight"?1:-1;
            if(view.index+step>=0&&view.index+step<floors[view.floor].length){e.preventDefault();openRoom(view.floor,view.index+step,true);}
        }
    });
    function syncFromUrl(){
        const p=new URLSearchParams(location.search),floor=p.get("floor"),num=Number(p.get("exhibit"));
        if(floors[floor]&&Number.isInteger(num)&&num>0&&num<=floors[floor].length)openRoom(floor,num-1,false);
        else if(view.floor)backToFloor(false);
    }
    window.addEventListener("popstate",syncFromUrl);syncFromUrl();

    /* E-QC Passport; current browser profile persists scores and earned stamps. */
    const quizKey="kyusi-museo/tandang-sora/figma-quiz-v1";
    const bahayKey="kyusi-museo/bahay-modernismo/figma-quiz-v2";
    const otherBahayKey="kyusi-museo/bahay-modernismo/quiz-v1";
    const fresh=()=>({answers:data.quiz.map(()=>null),current:0,submitted:false,score:null,stamp:false});
    let progress=fresh();
    try{
        const saved=JSON.parse(localStorage.getItem(quizKey)||"null");
        if(saved&&Array.isArray(saved.answers)&&saved.answers.length===data.quiz.length){
            progress.answers=saved.answers.map(a=>Number.isInteger(a)&&a>=0&&a<4?a:null);
            progress.current=Math.max(0,Math.min(data.quiz.length-1,Number(saved.current)||0));
            progress.submitted=saved.submitted===true&&Number.isInteger(saved.score);
            progress.score=progress.submitted?saved.score:null;
            progress.stamp=saved.stamp===true||progress.submitted&&progress.score>=4;
        }
    }catch(_){}
    function saveQuiz(){try{localStorage.setItem(quizKey,JSON.stringify(progress));}catch(_){}}
    function bahayStamp(){
        try{return [bahayKey,otherBahayKey].some(key=>{
            const p=JSON.parse(localStorage.getItem(key)||"null");return !!(p&&(p.stamp===true||p.submitted&&p.score>=4));
        });}catch(_){return false;}
    }
    const stampSvg=(path)=>'<svg viewBox="0 0 24 24" aria-hidden="true" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg>';
    const stampList=[
        {title:"Presidential Car Museum",icon:stampSvg('<path d="m5 11 1.5-4h11L19 11M5 11H4a1 1 0 0 0-1 1v6h2m14-7h1a1 1 0 0 1 1 1v6h-2M5 18h14M5 11h14M5 16h2m10 0h2M7 18v2M17 18v2"/>'),earned:false},
        {title:"Bahay Modernismo",icon:stampSvg('<path d="M3 11 12 4l9 7v9H3zM9 20v-7h6v7M7 11h2m6 0h2"/>'),earned:false},
        {title:"Quezon Heritage House",icon:stampSvg('<path d="m3 10 9-6 9 6M5 10v10m14-10v10M2 20h20M9 20v-7h6v7M3 10h18"/>'),earned:false},
        {title:"Tandang Sora Women's Museum",icon:stampSvg('<circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V22m-4-3.5h8"/>'),earned:false},
        {title:"Libingan ni Manuel L. Quezon",icon:stampSvg('<path d="m10 4 2-2 2 2 2 15H8zM7 19h10v3H7z"/>'),earned:false}
    ];
    const checkSvg=stampSvg('<path d="m5 12 4 4 10-10"/>');
    const lockSvg=stampSvg('<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>');
    function renderPassport(){
        stampList[1].earned=bahayStamp();stampList[3].earned=progress.stamp;
        const count=stampList.filter(x=>x.earned).length;
        q("#tsw-passport-count").textContent=count+"/5";
        q("#tsw-passport-total").textContent=count+" of 5 stamps collected";
        q("#tsw-passport-bar-fill").style.width=(count/5*100)+"%";
        const area=q("#tsw-stamp-grid");area.replaceChildren();
        stampList.forEach(s=>{
            const card=el("div","tsw-stamp"+(s.earned?" is-earned":""));
            card.setAttribute("role","listitem");
            card.setAttribute("aria-label",s.title+(s.earned?", stamp earned":", not collected"));
            const badge=el("span","tsw-stamp-mark"),ring=el("span","tsw-stamp-ring");
            badge.innerHTML=s.earned?checkSvg:lockSvg;
            ring.innerHTML=s.icon;
            card.append(badge,ring,el("strong","",s.title));
            area.append(card);
        });
    }
    const quizDialog=q("#tsw-quiz-dialog"),passDialog=q("#tsw-passport-dialog"),msg=q("#tsw-quiz-message");
    function renderQuestion(){
        const area=q("#tsw-question");area.replaceChildren();
        const done=progress.submitted,index=progress.current;
        q("#tsw-quiz-progress").textContent=done?"YOUR RESULT":"QUESTION "+(index+1)+" OF "+data.quiz.length;
        q("#tsw-quiz-next").hidden=done;
        q("#tsw-quiz-retake").hidden=!done;
        if(done){
            const result=el("div","tsw-quiz-result");
            result.append(el("h3","",progress.score+"/5 correct"),el("p","",progress.score>=4?"You've earned your E-QC Stamp!":"You need 4 or 5 correct answers to earn the stamp. You can retake the quiz."));
            area.append(result);msg.textContent="";
        }else{
            const question=data.quiz[index],set=el("fieldset"),legend=el("legend","",question.q);
            set.append(legend);
            question.opts.forEach((option,i)=>{
                const label=el("label","tsw-choice"),input=el("input");
                input.type="radio";input.name="tsw-answer";input.value=String(i);
                input.checked=progress.answers[index]===i;
                input.addEventListener("change",()=>{progress.answers[index]=i;msg.textContent="";saveQuiz();});
                label.append(input,el("span","",option));set.append(label);
            });
            area.append(set);
            q("#tsw-quiz-next").textContent=index===data.quiz.length-1?"Claim E-QC Stamp →":"Next →";
            msg.textContent="";
        }
        renderPassport();
    }
    q("#tsw-quiz-form").addEventListener("submit",e=>{
        e.preventDefault();if(progress.submitted)return;
        const index=progress.current;
        if(progress.answers[index]===null){msg.textContent="Choose one answer before continuing.";return;}
        if(index<data.quiz.length-1){progress.current=index+1;saveQuiz();renderQuestion();return;}
        progress.score=data.quiz.reduce((total,item,i)=>total+(progress.answers[i]===item.a?1:0),0);
        progress.submitted=true;
        if(progress.score>=4)progress.stamp=true;
        saveQuiz();renderQuestion();
        if(progress.score>=4){quizDialog.close();renderPassport();openDialog(passDialog);}
    });
    q("#tsw-quiz-retake").addEventListener("click",()=>{
        const earned=progress.stamp;
        progress=fresh();progress.stamp=earned;
        saveQuiz();renderQuestion();
    });
    q("#tsw-quiz-open").addEventListener("click",()=>{renderQuestion();openDialog(quizDialog);});
    q("#tsw-passport-open").addEventListener("click",()=>{renderPassport();openDialog(passDialog);});
    q("#tsw-passport-explore").addEventListener("click",()=>passDialog.close());
    renderQuestion();

    /* Footer contact actions; only on the Women's Museum route. */
    document.querySelectorAll(".site-footer .footer-contact p").forEach(row=>{
        const spans=row.querySelectorAll("span"),value=spans[spans.length-1];
        if(!value||value.querySelector("a"))return;
        const text=value.textContent.trim();
        if(!text.includes("@")&&!text.startsWith("+"))return;
        const a=document.createElement("a");
        a.href=text.includes("@")?"mailto:"+text:"tel:"+text.replace(/[^+0-9]/g,"");
        a.textContent=text;a.style.color="inherit";value.replaceWith(a);
    });
})();
