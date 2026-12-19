"use strict";
if(typeof Element!=="undefined"&&!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);for(const n of arguments)this.append(n)};
const $=id=>document.getElementById(id), levels=AQUA_LEVELS, STORE="aquarius-v1";
const SECTORS=["Пробуждение","Волны света","Бездна","Новая вселенная"];
const DIFFS=AQUA_DIFFICULTIES, DIFF_ORDER=["easy","normal","hard"];
const motion=window.matchMedia?window.matchMedia("(prefers-reduced-motion: reduce)"):{matches:false};
let progress={completed:{},last:0,sound:false,difficulty:"normal"},index=0,state,selected=null,audio;
let reduceMotion=motion.matches,clock=0,raf=0,winTimer=0,celebrateStart=0;
let wasComplete=[],seenEdges=new Set(),bornEdges=new Map();
function sectorOf(i){return i<0?-1:i<4?0:i<7?1:i<10?2:3}
function needsMotion(){return !reduceMotion&&!!state&&(state.edges.size>0||AQUA.won(state)||$("board").classList.contains("celebrate"))}
function ensureLoop(){
 if(raf||!needsMotion())return;
 let prev=0;
 const tick=now=>{
  raf=requestAnimationFrame(tick);
  if(!document.hidden){const dt=prev?Math.min(.05,(now-prev)/1000):0;prev=now;clock+=dt;draw()}
  if(!needsMotion()){cancelAnimationFrame(raf);raf=0}
 };
 raf=requestAnimationFrame(tick);
}
try{const p=JSON.parse(localStorage.getItem(STORE));if(p&&p.completed&&typeof p.completed==="object"){for(let i=0;i<levels.length;i++){if(Number.isInteger(p.completed[i])&&p.completed[i]>=1&&p.completed[i]<=3)progress.completed[i]=p.completed[i]}progress.last=Number.isInteger(p.last)?p.last:0;progress.sound=p.sound===true;if(DIFF_ORDER.includes(p.difficulty))progress.difficulty=p.difficulty}}catch{}
function save(){try{localStorage.setItem(STORE,JSON.stringify(progress))}catch{}}
function unlocked(i){return !!levels[i]}
function diff(){return DIFFS[progress.difficulty]||DIFFS.normal}
function hintsAllowed(){return progress.difficulty!=="hard"}
function assistOn(){return progress.difficulty==="easy"}
function node(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e}
function tone(freq=400){if(!progress.sound)return;try{audio??=new(window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();o.type="sine";o.frequency.setValueAtTime(freq,t);g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.connect(g);g.connect(audio.destination);o.start();o.stop(t+.26)}catch{}}
function message(text,error=false){$("message").textContent=text;$("message").classList.toggle("error",error)}
function openDialog(d){try{if(typeof d.showModal==="function"){if(!d.open)d.showModal();return}}catch{}d.setAttribute("open","")}
function closeDialog(d){try{if(typeof d.close==="function"){d.close();return}}catch{}d.removeAttribute("open")}
function fitBoard(){
 const board=$("board"),w=board.clientWidth;
 if(w)board.style.height=Math.round(w*500/800)+"px";
}
function openSector(i){
 if(reduceMotion)return;
 const el=$("sector-banner"),n=sectorOf(i);
 $("sector-kicker").textContent="СЕКТОР 0"+(n+1);
 $("sector-title").textContent=SECTORS[n];
 el.classList.remove("is-on");void el.offsetWidth;el.classList.add("is-on");
 clearTimeout(openSector.timer);openSector.timer=setTimeout(()=>el.classList.remove("is-on"),2000);
}
function load(i){
 if(!levels[i]||!unlocked(i))return;
 const prev=state?index:-1;
 clearTimeout(winTimer);winTimer=0;
 index=i;state=AQUA.create(AQUA_PREPARE(levels[i],progress.difficulty));selected=null;wasComplete=[];seenEdges=new Set();bornEdges=new Map();celebrateStart=0;
 fitBoard();
 $("board").classList.remove("celebrate");
 progress.last=i;save();if($("win").open)closeDialog($("win"));
 $("nodes").replaceChildren();
 state.level.stars.forEach((p,n)=>{const b=node("button","star");b.type="button";b.style.left=p.x/8+"%";b.style.top=p.y/5+"%";b.onclick=()=>choose(n);b.addEventListener("animationend",()=>b.classList.remove("awaken"));$("nodes").append(b)});
 message("Выбери любую звезду, затем вторую.");
 if(sectorOf(prev)!==sectorOf(i))openSector(i);
 render();
}
function rating(){const extra=Math.max(0,state.moves-state.level.solution.length);if(progress.difficulty==="easy")return state.hints<=1&&extra<=2?3:state.hints<=3&&extra<=6?2:1;if(progress.difficulty==="hard")return state.hints===0&&extra===0?3:state.hints===0&&extra<=2?2:1;return state.hints===0&&extra===0?3:state.hints<=1&&extra<=4?2:1}
function setDifficulty(id){if(!DIFFS[id]||id===progress.difficulty)return;progress.difficulty=id;save();load(index);message("Сложность: "+diff().name+". Уровень начат заново.")}
function fillPickers(){
 const sel=$("level-select");if(sel&&!sel.options.length)levels.forEach((l,i)=>{const o=document.createElement("option");o.value=String(i);o.textContent=String(i+1).padStart(2,"0")+" · "+l.name;sel.append(o)});
}
function choose(i){if(AQUA.won(state))return;if(selected===i){selected=null;message("Выбор отменён.");render();return}if(selected===null){selected=i;message("Выбрана звезда "+(i+1)+". Нажми на другую.");tone(390);render();return}const a=selected,r=AQUA.toggle(state,a,i);if(r.ok){selected=null;tone(r.removed?260:480);message(r.removed?"Нить удалена.":"Нить создана. Соединяй дальше.");render();checkWin()}else{message(r.error+" Выбери другую звезду.",true);render()}}
function checkWin(){
 if(!AQUA.won(state))return;
 const stars=rating();progress.completed[index]=Math.max(progress.completed[index]||0,stars);save();selected=null;render();tone(790);
 $("win-title").textContent=index===levels.length-1?"Вселенная снова сияет!":"Ты вернул свет!";
 $("win-stars").textContent="★".repeat(stars)+"☆".repeat(3-stars);
 $("win-stats").textContent=state.moves+" ходов · "+state.hints+" подсказок";
 $("next").textContent=index===levels.length-1?"К карте вселенной":"Следующий уровень →";
 $("board").classList.add("celebrate");celebrateStart=performance.now();ensureLoop();
 clearTimeout(winTimer);
 winTimer=setTimeout(()=>{if(state&&AQUA.won(state)&&!$("win").open)openDialog($("win"))},reduceMotion?0:880);
}
function noteEdges(){
 for(const k of state.edges.keys())if(!seenEdges.has(k))bornEdges.set(k,clock);
 for(const k of bornEdges.keys())if(!state.edges.has(k))bornEdges.delete(k);
 seenEdges=new Set(state.edges.keys());
}
function strokeEdge(c,p,q,grow,phase){
 const x=p.x+(q.x-p.x)*grow,y=p.y+(q.y-p.y)*grow,done=AQUA.won(state);
 const pulse=done&&!reduceMotion?1+Math.sin(clock*2.2)*.28:1;
 const g=c.createLinearGradient(p.x,p.y,q.x,q.y);g.addColorStop(0,"#c6b0ff");g.addColorStop(1,"#81f7e3");
 c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x,y);
 c.strokeStyle="#8f9cfe33";c.lineWidth=12;c.stroke();
 c.strokeStyle=g;c.lineWidth=4*pulse;c.shadowColor=done?"#e7fff8":"#8be8f0";c.shadowBlur=done&&!reduceMotion?14+Math.sin(clock*2)*5:11;c.stroke();c.shadowBlur=0;
 if(reduceMotion||grow<.05)return;
 const len=Math.hypot(q.x-p.x,q.y-p.y)||1;
 c.save();c.shadowColor="#f4fffd";c.shadowBlur=12;c.lineCap="round";c.strokeStyle="rgba(255,255,255,.92)";c.lineWidth=2.3;
 c.setLineDash([Math.max(12,len*.11),Math.max(24,len*.26)]);c.lineDashOffset=-((clock+phase)* (done?86:58));
 c.beginPath();c.moveTo(p.x,p.y);c.lineTo(x,y);c.stroke();
 if(done){c.strokeStyle="rgba(214,196,255,.72)";c.lineWidth=1.5;c.lineDashOffset=(clock+phase)*40;c.stroke()}
 c.restore();
 const along=((clock*(done?0.46:0.34)+phase)%1)*grow,ox=p.x+(q.x-p.x)*along,oy=p.y+(q.y-p.y)*along;
 const orb=c.createRadialGradient(ox,oy,0,ox,oy,12);orb.addColorStop(0,"#ffffff");orb.addColorStop(.38,"#e4fffad4");orb.addColorStop(1,"#7ceee700");
 c.fillStyle=orb;c.beginPath();c.arc(ox,oy,12,0,Math.PI*2);c.fill();
}
function drawBurst(c){
 if(reduceMotion||!celebrateStart||!AQUA.won(state))return;
 const age=(performance.now()-celebrateStart)/1000;if(age<0||age>2.3)return;
 const stars=state.level.stars;let cx=0,cy=0;for(const p of stars){cx+=p.x;cy+=p.y}cx/=stars.length;cy/=stars.length;
 const radius=28+age*175,alpha=Math.max(0,.55-age*.24);
 c.save();c.strokeStyle=`rgba(198,255,246,${alpha})`;c.lineWidth=2;
 for(let i=0;i<14;i++){const ang=age*1.15+i/14*Math.PI*2;c.beginPath();c.moveTo(cx+Math.cos(ang)*14,cy+Math.sin(ang)*14);c.lineTo(cx+Math.cos(ang)*radius,cy+Math.sin(ang)*radius);c.stroke()}
 const glow=c.createRadialGradient(cx,cy,0,cx,cy,radius);glow.addColorStop(0,`rgba(236,255,252,${alpha*.85})`);glow.addColorStop(1,"rgba(236,255,252,0)");
 c.fillStyle=glow;c.beginPath();c.arc(cx,cy,radius,0,Math.PI*2);c.fill();c.restore();
}
let drawTries=0;
function draw(){
 if(!state)return;fitBoard();
 const canvas=$("space"),board=$("board"),rect=board.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 if(!rect.width||!rect.height){if(drawTries<40){drawTries++;requestAnimationFrame(draw)}return}
 drawTries=0;
 const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}const c=canvas.getContext("2d");if(!c)return;c.setTransform(canvas.width/800,0,0,canvas.height/500,0,0);
 c.fillStyle="#080b20";c.fillRect(0,0,800,500);
 const nebula=(x,y,r,a,b)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(.45,b);g.addColorStop(1,"rgba(8,11,32,0)");c.fillStyle=g;c.fillRect(0,0,800,500)};
 nebula(140,90,410,"#51417f9c","#302a5a65");nebula(660,420,450,"#285d7399","#1a3b5c65");nebula(600,70,260,"#482b6b85","#2e254c45");
 let seed=911+index*31;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<235;i++){const x=rand()*800,y=rand()*500,r=.35+rand()*1.6;c.fillStyle=i%5===0?"#b1d4ff":"#e2dfff";c.globalAlpha=.12+rand()*.68;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}c.globalAlpha=1;
 c.strokeStyle="#929ad61b";c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.ellipse(400,250,160+i*65,72+i*42,-.3,0,Math.PI*2);c.stroke()}
 for(const h of state.level.holes){const g=c.createRadialGradient(h.x,h.y,h.r*.28,h.x,h.y,h.r+16);g.addColorStop(0,"#03040c");g.addColorStop(.58,"#040612");g.addColorStop(.79,"#633c91");g.addColorStop(.87,"#b299ef");g.addColorStop(1,"#58378500");c.fillStyle=g;c.beginPath();c.arc(h.x,h.y,h.r+16,0,Math.PI*2);c.fill();c.strokeStyle="#d4c5ff44";c.setLineDash([6,6]);c.beginPath();c.arc(h.x,h.y,h.r+5,0,Math.PI*2);c.stroke();c.setLineDash([])}
 noteEdges();c.lineCap="round";
 for(const [a,b] of state.edges.values()){const p=state.level.stars[a],q=state.level.stars[b],k=AQUA.key(a,b);const grow=reduceMotion?1:Math.max(0,Math.min(1,(clock-(bornEdges.get(k)??clock))/.42));strokeEdge(c,p,q,grow,(a*17+b*13)%100/100)}
 drawBurst(c);
 if(selected!==null&&state.level.range){const p=state.level.stars[selected];c.strokeStyle="#a9f4fa70";c.setLineDash([8,7]);c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,state.level.range,0,Math.PI*2);c.stroke();c.setLineDash([])}
 ensureLoop();
}
function render(){
 const l=state.level,done=AQUA.won(state),need=l.solution.length;
 $("chapter").textContent=(index<4?"СЕКТОР 01 · ПРОБУЖДЕНИЕ":index<7?"СЕКТОР 02 · ВОЛНЫ СВЕТА":index<10?"СЕКТОР 03 · БЕЗДНА":"СЕКТОР 04 · НОВАЯ ВСЕЛЕННАЯ")+" · "+diff().name.toUpperCase();
 $("title").textContent=l.name;$("number").textContent=String(index+1).padStart(2,"0");$("total").textContent="/ "+levels.length;
 $("task").textContent=(l.range?"Сигнал ограничен: при выборе звезды круг показывает дальность. Соедини все звёзды в одну сеть."+ (l.holes.length?" Обходи чёрные дыры.":""):l.holes.length?"Обходи чёрные дыры. Нити не пересекаются. Восстанови все звёзды и свяжи их в одну сеть.":"Число на звезде показывает, сколько нитей ей ещё нужно. Все звёзды должны стать частью одной сети.")+(assistOn()?" На лёгкой сложности подсвечиваются подходящие звёзды.":hintsAllowed()?"":" На сложной сложности подсказки выключены.");
 $("status").textContent=done?"Созвездие восстановлено":state.edges.size?"Передача энергии":"Ожидается первая нить";$("count").textContent=state.edges.size+" / "+need+" нитей";$("board").classList.toggle("finished",done);
 [...$("nodes").children].forEach((b,i)=>{const n=l.stars[i].need-AQUA.degree(state,i),complete=n===0;b.classList.toggle("complete",complete);b.classList.toggle("selected",selected===i);const can=assistOn()&&selected!==null&&i!==selected&&(state.edges.has(AQUA.key(selected,i))||!AQUA.validate(state,selected,i));b.classList.toggle("can-link",can);if(complete&&!wasComplete[i]&&!reduceMotion){b.classList.remove("awaken");void b.offsetWidth;b.classList.add("awaken")}if(!complete)b.classList.remove("awaken");wasComplete[i]=complete;b.textContent=n===0?"✓":n;b.setAttribute("aria-label","Звезда "+(i+1)+", осталось нитей: "+n+(can?", можно соединить":""));b.setAttribute("aria-pressed",selected===i);b.disabled=done});
 const pct=Math.round(state.edges.size/need*100);$("percent").textContent=pct+"%";$("fill").style.width=pct+"%";document.querySelector(".progress-track").setAttribute("aria-valuenow",pct);
 $("cancel").disabled=selected===null;$("undo").disabled=!state.history.length||done;$("hint").disabled=done||!hintsAllowed();$("hint").title=hintsAllowed()?"":"На сложной сложности подсказки выключены";$("moves").textContent=state.moves;$("hints").textContent=state.hints;$("rating").textContent="★".repeat(rating())+"☆".repeat(3-rating());$("sound").setAttribute("aria-pressed",progress.sound);$("sound").setAttribute("aria-label",progress.sound?"Выключить звук":"Включить звук");$("sound").querySelector("span").textContent=progress.sound?"Вкл.":"Звук";
 if($("level-select"))$("level-select").value=String(index);
 if($("difficulty-note"))$("difficulty-note").textContent=progress.difficulty==="easy"?"Лёгкая: подсветка подходящих звёзд и чуть большая дальность сигнала.":progress.difficulty==="hard"?"Сложная: без подсказок, звёзды даются строже.":"Обычная: исходные правила созвездий.";
 DIFF_ORDER.forEach(id=>{const b=$("diff-"+id);if(b){b.setAttribute("aria-pressed",progress.difficulty===id);b.classList.toggle("current",progress.difficulty===id)}});
 const completed=levels.filter((_,i)=>progress.completed[i]).length,totalStars=Object.values(progress.completed).reduce((s,v)=>s+v,0);$("completed").textContent=completed+" / "+levels.length;$("galaxy-fill").style.width=completed/levels.length*100+"%";$("all-stars").textContent=totalStars+" / "+levels.length*3+" ★";
 const grid=$("levels");grid.replaceChildren();SECTORS.forEach((name,s)=>{const group=node("div","sector-group");group.append(node("p","sector-label","Сектор 0"+(s+1)+" · "+name));const row=node("div","level-grid");levels.forEach((lv,i)=>{if(sectorOf(i)!==s)return;const b=node("button",i===index?"current":"",String(i+1).padStart(2,"0"));b.setAttribute("aria-label","Уровень "+(i+1)+": "+lv.name);if(i===index)b.setAttribute("aria-current","step");b.append(node("small","",progress.completed[i]?"★".repeat(progress.completed[i]):"·"));b.onclick=()=>load(i);row.append(b)});group.append(row);grid.append(group)});
 draw();
 if(!done&&state.edges.size===need)message("Все нити использованы, но сеть разорвана. Удали лишнюю связь и соедини части.",true)
}
$("cancel").onclick=()=>{selected=null;message("Выбор отменён.");render()};
$("undo").onclick=()=>{if(AQUA.undo(state)){selected=null;message("Последний ход отменён.");render()}};
$("restart").onclick=()=>load(index);
$("hint").onclick=()=>{if(!hintsAllowed()){message("На сложной сложности подсказки выключены.",true);return}selected=null;const r=AQUA.hint(state);message(r.ok?(r.removed?"Подсказка: убрана лишняя нить.":"Подсказка: добавлена нужная нить."):r.error,!r.ok);render();checkWin()};
fillPickers();
if($("level-select"))$("level-select").onchange=()=>load(Number($("level-select").value));
DIFF_ORDER.forEach(id=>{if($("diff-"+id))$("diff-"+id).onclick=()=>setDifficulty(id)});
$("sound").onclick=()=>{progress.sound=!progress.sound;save();tone(480);render()};
$("help").onclick=()=>openDialog($("rules"));document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>closeDialog($("rules")));
$("again").onclick=()=>load(index);$("next").onclick=()=>{if(index<levels.length-1)load(index+1);else{closeDialog($("win"));$("levels").scrollIntoView({block:"nearest"})}};$("win").addEventListener("cancel",e=>e.preventDefault());
document.addEventListener("keydown",e=>{if($("rules").open||$("win").open)return;if(e.code==="Escape"&&selected!==null){selected=null;message("Выбор отменён.");render()}if((e.ctrlKey||e.metaKey)&&e.code==="KeyZ"&&!AQUA.won(state)){e.preventDefault();$("undo").click()}});
window.addEventListener("resize",()=>{fitBoard();draw()});window.addEventListener("orientationchange",()=>{fitBoard();draw()});if(typeof ResizeObserver!=="undefined")new ResizeObserver(()=>{fitBoard();draw()}).observe($("board"));
fitBoard();
const onMotion=()=>{reduceMotion=!!motion.matches;if(reduceMotion){if(raf)cancelAnimationFrame(raf);raf=0;$("sector-banner").classList.remove("is-on")}else ensureLoop();draw()};
if(motion.addEventListener)motion.addEventListener("change",onMotion);else if(motion.addListener)motion.addListener(onMotion);
document.addEventListener("visibilitychange",()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0}else ensureLoop()});
$("sector-banner").addEventListener("animationend",e=>{if(e.animationName==="sector-in")e.currentTarget.classList.remove("is-on")});
load(levels[progress.last]?progress.last:0);
