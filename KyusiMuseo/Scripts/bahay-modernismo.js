/* Bahay Modernismo interactions. No globals or dependencies on other museum pages. */
(function () {
    "use strict";
    const root=document.getElementById("bm");
    if(!root)return;
    const q=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
    const data=JSON.parse(q("#bm-data").textContent);
    const asset=name=>root.dataset.images+encodeURIComponent(name);
    const fallback=root.dataset.fallback;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motion=reduced?"auto":"smooth";
    const E=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!=null)el.textContent=txt;return el;};
    const button=(cls,label,txt)=>{const el=E("button",cls,txt);el.type="button";el.setAttribute("aria-label",label);return el;};
    function setPhoto(img,name){img.onerror=()=>{img.onerror=null;if(img.classList.contains("bm-city-model")){img.hidden=true;return;}if(img.closest(".bm-exhibit-stage")){img.removeAttribute("src");return;}img.src=fallback;};img.src=asset(name);}
    all("img[data-photo]").forEach(img=>setPhoto(img,img.dataset.photo));
    const residenceToggle=q(".bm-residence-toggle"),residenceMore=q("#bm-residence-more");
    if(residenceToggle&&residenceMore){residenceToggle.addEventListener("click",()=>{
        const open=residenceToggle.getAttribute("aria-expanded")!=="true";
        residenceMore.hidden=!open;
        residenceToggle.setAttribute("aria-expanded",String(open));
        residenceToggle.firstChild.nodeValue=open?"Show Less ":"Show More ";
    });}


    let groupIndex=0,topicIndex=0,transition=0,activeImg=q("#bm-exhibit-img"),nextImg=q("#bm-exhibit-next");
    const thumbs=q("#bm-thumbnails"),title=q("#bm-exhibit-title"),copy=q("#bm-exhibit-copy"),stage=q("#bm-exhibit-stage"),reveal=q("#bm-photo-reveal");
    const content=q(".bm-exhibit-content"),photoToggle=q("#bm-photo-toggle");let photoTimer=null,stageVisible=false;
    function clearPhotoTimer(){if(photoTimer!==null){window.clearTimeout(photoTimer);photoTimer=null;}}
    function hidePhotoControls(){clearPhotoTimer();stopFigureHover();if(content.contains(document.activeElement))document.activeElement.blur();stage.classList.add("is-photo-only");content.inert=true;reveal.hidden=false;photoToggle.setAttribute("aria-label","Show exhibit text");photoToggle.title="Show exhibit text";photoToggle.setAttribute("aria-pressed","true");}
    function schedulePhotoView(){clearPhotoTimer();if(!stageVisible||document.hidden||stage.classList.contains("is-photo-only"))return;photoTimer=window.setTimeout(()=>{if(!stageVisible||document.hidden)return;if(content.contains(document.activeElement)&&document.activeElement.matches(":focus-visible")){schedulePhotoView();return;}hidePhotoControls();},60000);}
    function restorePhotoControls(){stage.classList.remove("is-photo-only");content.inert=false;reveal.hidden=true;photoToggle.setAttribute("aria-label","Hide exhibit text");photoToggle.title="Hide exhibit text";photoToggle.setAttribute("aria-pressed","false");schedulePhotoView();}
    photoToggle.addEventListener("click",()=>{if(stage.classList.contains("is-photo-only"))restorePhotoControls();else hidePhotoControls();});
    reveal.addEventListener("click",e=>{restorePhotoControls();if(e.detail===0)photoToggle.focus({preventScroll:true});});
    stage.addEventListener("click",()=>{if(!stage.classList.contains("is-photo-only"))schedulePhotoView();});
    stage.addEventListener("keydown",()=>{if(!stage.classList.contains("is-photo-only"))schedulePhotoView();});
    q(".bm-exhibit-description").addEventListener("scroll",()=>{if(!stage.classList.contains("is-photo-only"))schedulePhotoView();},{passive:true});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)clearPhotoTimer();else schedulePhotoView();});
    if("IntersectionObserver" in window){new IntersectionObserver(entries=>{stageVisible=entries[0].isIntersecting&&entries[0].intersectionRect.height>=Math.min(entries[0].boundingClientRect.height,window.innerHeight)*.4;if(stageVisible){if(!stage.classList.contains("is-photo-only"))schedulePhotoView();}else clearPhotoTimer();},{threshold:[0,.05,.1,.15,.2,.25,.3,.35,.4]}).observe(stage);}else{stageVisible=true;}
    const twoParts=body=>{
        const boundaries=Array.from(body.matchAll(/[.!?](?=\s+[A-Z])/g),m=>m.index+1);
        if(boundaries.length<2)return [body,""];
        const target=Math.floor(body.length*.62),at=boundaries.reduce((a,b)=>Math.abs(b-target)<Math.abs(a-target)?b:a);
        return [body.slice(0,at).trim(),body.slice(at).trim()];
    };
    function getTopic(){const group=data.groups[groupIndex];return [group].concat(group.more)[topicIndex]||group;}
    data.groups.forEach((group,i)=>{
        const b=button("",group.title);b.dataset.index=i;b.setAttribute("aria-pressed","false");
        const img=E("img");img.alt="";img.loading="lazy";setPhoto(img,group.img);b.append(img,E("span","",String(i+1).padStart(2,"0")));b.addEventListener("click",()=>selectExhibit(i,0,true));thumbs.append(b);
    });
    let renderedFigureGroup=-1,hoverFrame=0;
    function stopFigureHover(){if(hoverFrame)cancelAnimationFrame(hoverFrame);hoverFrame=0;}
    function bindFigureHover(strip){
        let speed=0,last=0,fraction=0;
        function tick(now){const dt=last?Math.min(now-last,40):16;last=now;fraction+=speed*dt/1000;const step=Math.trunc(fraction);if(step){strip.scrollLeft+=step;fraction-=step;}if((speed<0&&strip.scrollLeft<=0)||(speed>0&&strip.scrollLeft>=strip.scrollWidth-strip.clientWidth-1)){stopFigureHover();return;}hoverFrame=requestAnimationFrame(tick);}
        strip.addEventListener("pointermove",e=>{if(reduced||e.pointerType!=="mouse")return;const rect=strip.getBoundingClientRect(),x=e.clientX-rect.left,edge=Math.min(110,rect.width*.25);speed=x<edge?-65*(1-x/edge):x>rect.width-edge?65*(1-(rect.width-x)/edge):0;if(!speed||strip.scrollWidth<=strip.clientWidth){stopFigureHover();return;}if(!hoverFrame){last=0;fraction=0;hoverFrame=requestAnimationFrame(tick);}});
        ["pointerleave","pointerdown","pointercancel","wheel","focusin"].forEach(event=>strip.addEventListener(event,stopFigureHover,{passive:true}));
    }
    function updateSelected(scroll){
        Array.from(thumbs.children).forEach((b,i)=>{b.classList.toggle("is-active",i===groupIndex);b.setAttribute("aria-pressed",String(i===groupIndex));});
        if(scroll){const b=thumbs.children[groupIndex];const offset=b.getBoundingClientRect().left-thumbs.getBoundingClientRect().left;thumbs.scrollTo({left:thumbs.scrollLeft+offset-(thumbs.clientWidth-b.clientWidth)/2,behavior:motion});}
        const nav=q("#bm-subnav"),group=data.groups[groupIndex],figures=[group].concat(group.more);
        if(renderedFigureGroup!==groupIndex){
            stopFigureHover();nav.replaceChildren();renderedFigureGroup=groupIndex;
            if(figures.length>1){
                const counter=E("span","bm-figure-counter");
                const strip=E("div","bm-figure-strip");strip.setAttribute("aria-label","Exhibit figure thumbnails");
                figures.forEach((item,i)=>{
                    const b=button("bm-figure",item.title);b.title=item.title;
                    const img=E("img");img.alt="";setPhoto(img,item.img);b.append(img);
                    b.addEventListener("click",()=>{stopFigureHover();selectExhibit(groupIndex,i,false);});
                    strip.append(b);
                });
                nav.append(counter,strip);bindFigureHover(strip);
            }
        }
        if(figures.length>1){
            nav.querySelector(".bm-figure-counter").textContent="FIGURES \u2022 "+String(topicIndex+1).padStart(2,"0")+" / "+String(figures.length).padStart(2,"0");
            const strip=nav.querySelector(".bm-figure-strip");
            Array.from(strip.children).forEach((b,i)=>{b.classList.toggle("is-active",i===topicIndex);b.setAttribute("aria-pressed",String(i===topicIndex));});
        }
    }
    function appendFacts(container,rows){container.replaceChildren();rows.forEach(([label,value])=>{container.append(E("dt","",label),E("dd","",value));});container.hidden=!rows.length;}
    function setText(item,displayGroup=groupIndex){
        const [lead,context]=twoParts(item.body),rows=item.facts||(context?[["Context",context]]:[]);
        title.textContent=item.title;
        q("#bm-exhibit-kicker").textContent="EXHIBIT "+String(displayGroup+1).padStart(2,"0")+(item.sub?" \u2022 "+item.sub:"");
        q("#bm-exhibit-text").textContent=item.lead||lead;
        appendFacts(q("#bm-exhibit-context"),rows);
        q(".bm-exhibit-description").classList.toggle("has-facts",rows.length>0);
        q(".bm-exhibit-description").scrollTop=0;
        copy.classList.remove("is-changing");
        schedulePhotoView();
    }
    let exhibitAnimating=false,pendingExhibit=null;
    function selectExhibit(index,sub,scroll,instant){
        restorePhotoControls();
        groupIndex=(index+data.groups.length)%data.groups.length;
        topicIndex=Math.min(Math.max(sub||0,0),data.groups[groupIndex].more.length);
        updateSelected(scroll);
        const request={item:getTopic(),group:groupIndex,instant:instant||reduced};
        if(exhibitAnimating){pendingExhibit=request;return;}
        renderExhibit(request);
    }
    function renderExhibit(request){
        const {item,group,instant}=request;
        if(instant){setPhoto(activeImg,item.img);activeImg.alt=item.title;activeImg.style.opacity="1";nextImg.style.opacity="0";setText(item,group);return;}
        exhibitAnimating=true;
        const incoming=nextImg,outgoing=activeImg,probe=new Image();
        function complete(){
            exhibitAnimating=false;
            if(pendingExhibit){const next=pendingExhibit;pendingExhibit=null;renderExhibit(next);}
        }
        function ready(){
            if(pendingExhibit){complete();return;}
            incoming.style.transition="none";incoming.style.opacity="0";incoming.style.zIndex="1";outgoing.style.zIndex="0";
            incoming.src=probe.src;incoming.alt=item.title;
            void incoming.offsetWidth;
            incoming.style.transition="";
            copy.classList.add("is-changing");
            window.setTimeout(()=>{
                incoming.style.opacity="1";
                setText(item,group);
                window.setTimeout(()=>{
                    outgoing.style.transition="none";outgoing.style.opacity="0";outgoing.style.zIndex="0";
                    incoming.style.zIndex="0";void outgoing.offsetWidth;outgoing.style.transition="";
                    activeImg=incoming;nextImg=outgoing;complete();
                },600);
            },180);
        }
        probe.onload=()=>{if(probe.decode){probe.decode().then(ready,ready);}else ready();};
        probe.onerror=()=>{complete();};
        probe.src=asset(item.img);
    }
    all("[data-exhibit-dir]").forEach(b=>b.addEventListener("click",()=>selectExhibit(groupIndex+Number(b.dataset.exhibitDir),0,true)));
    function scrollSection(target,content){
        const el=q(target);if(!el)return;
        const contentEl=content?el.querySelector(content):el;
        const top=(contentEl||el).getBoundingClientRect().top+window.scrollY;
        const header=document.querySelector(".site-header");
        const headerHeight=header&&getComputedStyle(header).position==="fixed"?header.getBoundingClientRect().height:0;
        window.scrollTo({top:Math.max(0,top-headerHeight-(target==="#bm-exhibits"?0:16)),behavior:motion});
    }
    const overviewLink=q('a[href="#bm-about"]');
    if(overviewLink)overviewLink.addEventListener("click",e=>{e.preventDefault();scrollSection("#bm-about",".bm-story");});
    all("[data-exhibit]").forEach(b=>b.addEventListener("click",()=>{
        selectExhibit(Number(b.dataset.exhibit),Number(b.dataset.sub||0),true);
        scrollSection(window.matchMedia("(min-width: 761px) and (min-height: 480px)").matches?"#bm-exhibits":"#bm-exhibit-stage");
    }));
    thumbs.addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();selectExhibit(groupIndex+(e.key==="ArrowRight"?1:-1),0,true);thumbs.children[groupIndex].focus({preventScroll:true});}});
    let touch=null;
    stage.addEventListener("touchstart",e=>{if(e.target.closest("button,.bm-thumbnails"))return;touch=[e.changedTouches[0].clientX,e.changedTouches[0].clientY];},{passive:true});
    stage.addEventListener("touchend",e=>{if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch[0],dy=t.clientY-touch[1];touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4)selectExhibit(groupIndex+(dx<0?1:-1),0,true);},{passive:true});
    selectExhibit(0,0,false,true);
    const [cityLead,cityRest]=twoParts(data.cityIntro);
    const cityParts=data.cityIntro.split(/(?<=\.)\s+(?=[A-Z])/);
    q("#bm-city-lead").textContent=cityParts[0]||cityLead;
    q("#bm-city-copy").textContent=cityParts.length>1?cityParts.slice(1).join("\n\n"):cityRest;
    const modal=q("#bm-modal");let cityIndex=0,modalKind="",lastFocus=null,modalAnimation=null,closing=false,previousOverflow="";
    function modalTransform(origin){
        if(!origin||!origin.isConnected)return "translateY(16px) scale(.96)";
        const a=origin.getBoundingClientRect(),b=modal.getBoundingClientRect();
        if(!a.width||!a.height||!b.width||!b.height||a.bottom<0||a.top>innerHeight||a.right<0||a.left>innerWidth)return "translateY(16px) scale(.96)";
        const scale=Math.min(.85,Math.max(.08,Math.max(a.width/b.width,a.height/b.height)));
        return "translate("+((a.left+a.width/2)-(b.left+b.width/2))+"px,"+((a.top+a.height/2)-(b.top+b.height/2))+"px) scale("+scale+")";
    }
    function openModal(kind,item){
        if(closing)return;modalKind=kind;if(!modal.open)lastFocus=document.activeElement;
        setPhoto(q("#bm-modal-img"),item.image||item.img);
        q("#bm-modal-img").alt=item.title;
        q("#bm-modal-title").textContent=item.title;
        q("#bm-modal-year").textContent=item.year||"";
        q("#bm-modal-caption").textContent=item.caption||"";
        q("#bm-modal-sub").textContent=item.sub||"QUEZON CITY \u2022 FROM HERE TO MODERNITY";
        const body=q("#bm-modal-body");body.replaceChildren(E("p","bm-modal-lead",item.lead||item.body));
        if(item.facts&&item.facts.length){const facts=E("dl","bm-modal-facts");appendFacts(facts,item.facts);body.append(facts);}
        body.scrollTop=0;
        q("#bm-modal-controls").hidden=kind!=="city";
        if(!modal.open){
            previousOverflow=document.body.style.overflow;modal.showModal();document.body.style.overflow="hidden";
            if(!reduced&&typeof modal.animate==="function"){
                modalAnimation=modal.animate([{transform:modalTransform(lastFocus),opacity:.45},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.2,.75,.25,1)"});
                modalAnimation.finished.catch(()=>{});
            }
            q("#bm-modal-close").focus({preventScroll:true});
        }
    }
    function closeModal(){
        if(!modal.open||closing)return;
        if(reduced||typeof modal.animate!=="function"){modal.close();return;}
        const current=getComputedStyle(modal),from={transform:current.transform,opacity:current.opacity};
        closing=true;modal.classList.add("is-closing");
        if(modalAnimation)modalAnimation.cancel();
        modalAnimation=modal.animate([from,{transform:modalTransform(lastFocus),opacity:0}],{duration:260,easing:"cubic-bezier(.4,0,.6,1)",fill:"forwards"});
        modalAnimation.finished.then(()=>{if(modal.open)modal.close();},()=>{if(modal.open)modal.close();});
    }
    modal.addEventListener("cancel",e=>{e.preventDefault();closeModal();});
    modal.addEventListener("close",()=>{if(modalAnimation)modalAnimation.cancel();modalAnimation=null;closing=false;modal.classList.remove("is-closing");document.body.style.overflow=previousOverflow;if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true});lastFocus=null;});
    q("#bm-modal-close").addEventListener("click",closeModal);
    modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
    function selectCity(i,open){cityIndex=(i+data.city.length)%data.city.length;all(".bm-city-cards button,.bm-city-dots button").forEach(b=>{b.classList.toggle("is-active",Number(b.dataset.city)===cityIndex);b.setAttribute("aria-pressed",String(Number(b.dataset.city)===cityIndex));});if(open){openModal("city",data.city[cityIndex]);}}
    data.city.forEach((item,i)=>{const card=button("",item.title);card.dataset.city=i;const img=E("img");img.alt="";img.loading="lazy";setPhoto(img,item.thumbnail||item.image);card.append(img,E("span","",item.title));card.addEventListener("click",()=>selectCity(i,true));q("#bm-city-cards").append(card);const dot=button("",item.title);dot.dataset.city=i;dot.addEventListener("click",()=>selectCity(i,true));q("#bm-city-dots").append(dot);});
    selectCity(0,false);
    q("#bm-modal-prev").addEventListener("click",()=>selectCity(cityIndex-1,true));q("#bm-modal-next").addEventListener("click",()=>selectCity(cityIndex+1,true));
    modal.addEventListener("keydown",e=>{if(modalKind==="city"&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();selectCity(cityIndex+(e.key==="ArrowRight"?1:-1),true);}});
    q("#bm-timeline-intro").textContent=data.timelineIntro;
    data.years.forEach(item=>{const node=E("article","bm-year-node"),card=E("div","bm-year-card");card.append(E("h3","",item.year),E("p","",item.body));node.append(card);q("#bm-year-nodes").append(node);});
    const timeline=q("#bm-timeline-scroll");
    function timelineBy(dir){timeline.scrollBy({left:dir*Math.max(360,timeline.clientWidth*.72),behavior:motion});}
    q("#bm-timeline-prev").addEventListener("click",()=>timelineBy(-1));q("#bm-timeline-next").addEventListener("click",()=>timelineBy(1));
    const updateTimeline=()=>{q("#bm-timeline-prev").disabled=timeline.scrollLeft<3;q("#bm-timeline-next").disabled=timeline.scrollLeft+timeline.clientWidth>=timeline.scrollWidth-3;};
    timeline.addEventListener("scroll",updateTimeline,{passive:true});window.addEventListener("resize",updateTimeline);updateTimeline();
    timeline.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();timelineBy(e.key==="ArrowRight"?1:-1);}});
    // Native horizontal scrolling and trackpad gestures remain available. Mouse drag is an additional option.
    let drag=null;timeline.addEventListener("pointerdown",e=>{if(e.pointerType!=="mouse"||e.button!==0)return;drag={x:e.clientX,left:timeline.scrollLeft};timeline.setPointerCapture(e.pointerId);timeline.style.cursor="grabbing";});
    timeline.addEventListener("pointermove",e=>{if(!drag)return;timeline.scrollLeft=drag.left+drag.x-e.clientX;});
    ["pointerup","pointercancel","lostpointercapture"].forEach(event=>timeline.addEventListener(event,()=>{drag=null;timeline.style.cursor="";}));
    let mode="overview",eraIndex=0;
    data.eras.forEach((item,i)=>{const b=button("",item.title,item.title);b.dataset.era=i;b.addEventListener("click",()=>{eraIndex=i;if(mode==="overview")mode="read";renderEra();b.focus({preventScroll:true});});q("#bm-era-track").append(b);const card=button("", "Read "+item.title);card.append(E("h3","",item.title),E("p","",item.body));card.addEventListener("click",()=>{eraIndex=i;mode="read";renderEra();});q("#bm-era-overview").append(card);});
    function renderEra(){const overview=mode==="overview";all("[data-mode]").forEach(b=>{const checked=b.dataset.mode===mode;b.classList.toggle("is-active",checked);b.setAttribute("aria-pressed",String(checked));});all("[data-era]").forEach((b,i)=>{b.classList.toggle("is-active",i===eraIndex&&!overview);b.classList.toggle("is-overview",overview);b.setAttribute("aria-pressed",String(i===eraIndex&&!overview));});q("#bm-era-overview").hidden=!overview;q("#bm-era-detail").hidden=overview;q("#bm-era-nav").hidden=overview;if(overview){q("#bm-era-overview").scrollTop=0;return;}const item=data.eras[eraIndex];q("#bm-era-count").textContent=String(eraIndex+1).padStart(2,"0")+" / 05";q("#bm-era-title").textContent=item.title;q("#bm-era-title").classList.toggle("is-long-title",item.title.length>10);const body=q("#bm-era-body");body.replaceChildren();if(mode==="read")body.append(E("p","",item.body));else{(item.sentences||[item.body]).forEach((sentence,i)=>{const card=E("div","bm-sentence");card.append(E("span","",String(i+1)),E("p","",sentence));body.append(card);});}body.classList.remove("bm-animate");void body.offsetWidth;body.scrollTop=0;body.classList.add("bm-animate");q("#bm-era-prev").disabled=eraIndex===0;q("#bm-era-next").disabled=eraIndex===data.eras.length-1;}
    function stepEra(direction){
        const next=eraIndex+direction;
        if(next<0||next>=data.eras.length)return;
        eraIndex=next;if(mode==="overview")mode="read";renderEra();
    }
    all("[data-mode]").forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.mode;renderEra();b.focus({preventScroll:true});}));
    q("#bm-era-prev").addEventListener("click",()=>stepEra(-1));
    q("#bm-era-next").addEventListener("click",()=>stepEra(1));
    const eraSection=q("#bm-era");
    document.addEventListener("keydown",e=>{
        if(mode==="overview"||modal.open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.target.closest("input,textarea,select,[contenteditable=true]"))return;
        const direction=e.key==="ArrowLeft"||e.key==="<"?-1:e.key==="ArrowRight"||e.key===">"?1:0;
        if(!direction)return;
        const bounds=eraSection.getBoundingClientRect();
        const visible=Math.min(bounds.bottom,innerHeight)-Math.max(bounds.top,0);
        if(visible<Math.min(bounds.height,innerHeight)*.4)return;
        if(!eraSection.contains(e.target)&&e.target.closest("button,a,[tabindex]"))return;
        e.preventDefault();
        const fromTrack=e.target.closest("#bm-era-track");
        const fromArrow=e.target===q("#bm-era-prev")||e.target===q("#bm-era-next");
        stepEra(direction);
        if(fromTrack||fromArrow&&e.target.disabled)q("#bm-era-track").children[eraIndex].focus({preventScroll:true});
    });
    renderEra();
})();
