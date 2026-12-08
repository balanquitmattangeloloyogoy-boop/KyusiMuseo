/* Tandang Sora second-floor interactions
 * Handles the second-floor exhibit experience using the shared museum data.
 * Keeps image fallback and exhibit navigation behavior consistent with the landing page.
 */
(()=> {
"use strict";
const root=document.getElementById("ts-museum"),data=window.TANDANG_SORA_DATA;
if(!root||!data)return;
document.body.classList.add("ts-page");
const $=s=>root.querySelector(s),$$=s=>Array.from(root.querySelectorAll(s));
const E=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
// Image fallback for locally optimized assets: the GitHub source uses PNG, while the
// local optimizer saves PNG images as filename.png.webp. If PNG is missing,
// retry its WebP counterpart before any existing image-error placeholder runs.
root.addEventListener("error",function(event){
 const image=event.target;
 if(!(image instanceof HTMLImageElement))return;
 const source=image.getAttribute("src")||"";
 if(!/\/Content\/images\/tandang-sora\//i.test(source)||!/\.png(?:\?.*)?$/i.test(source))return;
 event.stopPropagation();
 image.setAttribute("src",source.replace(/\.png(\?.*)?$/i,".png.webp$1"));
},true);
const images=root.dataset.images,ground=data.exhibits.filter(x=>x.floor==="ground"),second=data.exhibits.filter(x=>x.floor==="second"),floors={ground,second};
const main=$("#ts-main"),detail=$("#ts-detail"),currentFloor=root.dataset.floor;
let active=null,previousHash="",chapterArrowStep=null;
// Some second-floor images use unpadded names (05-09). The Figma source
// has no real photo for 01, 10, 16, 18 or 21, so keep an intentional art
// treatment instead of rendering placeholder files or fabricated images.
const secondWithFigmaPhotos=new Set([2,3,4,5,6,7,8,9,11,12,13,14,15,17,19,20,22,23,24]);
const hasPhoto=x=>x.floor==="ground"||(x.floor==="second"&&secondWithFigmaPhotos.has(x.num));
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
const floorIndex={ground:0,second:0};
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
 const reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 row.scrollTo({left:target.offsetLeft-cards[0].offsetLeft,behavior:reduced?"auto":"smooth"});
}
// Counter follows the selected exhibit, not the leftmost visible card.
// This allows 24 / 24 even when the strip cannot physically scroll further.
for(const floor of [currentFloor]){
 const row=$("#ts-"+floor+"-cards");floors[floor].forEach(x=>row.append(makeCard(x)));
 updateCount(floor);
}
$$("[data-floor-nav]").forEach(b=>b.addEventListener("click",()=>moveFloor(b.dataset.floorNav,Number(b.dataset.dir))));
if("ResizeObserver" in window){
 const observer=new ResizeObserver(()=>updateCount(currentFloor));
 observer.observe($("#ts-"+currentFloor+"-cards"));
}else{
 addEventListener("resize",()=>updateCount(currentFloor));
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
 // Figma includes this heading in the hero; it does not repeat in the body.
 const tabs=E("div","ts-era-tabs"),section=E("section","ts-era-body");
 tabs.setAttribute("role","group");tabs.setAttribute("aria-label","Historical eras");
 section.setAttribute("aria-live","polite");main.append(tabs,section);
 const eras=secondFloorDocumentTimeline;
 function select(i){
  const era=eras[i],track=E("div","ts-dated-timeline");
  section.replaceChildren();
  (era.content||[]).forEach(row=>{
   if(!row.text?.trim())return;
   const event=E("div","ts-dated-milestone");
   if(row.year)event.append(E("strong","ts-dated-year",row.year));event.append(E("p","ts-dated-description",row.text.trim()));
   track.append(event);
  });
  section.append(track);
  [...tabs.children].forEach((b,j)=>{b.classList.toggle("is-active",j===i);b.setAttribute("aria-pressed",String(j===i));});
 }
 eras.forEach((era,i)=>{const b=E("button","",era.title);b.type="button";b.addEventListener("click",()=>select(i));tabs.append(b);});
 if(eras.length)select(0);
}
// Figma chapter 01-12: numbered pills, centered editorial text and a real photo panel.
function renderChapterShowcase(parent,rows){
 const chapters=window.TANDANG_SORA_CHAPTERS||[];
 if(!chapters.length)return;
 const section=E("section","ts-chapter-showcase");
 section.id="ts-chapter-showcase";
 section.setAttribute("aria-label","Alma Karlin's world journey chapters");
 const top=E("div","ts-chapter-head"),heading=E("div","ts-chapter-heading");
 heading.append(
  E("p","ts-kicker","ALMA KARLIN'S WORLD JOURNEY"),
  E("h2","","Chapters of Her Odyssey")
 );
 const ctrls=E("div","ts-chapter-controls"),count=E("span","ts-chapter-count","");
 count.setAttribute("aria-live","polite");
 const previous=E("button","ts-chapter-arrow","‹"),next=E("button","ts-chapter-arrow","›");
 previous.type=next.type="button";
 previous.setAttribute("aria-label","Previous chapter");
 next.setAttribute("aria-label","Next chapter");
 ctrls.append(count,previous,next);top.append(heading,ctrls);
 const pills=E("nav","ts-chapter-pills");pills.setAttribute("aria-label","Choose a chapter");
 const buttons=[];
 const plate=E("div","ts-chapter-plate");
 const editorial=E("article","ts-chapter-editorial"),index=E("p","ts-chapter-index");
 const title=E("h3","ts-chapter-title"),rule=E("span","ts-chapter-divider"),content=E("p","ts-chapter-copy");
 rule.setAttribute("aria-hidden","true");editorial.append(index,title,rule,content);
 const matte=E("div","ts-chapter-matte"),photo=E("img","ts-chapter-photo");
 photo.loading="lazy";photo.decoding="async";
 matte.append(photo);plate.append(editorial,matte);
 let current=0;
 function select(n){
  current=Math.max(0,Math.min(chapters.length-1,n));
  const chapter=chapters[current];
  count.textContent=String(current+1).padStart(2,"0")+" / "+chapters.length;
  index.textContent=count.textContent;
  title.textContent=chapter.title;
  content.textContent=chapter.text;
  photo.src=images+chapter.image;photo.alt="Alma Karlin's world journey: "+chapter.title;
  previous.disabled=current===0;next.disabled=current===chapters.length-1;
  buttons.forEach((b,i)=>{b.classList.toggle("is-active",i===current);b.setAttribute("aria-pressed",String(i===current));});
  const selected=buttons[current];
  if(selected&&pills.scrollWidth>pills.clientWidth){
   pills.scrollTo({left:Math.max(0,selected.offsetLeft-pills.offsetLeft-pills.clientWidth/2+selected.offsetWidth/2),behavior:"smooth"});
  }
 }
 chapters.forEach((chapter,i)=>{
  const b=E("button","ts-chapter-pill",String(i+1).padStart(2,"0"));
  b.type="button";b.setAttribute("aria-label","Chapter "+(i+1)+": "+chapter.title);
  b.addEventListener("click",()=>select(i));pills.append(b);buttons.push(b);
 });
 previous.addEventListener("click",()=>select(current-1));
 next.addEventListener("click",()=>select(current+1));
 // Keyboard arrows navigate these twelve chapters while the chapter panel is in view.
 chapterArrowStep=direction=>select(current+direction);
 section.append(top,pills,plate);parent.append(section);select(0);
}

/* Original image assets exported from the corresponding Figma content frames. */
const figmaMedia={"4":[["second-04-mother-ignacia.png","Mother Ignacia del Espiritu Santo"],["second-04-beaterio-constitution.png","Beaterio Constitution"],["second-04-sister-mary-mananzan.png","Sister Mary John Mananzan"],["second-04-ciudad-mistica.png","CIUDAD MISTICA"]],"5":[["second-05-katipunan-flag.png","Katipunan Flag"],["second-05-philippine-flag.png","Philippine Flag"],["second-05-balangiga.png","Balangiga"],["second-05-marcela-certificate.png","Marcela Marcelo Certificate"],["second-05-oraciones.png","Oraciones"],["second-05-gumamela-celis.png","Gumamela Celis"]],"6":[["second-06-gabriela-silang.png","Gabriela Silang"],["second-06-marina-dizon.png","Marina Dizon"],["second-06-marcela-marcelo.png","Marcela Marcelo"],["second-06-trinidad-tecson.png","Trinidad Tecson"],["second-06-gregoria-de-jesus.png","Gregoria de Jesus"],["second-06-rosa-sevilla-florentina-arellano.png","Rosa Sevilla Alvero & Florentina Arellano"]],"7":[["second-07-hilaria-aguinaldo.png","Hilaria del Rosario de Aguinaldo"],["second-07-agueda-kahabagan.png","Agueda Kahabagan"],["second-07-teresa-magbanua.png","Teresa Magbanua"],["second-07-casiana-nacionales.png","Casiana Nacionales"],["second-07-remedios-gomez.png","Remedios Gomez"],["second-07-nieves-fernandez.png","Nieves Fernandez"],["second-07-josefina-guerrero.png","Josefina Guerrero"],["second-07-maria-rosa-henson.png","Maria Rosa Henson"]],"8":[["second-08-petra-macliing.png","PETRA MACLI-ING"],["second-08-bai-hadja-fatima.png","BAI HADJA FATIMA MATABAY PLANG"],["second-08-princess-tarhata.png","PRINCESS TARHATA ALONTO LUCMAN"]],"11":[["second-11-mercedes.png","Mercedes Tiongson"],["second-11-girls-school.png","Girls' school in Manila"]],"12":[["second-12-concepcion.png","Concepcion Felix de Calderon"],["second-12-josefa-llanes-escoda.png","Josefa Llanes Escoda"],["second-12-trinidad-rizal.png","Trinidad Rizal"],["second-12-pura-kalaw.png","Pura Villanueva Kalaw"],["second-12-aurora-quezon.png","Aurora Antonia Aragon Quezon"]],"13":[["second-13-rally-mendiola.png","MAKIBAKA"],["second-13-gabriela.png","GABRIELA rally"],["second-13-kalayaan.png","KALAYAAN"],["second-13-pilipina.png","PILIPINA"],["second-13-rally-liwasang-boni.png","MAKIBAKA"]],"15":[["second-15-ipaglaban.png","Ipaglaban!"]],"17":[["second-17-geronima.png","Geronima T. Pecson"],["second-17-leticia-shahani.png","Leticia Ramos-Shahani"],["second-17-santanina-rasul.png","Santanina Tillah Rasu"],["second-17-miriam-santiago.png","Miriam Defensor Santiago"],["second-17-tecla-ziga.png","Tecla San Andres Ziga"]],"19":[["second-19-hidilyn.png","Hidilyn Diaz"],["second-19-encarnacion-alzona.png","Encarnación Amoranto Alzona"],["second-19-maria-orosa.png","Maria Ylagan Orosa"],["second-19-honoria-sison.png","Dr. Honoria Acosta Sison"],["second-19-lydia-de-vega.png","Lydia de Vega"]],"20":[["second-20-tattooed-woman.png","Tattooed Woman"],["second-20-leona-florentino.png","Leona Josefa Florentino"],["second-20-pelagia-mendoza.png","Pelagia Mendoza"]],"22":[["second-22-maria-ressa.png","Maria Ressa"],["second-22-women-writers.png","Women Writers in Media Now"]]};
function secondHeading(row){
 const n=row.name,t=row.t;
 return ["Heading","Sub-heading","Title","Chapter Title","Name","Date / Org Header","HONORS & LEGACY","Caption Title","Year","Section Title","T’boli Babaylan","Iraya Mangyan Ritual"].includes(n)
 || (t.length<95&&n===t);
}
function figure(item){
 if(!hasPhoto(item))return null;
 const figure=E("figure","ts-exhibit-figure"),photo=E("img","ts-exhibit-inline-photo");
 photo.loading="lazy";photo.src=item.floor==="second"&&item.num===3?images+"figma/babaylan-portrait.png":img(item);photo.alt=item.title;
 photo.onerror=()=>figure.remove();
 figure.append(photo);return figure;
}

function figmaPicture(file,label){
 const frame=E("figure","ts-figma-picture"),photo=E("img");
 photo.src=images+"figma/"+file;photo.alt=label;photo.loading="lazy";photo.decoding="async";
 photo.onerror=()=>frame.remove();
 frame.append(photo,E("figcaption","",label));
 return frame;
}
function narrative(main,rows,item){
 const wrapper=E("div","ts-second-story"),lead=E("div","ts-exhibit-lead");
 const intro=E("div","ts-second-story-text"),cover=(figmaMedia[item.num]||[]).length?null:figure(item);
 lead.append(intro);if(cover)lead.append(cover);wrapper.append(lead);
 const imagesForThisExhibit=figmaMedia[item.num]||[],used=new Set();
 const nameKey=s=>s.toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
 let current=intro,poem=null;
 const poetry=new Set(["I doubt and do not understand","What is the intent of the One","Who created this earth doomed to destruction?","There will be changes on this land;","Some people will take possession of it,","Others will inherit it.","This town shall be destroyed,","This province, this kingdom, this island."]);
 for(const row of rows){
  const n=row.name,t=row.t;
  if(n==="Byline"||n==="Pill Label"||/^Read more/.test(t))continue;
  if(poetry.has(t)){
   if(!poem){poem=E("blockquote","ts-exhibit-poem");current.append(poem);}
   poem.append(E("p","",t));continue;
  }
  const kicker=["Date Label","Section Label","Eyebrow"].includes(n),heading=secondHeading(row);
  if(kicker||heading){
   const section=E("section","ts-story-block");
   section.append(E(kicker?"p":"h3",kicker?"ts-content-kicker":"ts-content-heading",t));
   const matching=imagesForThisExhibit.find(([file,name])=>!used.has(file)&&(nameKey(t)===nameKey(name)||nameKey(t).includes(nameKey(name))));
   const rowbox=E("div",matching?"ts-story-block-spread":"ts-story-block-copy");
   const copy=E("div","ts-story-copy");
   rowbox.append(copy);
   if(matching){rowbox.append(figmaPicture(...matching));used.add(matching[0]);}
   section.append(rowbox);wrapper.append(section);current=copy;poem=null;
   continue;
  }
  current.append(E("p",/^Photo Credit|Caption/i.test(n)?"ts-source-note":"ts-article-paragraph",t));
 }
 const remainder=imagesForThisExhibit.filter(([file])=>!used.has(file));
 if(remainder.length){
  const gallery=E("section","ts-figma-gallery");
  const tiles=E("div","ts-figma-gallery-grid");
  remainder.forEach(([file,name])=>tiles.append(figmaPicture(file,name)));
  gallery.append(tiles);wrapper.append(gallery);
 }
 main.append(wrapper);
}

function melchora(main,rows,item){
 // Figma 279:537 / 279:538 / 279:550:
 // Two left-aligned text columns, unused right-side art slot, then
 // a divider and three stacked full-width story cards.
 const feature=E("div","ts-melchora-feature");
 const chapters=E("div","ts-melchora-chapters");
 const intro=[];let current=null,isHistory=false;
 const period=new Set(["1896 REVOLUTION","1903–1919","HONORS & LEGACY"]);
 for(const row of rows){
  const n=row.name,t=row.t;
  if(n==="Byline"||n==="Pill Label")continue;
  if(n==="Section Label"||t==="# Historical Chapters"){isHistory=true;current=null;continue;}
  if(period.has(t)){
   isHistory=true;current=E("section","ts-melchora-chapter");
   current.append(E("span","ts-chapter-label",t));chapters.append(current);continue;
  }
  if(secondHeading(row)){
   if(isHistory){
    if(!current){current=E("section","ts-melchora-chapter");chapters.append(current);}
   }else{current=E("section","ts-melchora-intro");intro.push(current);}
   current.append(E("h3","ts-content-heading",t));continue;
  }
  if(!current){current=E("section","ts-melchora-intro");intro.push(current);}
  current.append(E("p","ts-article-paragraph",t));
 }
 intro.forEach(section=>feature.append(section));
 const divider=E("div","ts-melchora-divider");
 divider.append(E("span","ts-melchora-divider-label","# Historical Chapters"),
                E("span","ts-melchora-divider-rule"));
 main.append(feature,divider,chapters);
}

/* Second-floor exhibits 01-08. Biographies and timeline are transcribed from
   the museum CONTENT document; image paths are existing Figma exports. */
const secondFloorDocumentBiographies={"6":{"Gabriela Silang":["Born in Santa, Ilocos Sur, was a Filipino revolutionary best known for her role as the female leader of the Ilocano independence movement from Spain.","Gabriela Silang, was the first female leader to spearhead a revolutionary movement against Spanish colonial rule. She and her husband, Diego Silang, led the Ilocos independence movement in 1762. Gabriela led nearly 2,000 troops against the Spaniards but was eventually captured and hanged in Vigan. Her legacy endures through women's organizations and the Order of Gabriela Silang, an all-female order."],"Marina Dizon":["Born in Tondo, Manila, was a heroine of the Philippine Revolution and one of the first women initiated into the Katipunan. She kept important documents for the Katipunan.","Marina Dizon, joined the Katipunan in 1893 and was elected as the first Secretary of the Katipunan’s women’s chapter. She would also perform in front of the Guardia Civil to divert attention from secret revolutionary meetings. While fleeing the Guardia Civil, she burned important Katipunan documents to prevent their capture."],"Marcela Marcelo":["Born in Malibay, then part of Paranaque, and known as Selang Bagsik, was a Filipina general in the Katipunan who fought during the Philippine Revolution against Spanish Colonial rule and was known to be armed with only a bolo.","Marcela Marcelo, also known as \"Selang Bagsik\" (Ferocious Sela) of Malibay, joined the battlefields armed only with a bolo. She died during the Battle of Pasong Santol in Cavite while leading soldiers in defense. She would later be depicted on the members' certificate of the Veteranos de la Revolucion."],"Trinidad Tecson":["Born in San Miguel, Bulacan, known as the \"Mother of Biak-na-Bato\" and \"Mother of Mercy,\" fought to gain the Philippine's independence.","Trinidad Tecson, known as the \"Mother of Biak-na-Bato,\" bravely acquired arms and ammunition by entering courthouses and jails and overpowering the Guardia Civil. She served as both a combatant and a nurse. Trinidad participated in 12 battles against the Spaniards."],"Gregoria de Jesus":["Born in Caloocan, also known as Oriang, was the founder and vice-president of the women's chapter of the Katipunan of the Philippines. She was also the custodian of the documents and seal of the Katipunan.","Gregoria de Jesus, known as \"Oriang\" and wife of Supremo Andres Bonifacio, served as the Vice President of the Katipunan's women's chapter. As a top officer and skilled soldier, Oriang endured many hardships during the revolution. After Andres Bonifacio's execution, she lived in the mountains with other revolutionaries, where she met Julio Nakpil. Oriang and Julio later married and had eight children."],"Rosa Sevilla Alvero & Florentina Arellano":["Rosa Sevilla Alvero (4 March 1879 - 11 May 1954) (the women in the middle left) born in Tondo, Manila and Florentina Arellano (1879-1928) (the women in the middle right) were female contributors to the newspapers La Independencia and La Republica, publications of the Philippine Revolution.","Rosa Sevilla–Alvero and Florentina Arellano were propagandists who contributed to the revolutionary publications El Heraldo de la Revolucion (The Herald of the Revolution) and La Independencia (The Independence)."]},"7":{"Hilaria del Rosario de Aguinaldo":["Hilaria del Rosario de Aguinaldo (17 February 1877 - 6 March 1921), born in Imus, Cavite, nursed the wounded during the revolution. She later set up the Hijas de la Revolucion (Daughters of the Philippine Revolution) and another association that later became the present-day Red Cross.","Hilaria del Rosario de Aguinaldo, was the first president of Asociación de la Cruz Roja (Red Cross Association), established in 1899. She organized humanitarian initiatives that aided those in need during the resistance."],"Agueda Kahabagan":["Agueda Kahabagan (birth and death dates unknown), known as the Tagalog Joan of Arc, was the first woman general in the Philippines. Born in Santa Cruz, Laguna.","Agueda Kahabagan, was the first documented female general who fought during the Philippine Revolution and the Philippine-American War. She led attacks in Laguna and other parts of the Southern Tagalog region."],"Teresa Magbanua":["Teresa Magbanua (13 October 1868 – August 1947), born in Pototan, Iloilo, was one of only a few women to join the Panay-based Visayan arm of the Katipunan.","Teresa Magbanua, dubbed as “the fiercest woman in the whole Visayan islands during the revolution,” was one of only a few women to join battles across Panay during the Philippine Revolution and the Philippine-American War and contributed to the resistance during the Japanese occupation."],"Casiana Nacionales":["An artist's imaginative rendition of her image as described by a relative.","Casiana Nacionales, also known as Geronima, was the only woman documented to join the 1901 surprise attack in Balangiga, Samar. This attack is considered one of the worst defeats of the United States during the Philippine-American War."],"Remedios Gomez":["Born in Mexico, Pampanga, is known as Commander Liwayway, of the Central Luzon Huks.","Remedios Gomez, also known as Kumander Liwayway, was part of the Central Luzon Hukbalahap and was regarded for her “military prowess” in Tarlac and Pampanga. Despite being greatly outnumbered, she led the defeat of Japanese troops during the Battle of Kamansi."],"Nieves Fernandez":["Born in Tacloban City, was a school teacher-turned-Huk commander from Leyte.","She showed an American soldier how to kill Japanese soldiers with a bolo.","Nieves Fernandez, a Hukbalahap commander from Leyte, became known as “The Silent Killer” who ambushed and killed Japanese soldiers on her own while only wielding a makeshift shotgun and a bolo knife."],"Josefina Guerrero":["Born in Lucban, Quezon, was a Filipina spy during World War II. Guerrero had leprosy and was an unsuspicious and effective surveillance asset for American allied forces. She wanted to be useful to the country even if she was sick with leprosy.","Josefina Guerrero, served as a surveillance asset for the United States and provided information critical in the recapture of Manila during World War II. Guerrero had leprosy and wanted to help her country despite her illness."],"Maria Rosa Henson":["Maria Rosa Henson (5 December 1927 – 18 August 1997), born in Pasay City, was a victim of sexual violence by Japanese soldiers at the onset of World War II. After fleeing to Pampanga, she joined the HUKBALAHAP, where she provided food, and medicine, and served as a messenger for the guerrillas. In 1992, she courageously went public with her story.","Maria Rosa Henson, also known as Lola Rosa, was sexually exploited by Japanese soldiers during World War II before joining the Hukbalahap in Pampanga. Henson was the first Filipina comfort woman to make her story public in 1992."]}};
const secondFloorDocumentTimeline=[{"title":"Precolonial Era","content":[{"year":"Precolonial Era","text":"Gender relations were more egalitarian. Women led the spiritual and cultural realms."}]},{"title":"Spanish Colonial Period","content":[{"year":"1565","text":"Start of Spanish colonial rule."},{"year":"1589","text":"Founding of Colegio de Santa Potenciana, the first school for girls"},{"year":"1684","text":"Founding of Beaterio de la Compañia de Jesus"},{"year":"1763","text":"Gabriela Silang led the revolutionary movement in Ilocos"},{"year":"1892","text":"Founding of the Superior Normal School for Women Teachers founded by the Assumption Sisters"},{"year":"1893 (July)","text":"Women were first initiated into the Katipunan"},{"year":"1896 (August)","text":"The Cry of Pugad Lawin marked the start of the Philippine Revolution against Spanish rule."},{"year":"August 29, 1896","text":"Tandang Sora was arrested."},{"year":"1898","text":"The Philippine Declaration of Independence was proclaimed. Meanwhile, Spain ceded the Philippines to the United States of America for $20 million in the 1898 Treaty of Paris."}]},{"title":"American Colonial Period","content":[{"year":"February 1899","text":"American infantry fired shots at Filipino forces"},{"year":"1899","text":"Beginning of the Philippine-American War"},{"year":"1901","text":"Emilio Aguinaldo surrendered to American forces"},{"year":"1902","text":"End of the Philippine-American War"},{"year":"1905","text":"Founding of Asociacion Feminista Filipina"},{"year":"1913","text":"Battle of Bud Bagsak in Sulu. It ended the long Muslim resistance against the Americans"},{"year":"1935","text":"Establishment of the Philippine Commonwealth"},{"year":"September 15, 1937","text":"President Manuel Quezon signed the Women’s Suffrage Bill into law, granting Filipino women the right to vote"},{"year":"1940","text":"Founding of the Girl Scouts of the Philippines"},{"year":"1941","text":"Elisa Ochoa was elected. She was the first woman legislator."}]},{"title":"Japanese Occupation","content":[{"year":"1942","text":"Start of Japanese occupation"},{"year":"1945","text":"End of Japanese occupation"}]},{"title":"Post-War and Independence Period","content":[{"year":"July 4, 1946","text":"Philippine Independence from the United States"},{"year":"1946-1960s","text":"Post-war recovery; women began entering male-dominated professions"},{"year":"1947","text":"Geronima T. Pecson was elected. She was the first woman senator."}]},{"title":"Martial Law and Women’s Rights Movements","content":[{"year":"1970","text":"First Quarter Storm"},{"year":"1972","text":"Declaration of Martial Law"},{"year":"1974","text":"Maryknoll College (now Miriam College) introduced and offered a subject on Women and Society"},{"year":"1975","text":"Establishment of the National Commission on the Role of Filipino Women (NCRFW)"},{"year":"1979","text":"United Nations adopted the Convention on the Elimination of All Forms of Discrimination Against Women (CEDAW). The first draft was prepared by Filipino diplomat and former Senator Leticia Ramos-Shahani"},{"year":"1981","text":"January 17: Lifting of Martial Law"},{"year":"1981","text":"Silliman University offered the first Certificate Course in Women’s Studies and founded the first Centre for Women’s Studies and Development"},{"year":"February 22-25, 1986","text":"EDSA People Power Revolution"}]},{"title":"Post-Martial Law and Contemporary Era","content":[{"year":"1986","text":"Corazon Aquino was elected president. She was the first woman president of the Philippines."},{"year":"","text":"Women's movements campaigned for gender equality provisions in the new constitution. Four organizations consolidated the proposals: Concerned Women of the Philippines, Women's Caucus, GABRIELA, and Lakas ng Kababaihan, spearheaded by PILIPINA."},{"year":"1987","text":"Gender equality was incorporated into the 1987 Constitution"},{"year":"March 1, 1988","text":"Proclamation No. 224 s. 1988, “Declaring the First Week of March of Every Year as Women’s Week and March 8, 1988, and Every Year Thereafter as Women’s Rights and International Peace Day.” Signed by former President Corazon C. Aquino on March 1, 1988, it affirmed our solidarity with the United Nations and recognized Filipino women’s contribution to the struggle for national independence, civil liberties, equality, and human rights."},{"year":"1989","text":"Approval and adoption of the Philippine Development Plan for Women (PDPW) 1989-1992, serving as the government’s blueprint for integrating women into development processes"},{"year":"1990","text":"RA 6949 or An Act to Declare March 8 of Every Year as Working Special Holiday to be known as the National Women‘s Day was signed by President Corazon C. Aquino on April 10, 1990."},{"year":"1992","text":"Enactment of Republic Act 7192: Women in Development and Nation Building Act"},{"year":"1995","text":"Approval and adoption of the Philippine Plan for Gender-Responsive Development 1995-2025"},{"year":"1995","text":"Beijing Declaration and Platform for Action (BPfA), a landmark document for advancing women's rights and gender equality worldwide. This was adopted during the Fourth World Conference on Women in 1995."},{"year":"2004","text":"RA 9262 or the Anti-Violence Against Women and Their Children Act was signed into law."},{"year":"August 14, 2009","text":"Enactment of the Philippine Magna Carta of Women"}]}];
function tsImage(file,alt,extraClass=""){
 const p=E("img",extraClass);p.src=images+"figma/"+file;p.alt=alt;p.loading="lazy";p.decoding="async";return p;
}
function tsText(tag,cls,value){return E(tag,cls,value||"");}
function tsBlock(...children){const box=E("div","ts-f2-block");box.append(...children);return box;}
function tsRow(item,n){return item.details?.[n]?.text?.trim()||"";}
const secondProfileDialog=E("dialog","ts-f2-profile-dialog");
secondProfileDialog.setAttribute("aria-label","Exhibit biography");
const profileClose=E("button","ts-f2-profile-close","×");profileClose.type="button";profileClose.setAttribute("aria-label","Close biography");
const profilePhoto=E("img","ts-f2-profile-photo");
const profileText=E("div","ts-f2-profile-text"),profileDate=E("p","ts-f2-date"),profileName=E("h2","ts-f2-profile-name"),profileBody=E("div","ts-f2-profile-body");
const profileCaption=E("p","ts-f2-profile-caption");
profileText.append(profileName,profileDate,profileBody,profileCaption);
const profileShell=E("div","ts-f2-profile-shell");profileShell.append(profileClose,profilePhoto,profileText);
secondProfileDialog.append(profileShell);
root.append(secondProfileDialog);
profileClose.addEventListener("click",()=>secondProfileDialog.close());
secondProfileDialog.addEventListener("click",e=>{if(e.target===secondProfileDialog)secondProfileDialog.close();});
function showSecondBiography(data){
 profileName.textContent=data.name;profileDate.textContent=(data.date||"").replace(/^\s*\((.*)\)\s*$/,"$1");
 const paragraphs=Array.isArray(data.paragraphs)?data.paragraphs.filter(Boolean):[data.bio||""];
 profileBody.replaceChildren(...paragraphs.map(text=>tsText("p","",text)));
 secondProfileDialog.classList.toggle("is-text-only",!!data.textOnly);
 secondProfileDialog.classList.toggle("is-document-biography",!!data.textOnly&&!!data.date);
 profilePhoto.hidden=!!data.textOnly;profileDate.hidden=!!data.textOnly&&!data.date;
 profileCaption.textContent=data.caption||"";profileCaption.hidden=!data.caption;
 if(!data.textOnly){profilePhoto.src=images+"figma/"+data.file;profilePhoto.alt=data.name;}
 secondProfileDialog.showModal();profileClose.focus();
}
function secondPortraitCards(main,item){
 const files=figmaMedia[item.num]||[],profiles=secondFloorDocumentBiographies[item.num]||{};
 const renderRange=(from,to,title)=>{
  const sec=E("section","ts-f2-portrait-section");
  if(item.num===7)sec.classList.add("ts-f2-portrait-section-four");
  if(title)sec.append(tsText("h2","ts-f2-portrait-group-title",title));
  const grid=E("div","ts-f2-portrait-grid");
  files.slice(from,to).forEach(([file,name],i)=>{
   const fullIndex=from+i;
   const cell=E("div","ts-f2-portrait-cell");
   const card=E("button","ts-f2-portrait-card");card.type="button";card.setAttribute("aria-label","Read more about "+name);
   const d=item.details||[];
   const at=d.findIndex(x=>x.text.trim().toLowerCase()===name.toLowerCase());
   const date=at>0&&d[at-1].name==="Dates"?d[at-1].text:(item.num===7&&name==="Casiana Nacionales"?"1901 BALANGIGA UPRISING":"");
   const info=E("span","ts-f2-portrait-label");
   info.append(tsText("span","ts-f2-date",date),tsText("strong","ts-f2-portrait-name",name));
   if(name==="Agueda Kahabagan")info.append(tsText("span","ts-f2-portrait-subtitle","The Tagalog Joan of Arc"));
   // Casiana’s illustration caption is below her portrait in Figma.
   info.append(tsText("span","ts-f2-readmore","Read more →"));
   card.append(tsImage(file,name),info);
   card.addEventListener("click",()=>showSecondBiography({name,date:name==="Agueda Kahabagan"?"DATES UNKNOWN · TAGALOG JOAN OF ARC":date,file,paragraphs:profiles[name]||[name],textOnly:true}));
   cell.append(card);
   if(item.num===7&&name==="Casiana Nacionales"){
    const caption=d.find(x=>x.name==="Sub-caption")?.text||profiles[name]?.[0]||"";
    if(caption)cell.append(tsText("p","ts-f2-portrait-outside-caption",caption));
   }
   if(item.num===7&&from===4){
    const credit=d.find(x=>x.name==="Photo Credit — "+name)?.text||"";
    if(credit)cell.append(tsText("p","ts-f2-portrait-outside-credit",credit));
   }
   grid.append(cell);
  });
  sec.append(grid);main.append(sec);
 };
 if(item.num===7){renderRange(0,4,"");renderRange(4,8,"JAPANESE OCCUPATION");}
 else renderRange(0,6,"");
}
function renderSecondThree(main,item){
 const d=item.details;const wrapper=E("div","ts-f2-babaylan");
 wrapper.append(tsText("p","ts-article-paragraph",tsRow(item,1)));
 const sec=E("section","ts-f2-babaylan-spread"),left=E("div","ts-f2-babaylan-copy");
 left.append(tsText("h2","ts-content-heading",tsRow(item,2)),tsText("p","ts-article-paragraph",tsRow(item,3)));
 const poem=E("blockquote","ts-f2-poem");
 d.slice(4,12).forEach(x=>poem.append(tsText("p","",x.text)));
 left.append(poem,tsText("p","ts-source-note",tsRow(item,12)),tsText("p","ts-article-paragraph",tsRow(item,13)));
 const art=E("div","ts-f2-babaylan-portrait");art.append(tsImage("babaylan-portrait.png","T’boli Babaylan portrait"));
 sec.append(left,art);wrapper.append(sec);
 wrapper.append(tsBlock(tsText("h2","ts-content-heading",tsRow(item,14)),tsText("p","ts-article-paragraph",tsRow(item,15))));
 main.append(wrapper);
}
function renderSecondFour(main,item){
 const block=E("div","ts-f2-faith");
 block.append(tsText("p","ts-article-paragraph",tsRow(item,1)));
 const spread=(name,content,file,caption,extra)=>{
  const row=E("section","ts-f2-faith-spread"),text=E("div","ts-f2-faith-text");
  text.append(tsText("h2","ts-content-heading",name));
  if(extra)text.append(tsText("p","ts-f2-date",extra));
  text.append(tsText("p","ts-article-paragraph",content));
  const pic=E("figure","ts-f2-faith-photo");pic.append(tsImage(file,name));
  if(caption)pic.append(tsText("figcaption","ts-source-note",caption));
  row.append(text,pic);block.append(row);
 };
 spread(tsRow(item,2),tsRow(item,4),"second-04-mother-ignacia.png","",tsRow(item,3));
 spread(tsRow(item,5),tsRow(item,6),"second-04-beaterio-constitution.png",tsRow(item,7));
 const portrait=E("section","ts-f2-faith-small-portrait");
 const pic=E("figure","");pic.append(tsImage("second-04-sister-mary-mananzan.png",tsRow(item,8)),tsText("figcaption","ts-source-note",tsRow(item,9)));
 portrait.append(pic);block.append(portrait);
 const banner=E("section","ts-f2-faith-banner");
 banner.append(tsImage("second-04-ciudad-mistica.png","Ciudad Mistica gathering"));
 const copy=E("div","ts-f2-faith-banner-copy");
 copy.append(tsText("p","ts-content-kicker",tsRow(item,10)),tsText("h2","ts-content-heading",tsRow(item,11)),E("span","ts-f2-gold-rule"),tsText("p","ts-article-paragraph",tsRow(item,12)));
 banner.append(copy);block.append(banner,tsText("p","ts-article-paragraph ts-f2-faith-outro",tsRow(item,13)));
 main.append(block);
}
function renderSecondFive(main,item){
 const d=item.details||[];
 const body=E("div","ts-f2-freedom");
 body.append(tsText("p","ts-article-paragraph",tsRow(item,1)),tsText("p","ts-article-paragraph",tsRow(item,2)));
 const gallery=E("div","ts-f2-freedom-gallery");
 (figmaMedia[5]||[]).forEach(([file,label],i)=>{
  const at=d.findIndex(x=>x.text.trim().toLowerCase()===label.toLowerCase());
  let caption="",credit="";
  for(let j=at+1;j<d.length&&j<=at+4;j++){
   if(!d[j]||!["Caption","Photo Credit"].includes(d[j].name))break;
   const text=d[j].text.trim();
   if(/^From the collection of\b/i.test(text)||d[j].name==="Photo Credit")credit=text;
   else if(!caption)caption=text;
  }
  const fig=E("figure","ts-f2-freedom-item");
  const image=E("div","ts-f2-freedom-image");image.append(tsImage(file,label));
  fig.append(image,tsText("h3","ts-content-heading",label),tsText("figcaption","ts-article-paragraph",caption));
  if(credit)fig.append(tsText("p","ts-source-note",credit));
  gallery.append(fig);
 });
 body.append(gallery);main.append(body);
}
function renderSecondEight(main,item){
 const wrapper=E("div","ts-f2-peace");
 wrapper.append(tsText("p","ts-article-paragraph ts-f2-peace-intro",tsRow(item,1)));
 const files=figmaMedia[8]||[];
 files.forEach(([file],i)=>{
  const offset=2+i*5;
  const name=tsRow(item,offset),date=tsRow(item,offset+1),lead=tsRow(item,offset+2),body=tsRow(item,offset+3),credit=tsRow(item,offset+4);
  const spread=E("section","ts-f2-peace-spread"+(i===1?" is-reversed":""));
  const art=E("div","ts-f2-peace-art");art.append(tsImage(file,name));
  const copy=E("div","ts-f2-peace-copy");
  copy.append(tsText("h2","ts-content-heading",name),tsText("p","ts-f2-date",date),E("span","ts-f2-peace-rule"));
  if(lead)copy.append(tsText("p","ts-f2-peace-lead",lead));
  if(body)copy.append(tsText("p","ts-f2-peace-narrative",body));
  if(credit)copy.append(tsText("p","ts-f2-peace-credit",credit));
  spread.append(art,copy);wrapper.append(spread);
 });
 main.append(wrapper);
}

/* Second floor exhibits 09–16. Narrative follows the museum CONTENT document;
   geometry follows the corresponding high-fidelity Figma detail frames. */
const tsMalolosCaption="The Women of Malolos, a group of 20 women from Malolos, Bulacan, participated in a peaceful movement for educational reforms in the country.";
const tsMalolosReading=[["Along with Alberta Uitangcoy (1865–1953) and Basilia Tantoco (1865–1925), led the women of Malolos in petitioning Governor-General Valeriano Weyler for permission to open a school where they could study Spanish.","The Spanish Royal Decree 1863 aimed to address education issues in the Philippines. While it mandated the creation of separate primary schools for boys and girls, the education system still favored boys and men."],["Boys were encouraged to take a wide range of courses, such as natural and social science, while girls received only primary education and were required to take sewing lessons instead. This system conditioned girls to believe their primary roles were as mothers and wives. They were denied equal access to learning Spanish, as friars branded those learning Spanish as filibusterers or enemies of Spain."],["Twenty women in Malolos refused to tolerate this discriminatory treatment. They demanded better education and teaching of Spanish to women. They petitioned Governor-General Valeriano Weyler to open a night school to learn the Castilian language, which operated from February to May 1889. The early closure of the school was due to subversion charges against Teodoro Sandico, their previous teacher who helped write the petition."]];
function tsF2Element(tag,cls,...children){
 const el=E(tag,cls);for(const child of children)if(child)el.append(child);
 return el;
}
function tsF2Para(text,cls="ts-article-paragraph"){
 return tsText("p",cls,text);
}
function tsF2ArticlePicture(file,caption,cls=""){
 const f=tsF2Element("figure","ts-f2-9-16-picture "+cls);
 f.append(tsImage(file,caption||"Exhibit photograph"));
 if(caption)f.append(tsText("figcaption","ts-source-note",caption));
 return f;
}
function renderSecondNine(main,item){
 const d=item.details||[],article=E("div","ts-f2-9-work");
 article.append(tsF2Para(tsRow(item,1)));
 const blocks=[
  {title:tsRow(item,2),paragraphs:[tsRow(item,3),tsRow(item,4)]},
  {title:tsRow(item,5),paragraphs:[tsRow(item,6)]},
  {title:tsRow(item,7),paragraphs:[tsRow(item,8),tsRow(item,9)]}
 ];
 for(const block of blocks){
  const sec=E("section","ts-f2-9-work-entry"),text=E("div","ts-f2-9-work-copy");
  text.append(tsText("h2","ts-content-heading",block.title),E("span","ts-f2-gold-rule"));
  block.paragraphs.filter(Boolean).forEach(x=>text.append(tsF2Para(x)));
  sec.append(text);article.append(sec);
 }
 main.append(article);
}
function renderSecondTen(main,item){
 const d=item.details||[],article=E("div","ts-f2-10-editorial");
 article.append(tsF2Para(tsRow(item,1)));
 const spread=E("section","ts-f2-10-spread");
 const text=E("div","ts-f2-10-copy");
 text.append(tsText("h2","ts-content-heading",tsRow(item,2)),E("span","ts-f2-gold-rule"),tsF2Para(tsRow(item,3),"ts-f2-10-lead"),tsF2Para(tsRow(item,4),"ts-f2-10-body"));
 spread.append(text);article.append(spread);main.append(article);
}
function renderSecondEleven(main,item){
 const article=E("div","ts-f2-11-malolos");
 const gallery=E("div","ts-f2-11-gallery");
 const cards=[
   {name:tsRow(item,2),date:tsRow(item,1),file:"second-11-mercedes.png",info:tsMalolosReading[0],portrait:true},
   {name:tsRow(item,4),file:"second-11-girls-school.png",info:tsMalolosReading[1]},
   {name:tsRow(item,7),file:"second-11-women-of-malolos.png",info:tsMalolosReading[2],credit:tsRow(item,6)}
 ];
 cards.forEach((entry,i)=>{
  const card=E("button","ts-f2-11-card"+(i===0?" is-portrait":""));card.type="button";
  card.setAttribute("aria-label","Read more: "+entry.name);
  const thumb=E("div","ts-f2-11-card-image");thumb.append(tsImage(entry.file,entry.name));
  const text=E("div","ts-f2-11-card-text");
  if(entry.date)text.append(tsText("span","ts-f2-date",entry.date));
  text.append(tsText("h3","ts-content-heading",entry.name),tsText("span","ts-f2-readmore","Read more →"));
  card.append(thumb,text);
  if(entry.credit)card.append(tsText("span","ts-f2-11-credit",entry.credit));
  card.addEventListener("click",()=>showSecondBiography({name:entry.name,date:entry.date||"",file:entry.file,paragraphs:entry.info,textOnly:true,caption:i===2?tsMalolosCaption:""}));
  gallery.append(card);
 });
 article.append(gallery);
 const listSection=E("section","ts-f2-11-list-section");
 listSection.append(tsText("h2","ts-content-heading",tsRow(item,9)),tsF2Para(tsRow(item,10)));
 const names=E("ul","ts-f2-11-names");
 item.details.slice(11,31).forEach(row=>{if(row.text.trim())names.append(tsText("li","",row.text.trim()));});
 listSection.append(names,tsF2Para(tsRow(item,31),"ts-source-note"),tsF2Para(tsRow(item,32)));
 article.append(listSection);main.append(article);
}
function renderSecondTwelve(main,item){
 const article=E("div","ts-f2-12-suffrage");
 article.append(tsF2Para(tsRow(item,1)));
 const items=[
  {name:tsRow(item,2),date:tsRow(item,3),text:[tsRow(item,4)],credit:tsRow(item,5),image:"second-12-concepcion.png"},
  {name:tsRow(item,6),date:tsRow(item,7),text:[tsRow(item,8)],image:"second-12-trinidad-rizal.png"},
  {name:tsRow(item,10),text:[tsRow(item,11)],caption:tsRow(item,9),image:"second-12-gota-de-leche.png"},
  {name:tsRow(item,12),date:tsRow(item,13),text:[tsRow(item,14),tsRow(item,15)],image:"second-12-pura-kalaw.png"},
  {name:tsRow(item,16),date:tsRow(item,17),text:[tsRow(item,18),tsRow(item,19)],image:"second-12-aurora-quezon.png"},
  {name:tsRow(item,20),text:[tsRow(item,21),tsRow(item,22)],credit:tsRow(item,23),image:"second-12-josefa-llanes-escoda.png"}
 ];
 const grid=E("div","ts-f2-12-magazine");
 items.forEach((entry,i)=>{
  const card=E("article","ts-f2-12-card");
  const picture=E("div","ts-f2-12-picture");picture.append(tsImage(entry.image,entry.name));card.append(picture);
  if(entry.caption)card.append(tsF2Para(entry.caption,"ts-source-note"));
  card.append(tsText("h2","ts-content-heading",entry.name));
  if(entry.date)card.append(tsF2Para(entry.date,"ts-f2-date"));
  card.append(E("span","ts-f2-gold-rule"));
  entry.text.filter(Boolean).forEach((t,j)=>card.append(tsF2Para(t,i===2?"ts-f2-12-body":(j===0?"ts-f2-12-lead":"ts-f2-12-body"))));
  if(entry.credit)card.append(tsF2Para(entry.credit,"ts-source-note"));
  grid.append(card);
 });
 article.append(grid,tsF2Para(tsRow(item,24)));main.append(article);
}
function renderSecondThirteen(main,item){
 const article=E("div","ts-f2-13-movement");
 [1,2,3].forEach(i=>article.append(tsF2Para(tsRow(item,i),"ts-f2-13-intro")));
 const timeline=E("div","ts-f2-13-timeline");
 function milestone(header,date,parts){
  const entry=E("section","ts-f2-13-milestone");
  const spine=E("div","ts-f2-13-spine");spine.append(E("span","ts-f2-13-dot"));
  const stack=E("div","ts-f2-13-stack");
  if(date)stack.append(tsF2Para(date,"ts-f2-13-date"));
  stack.append(header.startsWith("Lorena")?tsText("h2","ts-f2-13-person",header):tsF2Para(header,"ts-f2-13-org"));
  for(const part of parts)stack.append(part);
  entry.append(spine,stack);timeline.append(entry);
 }
 const body=(idx)=>tsF2Para(tsRow(item,idx),"ts-f2-13-body");
 const small=(idx)=>tsF2Para(tsRow(item,idx),"ts-f2-13-caption-title");
 const caption=(idx)=>tsF2Para(tsRow(item,idx),"ts-f2-13-caption");
 const slogan=(idx)=>tsF2Para(tsRow(item,idx),"ts-f2-13-slogan");
 const picture=(file,indices)=>{
  const fig=E("figure","ts-f2-13-photo");
  fig.append(tsImage(file,"Second Floor women's movement photograph"));
  if(indices.length){
   const label=E("figcaption","ts-f2-13-figcaption");
   indices.forEach(idx=>{
    const name=idx===30||idx===41?"ts-f2-13-caption-title":idx===33?"ts-f2-13-photo-credit":"ts-f2-13-caption";
    label.append(tsF2Para(tsRow(item,idx),name));
   });
   fig.append(label);
  }
  return fig;
 };
 milestone(tsRow(item,5),tsRow(item,4),[body(6),body(7)]);
 milestone(tsRow(item,8),"",[
  caption(9),body(10),body(11),
  picture("second-13-rally-mendiola.png",[12]),
  picture("second-13-rally-liwasang-boni.png",[13])
 ]);
 milestone(tsRow(item,14),"",[
  small(15),caption(16),body(17),body(18)
 ]);
 milestone(tsRow(item,19),"",[
  picture("second-13-pilipina.png",[20]),body(21),
  small(22),body(23),small(24),body(25),small(26),caption(27)
 ]);
 milestone(tsRow(item,28),"",[
  body(29),picture("second-13-kalayaan.png",[30,31,32,33]),
  body(34),small(35),caption(36),body(37),slogan(38)
 ]);
 milestone(tsRow(item,39),"",[
  body(40),picture("second-13-gabriela.png",[41]),body(42),body(43),slogan(44)
 ]);
 article.append(timeline);main.append(article);
}
function renderSecondFourteen(main,item){
 const article=E("div","ts-f2-14-panawagan");
 const split=E("div","ts-f2-14-split"),narrative=E("div","ts-f2-14-narrative");
 for(let i=1;i<=4;i++)narrative.append(tsF2Para(tsRow(item,i)));
 const credits=E("aside","ts-f2-14-credits");
 [
  ["Concept and Design",tsRow(item,5)],
  ["Production",tsRow(item,6)],
  ["",tsRow(item,7)]
 ].forEach(([key,val])=>{
  const row=E("div","ts-f2-14-credit");
  if(key)row.append(tsF2Para(key,"ts-content-kicker"));
  row.append(tsF2Para(val));credits.append(row);
 });
 split.append(narrative,credits);
 const slogans=E("ul","ts-f2-14-slogans");
 (item.details||[]).filter(x=>x.name==="Call Text").forEach(row=>slogans.append(tsText("li","",row.text.trim())));
 article.append(split,slogans);main.append(article);
}
function renderSecondFifteen(main,item){
 const feature=E("div","ts-f2-15-feature");
 const picture=E("figure","ts-f2-15-art");picture.append(tsImage("second-15-ipaglaban.png","Ipaglaban! textile artwork"));
 const content=E("div","ts-f2-15-copy");
 content.append(tsText("h2","ts-content-heading",tsRow(item,1)));
 for(let i=2;i<=5;i++)content.append(tsF2Para(tsRow(item,i)));
 const credits=E("div","ts-f2-15-credits");
 [["Concept and Design",tsRow(item,6)],["Production",tsRow(item,7)],["",tsRow(item,8)]].forEach(([key,val])=>{
  const col=E("div","ts-f2-15-credit");
  if(key)col.append(tsF2Para(key,"ts-content-kicker"));
  col.append(tsF2Para(val));credits.append(col);
 });
 // Figma places one three-column credit row below the whole image/text feature.
  feature.append(picture,content);main.append(feature,credits);
}
function renderSecondSixteen(main,item){
 const section=E("section","ts-f2-16-knowledge");
 section.append(tsF2Para(tsRow(item,1),"ts-f2-16-statement"));
 const institutes=E("ul","ts-f2-16-institutions");
 for(let i=2;i<=7;i++){
  const label=tsRow(item,i);
  institutes.append(tsText("li","",i===2?label.replace(", 1981, ",", 1981,\n"):label));
 }
 section.append(institutes,tsF2Para(tsRow(item,8),"ts-f2-16-closing"));
 main.append(section);
}


/* Second floor 17–24: each title maps to its actual Figma screen. Source
   paragraphs and biography details are copied from the museum CONTENT doc. */
const ts17Biography=["Was a suffragist and the first female senator of the Philippines. As a senator, she championed education through legislation, including the Free and Compulsory Education Act of 1953 and the Vocational Education Act.","Authored the first draft of the Convention on the Elimination of Discrimination Against Women (CEDAW), chaired the UN Commission on the Status of Women (CSW), and pushed for the establishment of the National Commission on the Role of Filipino Women (NCRFW). As a senator, Shahani authored landmark legislation such as the Strengthening the Prohibition of Discrimination Against Women in the Workplace Act and the Anti-Rape Law and Rape Victim Assistance and Protection Act.","Was the first Muslim woman senator of the Philippines, serving from 1987 to 1995. In the Senate, she authored eight laws and chaired the committees on Civil Service and Government Recognition and Women and Family Relations. She was conferred the Tandang Sora Award in 2019.","Dubbed as the \"Iron Lady of Asia,\" became the youngest presiding judge of the Regional Trial Court in Quezon City and the first Filipino and Asian from a developing country elected as a judge at the International Criminal Court (ICC). She was awarded the Ramon Magsaysay Award, Asia's highest honor for transformative leadership.","Was the first woman to top the Philippine Bar Exams in 1930. She served in the Department of Justice before being elected to Congress in 1955 and later became a senator during the Sixth Congress. Ziga was a strong advocate for women's and children's rights and played a key role in regulating the practice of dietetics in the Philippines."];
const ts19Biography=["Was a pioneering Filipino historian, educator and suffragist. The first Filipino woman to obtain a Ph.D. She was conferred in 1985 the rank and title of National Scientist of the Philippines.\n\nEncarnacion Alzona (first female historian and woman to earn PhD), Natividad Almeda-López (first female lawyer), Mercedes Raffiñan Villarosa (first woman licensed architect), Emerita Quito (pioneer Filipina philosopher)","Was a food technologist, pharmaceutical chemist, humanitarian, and war heroine during World War II. Born in Taal, Batangas and an Orosa Palayok\n\nFe del Mundo (doctor who founded the first pediatric hospital in the Philippines and the first woman to study at Harvard Medical School), Maria Ylagan Orosa (inventor and food scientist), Honoria Acosta-Sison (first Filipino woman medical doctor), Luz Oliveros-Belardo (pharmaceutical chemist, National Scientist)"];
const ts22Biography=["A journalist and author, was awarded the Nobel Peace Prize in 2021 for her efforts to safeguard freedom of speech and expression.","Seated L-R: Sheila S Coronel, Fanny Garcia, Sol Juvida, Rochit Tañedo. Standing L-R: Paulynn Sicam,  Ma. Ceres P. Doyo, JoAnn Q. Maglipon, Marites D. Vitug, Karina A. Bolasco, Marra PL Lanot, Neni SR Cruz (Not in the photo are Leonor Aureus Briscoe, Arlene Babst-Vokey, Mila Astorga-Garcia, Fe Panaligan Koons, Sylvia L. Mayuga, Gemma Nemenzo, Lilia Quindoza Santiago, Marites Dañguilan Vitug, and Criselda Yabes)"];
function tsF3Title(text){return tsText("h2","ts-content-heading",text)}
function tsF3Line(){return E("span","ts-f3-gold-line")}
function tsF3Section(label){
 const row=E("div","ts-f3-section-heading");
 row.append(tsText("h2","",label),E("span","ts-f3-rule"));
 return row;
}
function tsF3CardImage(file,alt){
 const box=E("div","ts-f3-photo");
 box.append(tsImage(file,alt));return box;
}
function tsF3OpenBiography(name,date,file,bio,caption,textOnly){
 showSecondBiography({name,date,file,bio,caption:textOnly?"":(caption||""),textOnly:!!textOnly});
}
function tsF3ClickableCard(card,openBiography){
 card.classList.add("ts-f3-clickable");
 card.tabIndex=0;
 card.setAttribute("role","button");
 card.setAttribute("aria-label","Read more about "+(card.querySelector("h2")?.textContent||"this person"));
 card.addEventListener("click",e=>{if(!e.target.closest("button,a"))openBiography();});
 card.addEventListener("keydown",e=>{
  if(e.target!==card||!(e.key==="Enter"||e.key===" "))return;
  e.preventDefault();openBiography();
 });
}
function renderSecondSeventeen(main,item){
 const root17=E("div","ts-f3-governance");
 const intro=E("div","ts-f3-governance-intro");
 for(let i=1;i<=3;i++)intro.append(tsF2Para(tsRow(item,i)));
 root17.append(intro);
 const entries=[
  ["second-17-geronima.png",4,5,6],
  ["second-17-leticia-shahani.png",7,8,9],
  ["second-17-santanina-rasul.png",10,11,12],
  ["second-17-miriam-santiago.png",13,14,15],
  ["second-17-tecla-ziga.png",16,17,18]
 ];
 const gallery=E("div","ts-f3-governance-grid");
 entries.forEach(([file,dt,nm,cr],i)=>{
  const name=tsRow(item,nm),date=tsRow(item,dt),credit=tsRow(item,cr);
  const card=E("article","ts-f3-governance-card");
  const image=tsF3CardImage(file,name);
  const info=E("div","ts-f3-card-info");
  info.append(tsF2Para(date,"ts-f3-date"),tsF3Title(name),tsF2Para(credit,"ts-source-note"));
  const link=E("button","ts-f3-readmore","Read more →");
  link.type="button";
  link.setAttribute("aria-label","Read more about "+name);
  const read=()=>tsF3OpenBiography(name,date,file,ts17Biography[i],"",true);
   link.addEventListener("click",read);
  info.append(link);card.append(image,info);tsF3ClickableCard(card,read);gallery.append(card);
 });
 root17.append(gallery);main.append(root17);
}
function renderSecondEighteen(main,item){
 const wrap=E("div","ts-f3-legislations");
 wrap.append(tsF2Para(tsRow(item,1),"ts-f3-law-intro"));
 let group=null,timeline=null,lastDate=null;
 const newSection=(label)=>{
   const sec=E("section","ts-f3-legislation-group");
   if(label)sec.append(tsText("h2","ts-f3-law-chapter",label));
   const tl=E("div","ts-f3-legislation-timeline");
   sec.append(tl);wrap.append(sec);group=sec;timeline=tl;
 };
 newSection("");
 for(const row of item.details.slice(2)){
   const n=row.name||"",t=(row.text||"").trim();
   if(n.startsWith("←")||n.includes("Next exhibit"))break;
   if(n==="Addressing Violence Against Women and Ge"||n==="Women’s Health"){
     newSection(t);lastDate=null;continue;
   }
   if(n==="Date Header"){
     const entry=E("div","ts-f3-legislation-event");
     entry.append(E("span","ts-f3-legislation-node"),tsText("h3","ts-f3-date",t));
     timeline.append(entry);lastDate=entry;continue;
   }
   if(n==="Description"&&lastDate){lastDate.append(tsF2Para(t));continue;}
 }
 main.append(wrap);
}
const tsScienceBackground="Encarnacion Alzona (first female historian and woman to earn PhD), Natividad Almeda-López (first female lawyer), Mercedes Raffiñan Villarosa (first woman licensed architect), Emerita Quito (pioneer Filipina philosopher)";
function renderSecondNineteen(main,item){
 const wrap=E("div","ts-f3-science-sports");
 wrap.append(tsF3Section("SCIENCE"));
 const science=E("div","ts-f3-people-grid");
 const entries=[
  ["second-19-encarnacion-alzona.png",2,3,4],
  ["second-19-maria-orosa.png",6,7,8],
  ["second-19-honoria-sison.png",10,11,12]
 ];
 entries.forEach(([file,nm,dt,cr],i)=>{
  const name=tsRow(item,nm),date=tsRow(item,dt),credit=tsRow(item,cr);
  const card=E("article","ts-f3-person");
  card.append(tsF3CardImage(file,name),tsF3Title(name),tsF2Para(date,"ts-f3-date"),tsF2Para(credit,"ts-source-note"));
  if(i<2){
   const button=E("button","ts-f3-readmore","Read more →");button.type="button";
   const read=()=>tsF3OpenBiography(name,date,file,ts19Biography[i],"",true);
    button.addEventListener("click",read);
    card.append(button);tsF3ClickableCard(card,read);
  }
  science.append(card);
 });
 wrap.append(science,tsF3Section("SPORTS"));
 const sport=E("div","ts-f3-people-grid ts-f3-sports-grid");
 const sports=[
  ["second-19-hidilyn.png",14,15,16],
  ["second-19-lydia-de-vega.png",17,18,19]
 ];
 sports.forEach(([file,nm,caption,credit],i)=>{
  const name=tsRow(item,nm),card=E("article","ts-f3-person");
  if(i===0)card.classList.add("ts-f3-hidilyn-card");
  card.append(tsF3CardImage(file,name),tsF3Title(name),tsF2Para(tsRow(item,caption)),tsF2Para(tsRow(item,credit),"ts-source-note"));
  // Keep all original sports-summary wording, displayed BELOW Hidilyn's picture.
  if(i===0)card.append(tsF2Para(tsRow(item,20),"ts-f3-hidilyn-summary"));
  sport.append(card);
 });
 wrap.append(sport);main.append(wrap);
}
function renderSecondTwenty(main,item){
 const wrap=E("div","ts-f3-arts");
 wrap.append(tsF3Section(tsRow(item,1)));
 const first=E("section","ts-f3-art-diptych");
 const biography=E("div","ts-f3-art-intro");
 biography.append(tsF3Title(tsRow(item,2)),tsF2Para(tsRow(item,3),"ts-f3-date"),tsF2Para(tsRow(item,4)));
 const portrait=tsF3CardImage("second-20-leona-florentino.png",tsRow(item,2));
 portrait.append(tsF2Para(tsRow(item,5),"ts-source-note"));
 first.append(biography,portrait);wrap.append(first,tsF2Para(tsRow(item,6)));
 const poems=E("div","ts-f3-arts-poems");
 [[7,8,9],[10,11],[12,13,14]].forEach(indexes=>{
  const card=E("section","ts-f3-arts-poem");
  card.append(tsF3Title(tsRow(item,indexes[0])));
  indexes.slice(1).forEach(i=>card.append(tsF2Para(tsRow(item,i))));
  poems.append(card);
 });
 wrap.append(poems,tsF3Section(tsRow(item,15)));
 const tattoo=E("section","ts-f3-arts-feature");
 const tattooText=E("div","ts-f3-arts-feature-text");
 // Custom layout: photo on the left; title, captions and explanations on the right.
 tattooText.append(tsF3Title(tsRow(item,16)),tsF3Line(),tsF2Para(tsRow(item,17)),tsF2Para(tsRow(item,18)),tsF2Para(tsRow(item,20)),tsF2Para(tsRow(item,21)));
 const tattooPhoto=tsF3CardImage("second-20-tattooed-woman.png",tsRow(item,16));
 tattooPhoto.append(tsF2Para(tsRow(item,19),"ts-source-note"));
 tattoo.append(tattooPhoto,tattooText);wrap.append(tattoo,tsF3Section(tsRow(item,22)));
 const visual=E("section","ts-f3-arts-feature");
 const visualText=E("div","ts-f3-arts-feature-text");
 visualText.append(tsF3Line(),tsF2Para(tsRow(item,26)));
 const visualPhoto=tsF3CardImage("second-20-pelagia-mendoza.png",tsRow(item,23));
 visualPhoto.append(tsF3Title(tsRow(item,23)),tsF2Para(tsRow(item,24)),tsF2Para(tsRow(item,25),"ts-source-note"));
 visual.append(visualPhoto,visualText);wrap.append(visual);main.append(wrap);
}


function renderSecondTwentyOne(main,item){
 const article=E("div","ts-f3-music");
 const profiles=E("div","ts-f3-music-profiles");
 [[1,2,3],[4,null,5],[6,null,7]].forEach(([title,dates,body])=>{
  const section=E("section","ts-f3-music-person");
  section.append(tsF3Line(),tsF3Title(tsRow(item,title)));
  if(dates!==null)section.append(tsF2Para(tsRow(item,dates),"ts-f3-date"));
  section.append(tsF2Para(tsRow(item,body)));profiles.append(section);
 });
 article.append(profiles);
 article.append(tsF2Element("aside","ts-f3-music-notable",tsF2Para(tsRow(item,8))));
 const musical=E("div","ts-f3-music-spreads");
 [[9,10,null],[11,12,null],[13,14,15],[16,17,18]].forEach(([title,body,credit])=>{
  const sec=E("section","ts-f3-music-spread");
  sec.append(tsF3Line(),tsF3Title(tsRow(item,title)),tsF2Para(tsRow(item,body)));
  if(credit!==null)sec.append(tsF2Para(tsRow(item,credit),"ts-source-note"));
  musical.append(sec);
 });
 article.append(musical,tsF2Element("aside","ts-f3-music-notable",tsF2Para(tsRow(item,19))));
 main.append(article);
}
function renderSecondTwentyTwo(main,item){
 const article=E("div","ts-f3-media");
 article.append(tsF2Para(tsRow(item,1)));
 const grid=E("div","ts-f3-media-gallery");
 [
  {name:tsRow(item,2),description:tsRow(item,3),credit:tsRow(item,4),file:"second-22-maria-ressa.png",bio:ts22Biography[0]},
  {name:tsRow(item,6),description:"",credit:tsRow(item,7),file:"second-22-women-writers.png",bio:ts22Biography[1]}
 ].forEach((entry,i)=>{
  const card=E("article","ts-f3-media-card");
  card.append(tsF3CardImage(entry.file,entry.name),tsF3Title(entry.name));
  if(entry.description)card.append(tsF2Para(entry.description));
  if(entry.credit)card.append(tsF2Para(entry.credit,"ts-source-note"));
  const button=E("button","ts-f3-readmore","Read more →");button.type="button";
  const read=()=>tsF3OpenBiography(entry.name,"",entry.file,entry.bio,"",true);
  button.addEventListener("click",read);
  card.append(button);tsF3ClickableCard(card,read);grid.append(card);
 });
 // In Figma, the pioneers' two paragraphs occupy the third gallery column.
 const pioneers=E("aside","ts-f3-media-pioneers");
 pioneers.append(tsF2Para(tsRow(item,9)),tsF2Para(tsRow(item,10)));
 grid.append(pioneers);article.append(grid);
 const groupHeaders=new Set(["GOVERNMENT (EXECUTIVE)","GOVERNMENT (LEGISLATIVE)","GOVERNMENT (JUDICIAL)","MILITARY","BUSINESS","HEALTH","EDUCATION","LAW","SCIENCE","ARTS","SPORTS"]);
 const all=item.details||[];
 const lead=all.findIndex(x=>x.text==="Filipino Firsts");
 const directory=E("div","ts-f3-firsts");
 directory.append(tsText("h2","ts-f3-firsts-main-title","Filipino Firsts"));
 directory.append(tsF2Para("A Salute to One Hundred Women Pioneers 1898-1998","ts-f3-firsts-subtitle"));
 let sec=null,cards=null;
 for(let i=Math.max(lead+1,0);i<all.length;i++){
  const row=all[i],name=(row.name||"").trim(),txt=(row.text||"").trim();
  if(!txt||txt.startsWith("← Back")||txt==="Next exhibit →")break;
  if(groupHeaders.has(txt)){
   sec=E("section","ts-f3-firsts-group");sec.append(tsF3Section(txt));
   cards=E("div","ts-f3-firsts-grid");sec.append(cards);directory.append(sec);continue;
  }
  if(!cards||name==="First"||txt==="A Salute to One Hundred Women Pioneers 1898-1998"||txt==="Filipino Firsts")continue;
  const next=all[i+1];
  if(next&&next.name==="First"){
   const tile=E("div","ts-f3-firsts-entry");
   tile.append(tsText("h3","ts-f3-firsts-name",txt),tsF2Para(next.text));
   cards.append(tile);i++;
  }
 }
 
 // Four additional Figma categories and the final Sports entry were missing
 // from the existing data export. Restore their exact text from CONTENT.
 const additionalFirsts=[{"category":"SPORTS","entries":[["Carmen Wilson-Ylanan","First Filipino Woman Basketball Coach"]]},{"category":"JOURNALISM","entries":[["Betty Go-Belmonte","First Filipino Woman Newspaper Publisher of a National Daily"],["Letty Jimenez-Magsanoc","First Filipino Woman Editor of a National Daily"],["Severina Luna-Orosa","First Filipino Woman Newspaper Columnist"]]},{"category":"PROFESSIONS","entries":[["Aurora Amada Carandang-Gloria","First Filipino Woman Commercial Pilot"],["Belen Enrile Gutierrez","First Filipino Woman Certified Public Accountant"],["Joseta Jara-Martinez","First Filipino Woman Social Worker"],["Engracia Cruz Reyes","First Filipino Woman Restaurateur"],["Carolina Flores Trinidad","First Filipino Woman Major Radio Personality"],["Esperanza Araullo Zamora","First Filipino Woman Hotelier"]]},{"category":"INTERNATIONAL RECOGNITION","entries":[["Juanita Dy Amatong","First Filipino Woman Executive Director of the World Bank"],["Josefina Phodaca Ambrosio","First Filipino Woman President of the Federacion Internacional de Abogadas"],["Helen Benitez","First Filipino Woman Chairperson of the United Nations Commission on the Status of Women"],["Corazon Alma de Leon","First Filipino Woman Member of the International Civil Service Commission of the United Nations"],["Narcisa de Leon Escaler","First Filipino Woman Permanent Representative to the United Nations"],["Jovita Fuentes","First Filipino Woman Opera Singer to Gain International Renown"],["Cecile Licad","First Filipino Woman Pianist to Win an International Music Award"],["Perla Santos Ocampo","First Filipino Woman President of the International Pediatrics Association"],["Purificación Valera Quisumbing","First Filipino Woman Chair of the United Nations Commission on Human Rights"],["Leticia Ramos-Shahani","First Filipino Woman Career Assistant Secretary of the United Nations"],["Lea Salonga","First Filipino Woman to Win the Sir Lawrence Olivier Award and the Tony Award for Best Actress"]]},{"category":"CIVIC ORGANIZATIONS","entries":[["Loreto Paras-Sulit","First Woman Secretary General of the Philippine National Red Cross"]]}];
 additionalFirsts.forEach(({category,entries})=>{
  let holder=null;
  if(category==="SPORTS"){
   const tail=directory.lastElementChild;
   if(tail&&tail.querySelector(".ts-f3-section-heading h2")?.textContent==="SPORTS")holder=tail.querySelector(".ts-f3-firsts-grid");
  }
  if(!holder){
   const section=E("section","ts-f3-firsts-group");
   section.append(tsF3Section(category));
   holder=E("div","ts-f3-firsts-grid");
   section.append(holder);directory.append(section);
  }
  entries.forEach(([name,first])=>{
   const entry=E("div","ts-f3-firsts-entry");
   entry.append(tsText("h3","ts-f3-firsts-name",name),tsF2Para(first));
   holder.append(entry);
  });
 });
 
 article.append(directory);main.append(article);
}
function renderSecondTwentyThree(main,item){
 const article=E("div","ts-f3-babaylan-me");
 const hero=E("section","ts-f3-babaylan-feature");
 const image=E("div","ts-f3-babaylan-visual");image.append(tsImage("second-23-babaylan-feature.png",tsRow(item,2)));
 const intro=E("div","ts-f3-babaylan-feature-copy");
 intro.append(tsF3Line(),tsF3Title(tsRow(item,2)),tsF2Para(tsRow(item,3),"ts-source-note"));
 hero.append(intro,image);article.append(hero);
 const quote=E("section","ts-f3-babaylan-quote");
 const verses=E("div","ts-f3-babaylan-verse");
 for(let i=4;i<=6;i++)verses.append(tsF2Para(tsRow(item,i)));
 const signer=E("div","ts-f3-babaylan-signature");
 signer.append(tsF2Para(tsRow(item,7)));
 quote.append(verses,signer);article.append(quote);main.append(article);
}
function renderSecondTwentyFour(main,item){
 const panel=E("section","ts-f3-syabit");
 const copy=E("div","ts-f3-syabit-copy");
 copy.append(tsF3Title(tsRow(item,1)),tsF3Line());
 for(let i=2;i<=4;i++)copy.append(tsF2Para(tsRow(item,i)));
 const art=E("div","ts-f3-syabit-art");
 art.append(tsImage("second-24-pis-syabit-textile.png","Pis Syabit woven Tausug textile"));
 panel.append(copy,art);main.append(panel);
}

function renderContent(item){
 const body=$("#ts-detail-content");chapterArrowStep=null;body.replaceChildren();
 const grid=E("div","ts-editorial-grid"),main=E("div","ts-editorial-main");
 grid.append(main);body.append(grid);
 const rows=contentLines(item);
 if(item.floor==="second"&&item.num===1){grid.classList.add("ts-editorial-solo");timeline(main);return;}
 if(item.floor==="ground"){
  const chips=E("div","ts-detail-pills");
  rows.filter(x=>x.name==="Pill Label"&&!/GROUND FLOOR|EXHIBIT/i.test(x.t)).forEach(x=>chips.append(E("span","",x.t)));
  if(chips.children.length)main.append(chips);
  const heading=rows.find(x=>x.name==="Sub-heading");
  main.append(E("h2","ts-article-heading",heading?.t||String(item.num).padStart(2,"0")+" — Exhibit Overview"));
  rows.filter(x=>/^Paragraph \d+$/.test(x.name)).forEach(x=>main.append(E("p","ts-article-paragraph",x.t)));
  const values=rows.filter(x=>x.name==="Value");
  if(values.length){
   const aside=E("aside","ts-editorial-facts");aside.setAttribute("aria-label","Exhibit facts");
   values.forEach((x,i)=>{const part=E("div","ts-fact-row");part.append(E("h4","",groundLabels[item.num-1]?.[i]||""),E("p","",x.t));aside.append(part);});
   grid.append(aside);
  }else grid.classList.add("ts-editorial-solo");
  if(item.num===4)renderChapterShowcase(body,rows);
  return;
 }
 grid.classList.add("ts-editorial-solo","ts-second-editorial");
 if(item.num===2)melchora(main,rows,item);else if(item.num===3)renderSecondThree(main,item);else if(item.num===4)renderSecondFour(main,item);else if(item.num===5)renderSecondFive(main,item);else if(item.num===6||item.num===7)secondPortraitCards(main,item);else if(item.num===8)renderSecondEight(main,item);else if(item.num===9)renderSecondNine(main,item);else if(item.num===10)renderSecondTen(main,item);else if(item.num===11)renderSecondEleven(main,item);else if(item.num===12)renderSecondTwelve(main,item);else if(item.num===13)renderSecondThirteen(main,item);else if(item.num===14)renderSecondFourteen(main,item);else if(item.num===15)renderSecondFifteen(main,item);else if(item.num===16)renderSecondSixteen(main,item);else if(item.num===17)renderSecondSeventeen(main,item);else if(item.num===18)renderSecondEighteen(main,item);else if(item.num===19)renderSecondNineteen(main,item);else if(item.num===20)renderSecondTwenty(main,item);else if(item.num===21)renderSecondTwentyOne(main,item);else if(item.num===22)renderSecondTwentyTwo(main,item);else if(item.num===23)renderSecondTwentyThree(main,item);else if(item.num===24)renderSecondTwentyFour(main,item);else narrative(main,rows,item);
}
const tsHero3x=(item)=>{const m={ground:{2:"hero-ground-02-3x.png",3:"hero-ground-03-3x.png"},second:{14:"hero-second-14-3x.png",15:"hero-second-15-3x.png",23:"hero-second-23-3x.png",24:"hero-second-24-3x.png"}};const f=(m[item.floor]||{})[item.num];return f?images+f:img(item);};
function render(item){
 active=item;
 $("#ts-detail-heading").textContent=item.title;
 $("#ts-detail-floor").textContent=(item.floor==="ground"?"GROUND FLOOR":"SECOND FLOOR")+" \u00b7 "+String(item.num).padStart(2,"0")+" / "+String(floors[item.floor].length).padStart(2,"0");
 const photo=$("#ts-detail-photo"),art=$("#ts-detail-art");
 art.replaceChildren(exhibitArt(item));
 if(item.floor==="second"&&item.num===1){photo.hidden=true;art.hidden=true;photo.removeAttribute("src");photo.alt="";}
 else if(hasPhoto(item)){
  photo.hidden=false;art.hidden=true;photo.style.objectPosition=item.num===15?"center top":"";photo.style.objectPosition=(item.floor==="second"&&item.num===15)?"center top":"center 40%";photo.src=tsHero3x(item);photo.alt=item.title;
  photo.onerror=()=>{photo.hidden=true;art.hidden=false;};
 }else{
  photo.hidden=true;art.hidden=false;photo.removeAttribute("src");photo.alt="";
 }
 const tabs=$("#ts-detail-index");tabs.replaceChildren();
 floors[item.floor].forEach(x=>{
  const b=E("button",x===item?"is-active":"",currentFloor==="second"?String(x.num).padStart(2,"0"):String(x.num).padStart(2,"0")+" \u00b7 "+x.title);b.setAttribute("aria-label",x.title);
  b.type="button";b.setAttribute("aria-current",String(x===item));
  b.addEventListener("click",()=>open(x,true));tabs.append(b);
 });
 requestAnimationFrame(()=>{
  const b=tabs.querySelector(".is-active");
  if(b)tabs.scrollTo({
   left:Math.max(0,b.offsetLeft-tabs.offsetLeft),
   behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"
  });
 });
 renderContent(item);
 $("#ts-detail-back").textContent="\u2190 Back to "+(item.floor==="ground"?"Ground Floor":"Second Floor");
 $("#ts-detail-next").textContent=item.floor==="second"&&item.num===24?"Back to Museum Overview →":item.num===floors[item.floor].length?(currentFloor==="ground"?"Go to Second Floor →":"Back to Second Floor →"):"Next exhibit →";
}

function open(item,push){
 // Do not jump back to the hero on every exhibit change.
 const sameFloor=!!active&&active.floor===item.floor;
 const previousY=window.scrollY;
 if(!active)previousHash=location.hash;
 render(item);main.hidden=true;detail.hidden=false;detail.style.minHeight="";
 // Update the shared floating menu after switching from the floor overview to this hero.
 requestAnimationFrame(()=>window.dispatchEvent(new Event("resize")));
 if(push)history.pushState({ts:true},"","#ts-"+item.floor+"-"+String(item.num).padStart(2,"0"));
 if(!sameFloor){window.scrollTo({top:0,behavior:"instant"});return;}
 requestAnimationFrame(()=>{
  const maxY=Math.max(0,document.documentElement.scrollHeight-window.innerHeight);
  window.scrollTo({top:Math.min(previousY,maxY),behavior:"instant"});
 });
}
// Exhibit details are reached from the continuous Women's Museum landing page.
// Both exit buttons return to a landing-page section, not a separate floor listing.
function openLandingFloor(floor){
 const landingLink=root.querySelector(".ts-floor-breadcrumb a");
 if(!landingLink)return;
 const landingUrl=new URL(landingLink.href,window.location.href);
 landingUrl.hash="ts-"+floor;
 window.location.assign(landingUrl.href);
}
function back(push){
 openLandingFloor(currentFloor);
}
function next(direction){
 if(!active)return;
 const list=floors[currentFloor];
 if(direction>0&&active.num===list.length){
  openLandingFloor("second");
  return;
 }
 if(direction<0&&active.num===1)return;
 open(list[active.num-1+direction],true);
}
// Keep the floating menu clear of the sticky exhibit numbers, including
// at browser zoom levels where the index grows taller.
function positionExhibitFloatingMenu(){
 const toggle=document.getElementById("floatingNavToggle");
 const index=$("#ts-detail-index");
 if(!toggle||detail.hidden||!index)return;
 const box=index.getBoundingClientRect();
 // When the index sticks to the viewport, position the button below it.
 if(box.top<=2&&box.bottom>0){
  toggle.style.top=Math.ceil(box.bottom+12)+"px";
 }else{
  toggle.style.removeProperty("top");
 }
}
window.addEventListener("scroll",()=>requestAnimationFrame(positionExhibitFloatingMenu),{passive:true});
window.addEventListener("resize",()=>requestAnimationFrame(positionExhibitFloatingMenu),{passive:true});
requestAnimationFrame(positionExhibitFloatingMenu);
$("#ts-detail-back").addEventListener("click",()=>back(true));
$("#ts-detail-next").addEventListener("click",()=>next(1));
function syncHash(){
 const found=location.hash.match(/^#ts-(ground|second)-([0-9]{2})$/);
 if(found&&found[1]!==currentFloor){location.replace(root.dataset.otherFloorUrl+location.hash);return;}
 if(found){const item=floors[currentFloor][Number(found[2])-1];if(item)open(item,false);}
 else if(active)back(false);
}
addEventListener("popstate",syncHash);syncHash();
document.addEventListener("keydown",e=>{
 if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||root.querySelector("dialog[open]")||
    e.target.closest("input,textarea,select,[contenteditable='true']"))return;
 const direction=(e.key==="ArrowLeft"||e.key==="<")?-1:(e.key==="ArrowRight"||e.key===">")?1:0;
 if(!active){
  if(direction&&(!e.target.closest("a,button")||e.target.closest("[data-floor-nav]"))){
   e.preventDefault();moveFloor(currentFloor,direction);
  }else if(e.key==="Enter"&&(!e.target.closest("a,button,summary")||e.target.closest("[data-floor-nav]"))){
   e.preventDefault();open(floors[currentFloor][floorIndex[currentFloor]],true);
  }
  return;
 }
 if(direction){
  e.preventDefault();
  const chapter=$("#ts-chapter-showcase");
  if(currentFloor==="ground"&&active.num===4&&chapter&&chapterArrowStep){
   const bounds=chapter.getBoundingClientRect();
   const visible=Math.min(bounds.bottom,window.innerHeight)-Math.max(bounds.top,0);
   if(visible>Math.min(window.innerHeight*.22,160)){chapterArrowStep(direction);return;}
  }
  next(direction);
 }else if(e.key==="Escape"){e.preventDefault();back(true);}
});
})();