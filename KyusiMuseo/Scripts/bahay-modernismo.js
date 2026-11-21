/* Bahay Modernismo interactions. No globals or dependencies on other museum pages. */
(function () {
    "use strict";
    const root=document.getElementById("bm");
    if(!root)return;
    document.body.classList.add("bm-page");
    document.documentElement.classList.add("bm-scroll-stable");
    const q=s=>root.querySelector(s), all=s=>Array.from(root.querySelectorAll(s));
    // Keep the page behind native dialogs completely stationary, even when the
    // browser hides its scrollbar. Shared by landmark, quiz, and passport dialogs.
    let pageLock=null;
    function lockBackground(){
        if(pageLock)return;
        const html=document.documentElement,body=document.body;
        pageLock={
            x:window.scrollX,y:window.scrollY,
            position:body.style.position,top:body.style.top,left:body.style.left,
            right:body.style.right,width:body.style.width,overflow:body.style.overflow,
            scrollbarGutter:html.style.scrollbarGutter
        };
        if(window.matchMedia("(min-width: 761px)").matches)html.style.scrollbarGutter="stable";
        const pageWidth=html.clientWidth;
        body.style.position="fixed";
        body.style.top=-pageLock.y+"px";
        body.style.left="0";
        body.style.right="auto";
        body.style.width=pageWidth+"px";
        body.style.overflow="hidden";
    }
    function unlockBackground(){
        if(!pageLock||root.querySelector("dialog[open]"))return;
        const saved=pageLock,html=document.documentElement,body=document.body;
        pageLock=null;
        body.style.position=saved.position;
        body.style.top=saved.top;
        body.style.left=saved.left;
        body.style.right=saved.right;
        body.style.width=saved.width;
        body.style.overflow=saved.overflow;
        html.style.scrollbarGutter=saved.scrollbarGutter;
        const priorBehavior=html.style.scrollBehavior;
        html.style.scrollBehavior="auto";
        window.scrollTo(saved.x,saved.y);
        html.style.scrollBehavior=priorBehavior;
    }
    const data=JSON.parse(q("#bm-data").textContent);
    const asset=name=>root.dataset.images+encodeURIComponent(name);
    // Use the Figma-quality photos in the large exhibit stage, and keep lighter originals for thumbnails.
    const hdGalleryPhotos={"garage.jpg":"garage-hd.png","bungalow.jpg":"bungalow-hd.png","dwelling.jpg":"dwelling-hd.png","broadcasting.jpg":"broadcasting-hd.png","glamor.jpg":"glamor-hd.png","atomic.jpg":"atomic-hd.png","kitchen.jpg":"kitchen-hd.png","boomer.jpg":"boomer-hd.png","american.jpg":"american-hd.png"};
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
    const photoIdleMs=60000,photoOnlyPauseMs=5000;
    function clearPhotoTimer(){if(photoTimer!==null){window.clearTimeout(photoTimer);photoTimer=null;}}
    function hidePhotoControls(){clearPhotoTimer();stopFigureHover();if(content.contains(document.activeElement))document.activeElement.blur();stopExhibitHover();stage.classList.add("is-photo-only");content.inert=true;reveal.hidden=false;photoToggle.setAttribute("aria-label","Show exhibit text");photoToggle.title="Show exhibit text";photoToggle.setAttribute("aria-pressed","true");scheduleAutoIdle();}
    function schedulePhotoView(){clearPhotoTimer();if(!stageVisible||document.hidden||stage.classList.contains("is-photo-only"))return;photoTimer=window.setTimeout(()=>{if(!stageVisible||document.hidden)return;if(content.contains(document.activeElement)&&document.activeElement.matches(":focus-visible")){schedulePhotoView();return;}hidePhotoControls();},photoIdleMs);}
    function restorePhotoControls(){stopAutoSlideshow();stage.classList.remove("is-photo-only");content.inert=false;reveal.hidden=true;photoToggle.setAttribute("aria-label","Hide exhibit text");photoToggle.title="Hide exhibit text";photoToggle.setAttribute("aria-pressed","false");schedulePhotoView();}
    photoToggle.addEventListener("click",()=>{if(stage.classList.contains("is-photo-only"))restorePhotoControls();else hidePhotoControls();});
    reveal.addEventListener("click",e=>{restorePhotoControls();if(e.detail===0)photoToggle.focus({preventScroll:true});});
    stage.addEventListener("click",()=>{if(!stage.classList.contains("is-photo-only"))schedulePhotoView();});
    stage.addEventListener("keydown",()=>{if(!stage.classList.contains("is-photo-only"))schedulePhotoView();});
    q(".bm-exhibit-description").addEventListener("scroll",()=>{if(!stage.classList.contains("is-photo-only"))schedulePhotoView();},{passive:true});
    document.addEventListener("visibilitychange",()=>{
        if(document.hidden){clearPhotoTimer();stopAutoSlideshow();}
        else{schedulePhotoView();scheduleAutoIdle();}
    });
    if("IntersectionObserver" in window){new IntersectionObserver(entries=>{stageVisible=entries[0].isIntersecting&&entries[0].intersectionRect.height>=Math.min(entries[0].boundingClientRect.height,window.innerHeight)*.4;if(stageVisible){if(!stage.classList.contains("is-photo-only"))schedulePhotoView();scheduleAutoIdle();}
        else{clearPhotoTimer();stopAutoSlideshow();}},{threshold:[0,.05,.1,.15,.2,.25,.3,.35,.4]}).observe(stage);}else{stageVisible=true;}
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


    // Three identical cycles: centering always moves the thumbnails from right to left.
    const totalExhibits=data.groups.length,originalThumbs=Array.from(thumbs.children);
    const cloneThumb=src=>{
        const b=src.cloneNode(true);b.tabIndex=-1;b.setAttribute("aria-hidden","true");
        b.addEventListener("click",()=>selectExhibit(Number(b.dataset.index),0,true));
        return b;
    };
    for(let i=totalExhibits-1;i>=0;i--)thumbs.prepend(cloneThumb(originalThumbs[i]));
    for(let i=0;i<totalExhibits;i++)thumbs.append(cloneThumb(originalThumbs[i]));
    const thumbnailCenter=b=>thumbs.scrollLeft+b.getBoundingClientRect().left-thumbs.getBoundingClientRect().left-(thumbs.clientWidth-b.clientWidth)/2;
    const cycleLength=()=>thumbs.children[totalExhibits*2].offsetLeft-thumbs.children[totalExhibits].offsetLeft;
    let previousExhibit=0,thumbSnap=null,renderedFigureGroup=-1;
    let idleTimer=null,autoStepTimer=null,autoPlaying=false,lastPointerMove=0;
    const slides=data.groups.flatMap((group,g)=>[group,...group.more].map((item,topic)=>({g,topic})));
    const autoInterval=8500;
    function stopFigureHover(){} // Figure buttons are manually scrollable; never auto-scroll on hover.
    function stopExhibitHover(){} // Kept as a no-op for the existing photo-only toggle.
    function stopAutoSlideshow(){
        autoPlaying=false;
        if(idleTimer!==null)clearTimeout(idleTimer);
        if(autoStepTimer!==null)clearTimeout(autoStepTimer);
        idleTimer=null;autoStepTimer=null;
    }
    function scheduleAutoIdle(){
        stopAutoSlideshow();
        // Wait five seconds AFTER the sixty-second text fade has switched to
        // photo-only mode. The slideshow must not race the text-hide timer.
        if(!stageVisible||document.hidden||document.querySelector("dialog[open]")||!stage.classList.contains("is-photo-only"))return;
        idleTimer=window.setTimeout(()=>{
            idleTimer=null;
            if(!stageVisible||document.hidden||document.querySelector("dialog[open]")||!stage.classList.contains("is-photo-only"))return;
            autoPlaying=true;advanceAutoSlide();
        },photoOnlyPauseMs);
    }
    function advanceAutoSlide(){
        if(!autoPlaying||!stageVisible||document.hidden||document.querySelector("dialog[open]")){stopAutoSlideshow();return;}
        stepSlide(1,true);
        autoStepTimer=window.setTimeout(advanceAutoSlide,autoInterval);
    }
    function markExhibitActivity(){
        if(!stageVisible)return;
        if(!stage.classList.contains("is-photo-only"))schedulePhotoView();
        scheduleAutoIdle();
    }
    ["pointerdown","keydown","touchstart","wheel"].forEach(type=>document.addEventListener(type,markExhibitActivity,{passive:true}));
    stage.addEventListener("pointermove",e=>{
        if(e.pointerType==="mouse"&&Date.now()-lastPointerMove>2200){
            lastPointerMove=Date.now();markExhibitActivity();
        }
    },{passive:true});
    stage.addEventListener("scroll",markExhibitActivity,{passive:true});
    // Move carousel forward with a deliberate, gentle easing instead of browser's fast smooth-scroll.
    let thumbAnimationFrame=null;
    function syncActiveThumbnail(){
        const matching=Array.from(thumbs.children).filter(b=>Number(b.dataset.index)===groupIndex);
        const active=matching.reduce((best,b)=>!best||Math.abs(thumbnailCenter(b)-thumbs.scrollLeft)<Math.abs(thumbnailCenter(best)-thumbs.scrollLeft)?b:best,null);
        Array.from(thumbs.children).forEach(b=>{
            const selected=b===active;
            b.classList.toggle("is-active",selected);
            b.setAttribute("aria-pressed",String(selected));
        });
    }

    // Recenter to the nearest copy: next moves left; previous moves right.
    // Three equal copies let 12 -> 01 and 01 -> 12 wrap without a long jump.
    function centerThumbnailNear(index,direction=0){
        if(thumbSnap!==null){clearTimeout(thumbSnap);thumbSnap=null;}
        if(thumbAnimationFrame!==null){cancelAnimationFrame(thumbAnimationFrame);thumbAnimationFrame=null;}
        const matching=()=>Array.from(thumbs.children).filter(b=>Number(b.dataset.index)===index)
            .map(b=>({b,position:thumbnailCenter(b)}));
        function nearest(){
            const available=matching().filter(x=>direction>0?x.position>thumbs.scrollLeft+2:direction<0?x.position<thumbs.scrollLeft-2:true);
            available.sort((a,b)=>Math.abs(a.position-thumbs.scrollLeft)-Math.abs(b.position-thumbs.scrollLeft));
            return available[0];
        }
        let target=nearest();
        if(!target){
            thumbs.scrollLeft=thumbnailCenter(thumbs.children[totalExhibits+previousExhibit]);
            target=nearest();
        }
        if(!target){syncActiveThumbnail();return;}
        const start=thumbs.scrollLeft,end=target.position,duration=reduced?0:390;
        function finish(){
            thumbAnimationFrame=null;
            // The same visual cycle is positioned centrally without reverse animation.
            thumbs.scrollLeft=thumbnailCenter(thumbs.children[totalExhibits+index]);
            syncActiveThumbnail();
        }
        if(duration===0){thumbs.scrollLeft=end;finish();return;}
        let begin=null;
        function tick(now){
            if(begin===null)begin=now;
            const t=Math.min(1,(now-begin)/duration);
            const eased=1-Math.pow(1-t,3);
            thumbs.scrollLeft=start+(end-start)*eased;
            syncActiveThumbnail();
            if(t<1)thumbAnimationFrame=requestAnimationFrame(tick);
            else finish();
        }
        thumbAnimationFrame=requestAnimationFrame(tick);
    }
    requestAnimationFrame(()=>{thumbs.scrollLeft=thumbnailCenter(thumbs.children[totalExhibits]);syncActiveThumbnail();});
    function updateSelected(scroll,direction=0){
        // A clicked thumbnail may keep keyboard focus even after the selection moves.
        // Remove that old focus so a previous exhibit doesn't retain a second gold frame.
        const focused=document.activeElement;
        if(focused&&thumbs.contains(focused)&&Number(focused.dataset.index)!==groupIndex)focused.blur();
        syncActiveThumbnail();
        if(scroll&&groupIndex!==previousExhibit)centerThumbnailNear(groupIndex,direction);
        previousExhibit=groupIndex;
        const nav=q("#bm-subnav"),group=data.groups[groupIndex],figures=[group].concat(group.more);
        const previousStrip=nav.querySelector(".bm-figure-strip");
        if(previousStrip&&previousStrip.contains(document.activeElement)){
            const focusAt=Array.from(previousStrip.children).indexOf(document.activeElement);
            if(renderedFigureGroup!==groupIndex||focusAt!==topicIndex)document.activeElement.blur();
        }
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
                nav.append(counter,strip);
            }
        }
        if(figures.length>1){
            nav.querySelector(".bm-figure-counter").textContent="FIGURES \u2022 "+String(topicIndex+1).padStart(2,"0")+" / "+String(figures.length).padStart(2,"0");
            const strip=nav.querySelector(".bm-figure-strip");
            Array.from(strip.children).forEach((b,i)=>{b.classList.toggle("is-active",i===topicIndex);b.setAttribute("aria-pressed",String(i===topicIndex));});
            const chosen=strip.children[topicIndex];
            if(chosen&&strip.scrollWidth>strip.clientWidth){
                const offset=chosen.getBoundingClientRect().left-strip.getBoundingClientRect().left;
                strip.scrollTo({left:Math.max(0,strip.scrollLeft+offset-(strip.clientWidth-chosen.clientWidth)/2),behavior:reduced?"auto":"smooth"});
            }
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
    function selectExhibit(index,sub,scroll,instant,automatic=false,direction=0){
        if(!automatic){restorePhotoControls();scheduleAutoIdle();}
        groupIndex=(index+data.groups.length)%data.groups.length;
        topicIndex=Math.min(Math.max(sub||0,0),data.groups[groupIndex].more.length);
        updateSelected(scroll,direction);
        const request={item:getTopic(),group:groupIndex,instant:reduced||instant===true,automatic};
        if(exhibitAnimating){pendingExhibit=request;return;}
        renderExhibit(request);
    }
    function stepSlide(direction,automatic=false){
        const at=slides.findIndex(x=>x.g===groupIndex&&x.topic===topicIndex);
        const next=slides[(at+direction+slides.length)%slides.length];
        selectExhibit(next.g,next.topic,next.g!==groupIndex,false,automatic,direction);
    }
    function renderExhibit(request){
        const {item,group,instant,automatic}=request;
        const fadeMs=automatic?1500:420;
        stage.style.setProperty("--bm-exhibit-fade",fadeMs+"ms");
        stage.style.setProperty("--bm-exhibit-text-fade",(automatic?650:250)+"ms");
        if(instant){setPhoto(activeImg,hdGalleryPhotos[item.img]||item.img);activeImg.alt=item.title;activeImg.style.opacity="1";nextImg.style.opacity="0";setText(item,group);return;}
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
                },fadeMs+60);
            },automatic?140:40);
        }
        probe.onload=()=>{if(probe.decode){probe.decode().then(ready,ready);}else ready();};
        probe.onerror=()=>{complete();};
        probe.src=asset(hdGalleryPhotos[item.img]||item.img);
    }
    all("[data-exhibit-dir]").forEach(b=>b.addEventListener("click",()=>stepSlide(Number(b.dataset.exhibitDir))));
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

    // Detect the section currently occupying the center of the screen, so
    // keyboard arrows work immediately after scrolling to the exhibit.
    // Keep this separate from the inactivity / automatic photo slideshow timer.
    let exhibitKeyboardActive=false,keyboardViewportFrame=null;
    function updateExhibitKeyboardViewport(){
        keyboardViewportFrame=null;
        const rect=stage.getBoundingClientRect();
        const viewportHeight=window.innerHeight||document.documentElement.clientHeight;
        const visible=Math.max(0,Math.min(viewportHeight,rect.bottom)-Math.max(0,rect.top));
        const center=viewportHeight/2;
        exhibitKeyboardActive=!document.hidden&&visible>=Math.min(160,viewportHeight*.25)&&rect.top<=center&&rect.bottom>=center;
    }
    function scheduleExhibitKeyboardViewport(){
        if(keyboardViewportFrame!==null)return;
        keyboardViewportFrame=requestAnimationFrame(updateExhibitKeyboardViewport);
    }
    window.addEventListener("scroll",scheduleExhibitKeyboardViewport,{passive:true});
    window.addEventListener("resize",scheduleExhibitKeyboardViewport,{passive:true});
    document.addEventListener("visibilitychange",scheduleExhibitKeyboardViewport);
    if("IntersectionObserver" in window){
        const keyboardObserver=new IntersectionObserver(scheduleExhibitKeyboardViewport,{threshold:[0,.1,.25,.5,.75,1]});
        keyboardObserver.observe(stage);
    }
    scheduleExhibitKeyboardViewport();
    // One handler serves both the document and the thumbnail strip; handling
    // arrows in both places would otherwise advance two pictures per keypress.
    document.addEventListener("keydown",e=>{
        if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||
           document.querySelector("dialog[open]")||
           e.target.closest("input,textarea,select,[contenteditable='true']"))return;
        const direction=e.key==="ArrowLeft"||e.key==="<"?-1:e.key==="ArrowRight"||e.key===">"?1:0;
        if(!direction)return;
        // Check immediately as well as on scroll, avoiding stale selection if
        // the user presses an arrow at the end of a smooth scroll.
        updateExhibitKeyboardViewport();
        if(!exhibitKeyboardActive)return;
        if(e.target.closest("a,button,[role='button']")&&!stage.contains(e.target))return;
        e.preventDefault();
        if(thumbs.contains(document.activeElement))document.activeElement.blur();
        stepSlide(direction);
    });
    let touch=null;
    stage.addEventListener("touchstart",e=>{if(e.target.closest("button,.bm-thumbnails"))return;touch=[e.changedTouches[0].clientX,e.changedTouches[0].clientY];},{passive:true});
    stage.addEventListener("touchend",e=>{if(!touch)return;const t=e.changedTouches[0],dx=t.clientX-touch[0],dy=t.clientY-touch[1];touch=null;if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*1.4)stepSlide(dx<0?1:-1);},{passive:true});
    // Clicking the unobstructed photo area follows the same figure-by-figure order.
    // Clicking figure buttons, text, and the eye does not trigger this action.
    stage.addEventListener("click",e=>{
        if(e.target!==stage||stage.classList.contains("is-photo-only")||e.pointerType&&e.pointerType!=="mouse")return;
        const bounds=stage.getBoundingClientRect();
        stepSlide(e.clientX<bounds.left+bounds.width/2?-1:1);
    });
    selectExhibit(0,0,false,true);
    if(!("IntersectionObserver" in window))scheduleAutoIdle();
    const [cityLead,cityRest]=twoParts(data.cityIntro);
    const cityParts=data.cityIntro.split(/(?<=\.)\s+(?=[A-Z])/);
    q("#bm-city-lead").textContent=cityParts[0]||cityLead;
    q("#bm-city-copy").textContent=cityParts.length>1?cityParts.slice(1).join("\n\n"):cityRest;
    const modal=q("#bm-modal");let cityIndex=0,modalKind="",lastFocus=null,modalAnimation=null,closing=false;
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
            lockBackground();modal.showModal();
            if(!reduced&&typeof modal.animate==="function"){
                modalAnimation=modal.animate([{transform:modalTransform(lastFocus),opacity:.45},{transform:"none",opacity:1}],{duration:380,easing:"cubic-bezier(.2,.75,.25,1)"});
                modalAnimation.finished.catch(()=>{});
            }
            if(lastFocus&&typeof lastFocus.blur==="function")lastFocus.blur();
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
    modal.addEventListener("close",()=>{if(modalAnimation)modalAnimation.cancel();modalAnimation=null;closing=false;modal.classList.remove("is-closing");unlockBackground();if(lastFocus&&lastFocus.isConnected)lastFocus.focus({preventScroll:true});lastFocus=null;scheduleAutoIdle();});
    q("#bm-modal-close").addEventListener("click",closeModal);
    modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
    function selectCity(i,open){cityIndex=(i+data.city.length)%data.city.length;all(".bm-city-cards button,.bm-city-dots button").forEach(b=>{b.classList.toggle("is-active",Number(b.dataset.city)===cityIndex);b.setAttribute("aria-pressed",String(Number(b.dataset.city)===cityIndex));});if(open){openModal("city",data.city[cityIndex]);}}
    data.city.forEach((item,i)=>{const card=button("",item.title);card.dataset.city=i;const img=E("img");img.alt="";img.loading="lazy";setPhoto(img,item.image||item.thumbnail);card.append(img,E("span","",item.title));card.addEventListener("click",()=>selectCity(i,true));q("#bm-city-cards").append(card);const dot=button("",item.title);dot.dataset.city=i;dot.addEventListener("click",()=>selectCity(i,true));q("#bm-city-dots").append(dot);});
    selectCity(0,false);
    q("#bm-modal-prev").addEventListener("click",()=>selectCity(cityIndex-1,true));q("#bm-modal-next").addEventListener("click",()=>selectCity(cityIndex+1,true));
    modal.addEventListener("keydown",e=>{if(modalKind==="city"&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();selectCity(cityIndex+(e.key==="ArrowRight"?1:-1),true);}});
    q("#bm-timeline-intro").textContent=data.timelineIntro;
    data.years.forEach(item=>{const node=E("article","bm-year-node"),card=E("div","bm-year-card");card.append(E("h3","",item.year),E("p","",item.body));node.append(card);q("#bm-year-nodes").append(node);});

    const timeline=q("#bm-timeline-scroll");
    let timelineHoverFrame=0,timelineHoverDir=0,timelineHoverLast=0;
    function stopTimelineHover(){if(timelineHoverFrame)cancelAnimationFrame(timelineHoverFrame);timelineHoverFrame=0;timelineHoverDir=0;timelineHoverLast=0;}
    function scrollTimelineFrame(now){
        const elapsed=timelineHoverLast?Math.min(45,now-timelineHoverLast):16;timelineHoverLast=now;
        timeline.scrollLeft+=timelineHoverDir*elapsed*.11;
        if(!timelineHoverDir||timeline.scrollLeft<=0&&timelineHoverDir<0||timeline.scrollLeft+timeline.clientWidth>=timeline.scrollWidth-1&&timelineHoverDir>0){stopTimelineHover();return;}
        timelineHoverFrame=requestAnimationFrame(scrollTimelineFrame);
    }
    timeline.addEventListener("pointermove",e=>{
        if(reduced||e.pointerType!=="mouse")return;
        const r=timeline.getBoundingClientRect(),x=e.clientX-r.left,edge=Math.min(170,r.width*.18);
        const dir=x<edge?-1:x>r.width-edge?1:0;
        if(dir===timelineHoverDir)return;
        stopTimelineHover();timelineHoverDir=dir;
        if(dir)timelineHoverFrame=requestAnimationFrame(scrollTimelineFrame);
    });
    ["pointerleave","pointerdown","touchstart","wheel"].forEach(evt=>timeline.addEventListener(evt,stopTimelineHover,{passive:true}));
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
    // Activate the footer's existing contact details only on this museum page.
    const footer=document.querySelector(".site-footer .footer-contact");
    if(footer){
        footer.querySelectorAll("p").forEach(p=>{
            const span=p.querySelector("span:last-child");if(!span)return;
            const value=span.textContent.trim(),isEmail=value.includes("@"),isPhone=value.startsWith("+");
            if(!isEmail&&!isPhone)return;
            const a=document.createElement("a");a.textContent=value;
            a.href=isEmail?"mailto:"+value:"tel:"+value.replace(/[^+0-9]/g,"");
            a.className="bm-footer-link";span.replaceWith(a);
        });
    }
})();
