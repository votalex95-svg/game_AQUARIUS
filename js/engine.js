(function(root){
"use strict";
const key=(a,b)=>a<b?a+":"+b:b+":"+a, eps=1e-6;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function segmentDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy;const t=d?Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/d)):0;return Math.hypot(p.x-a.x-t*dx,p.y-a.y-t*dy)}
const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
function intersects(a,b,c,d){const s=cross(a,b,c),t=cross(a,b,d),u=cross(c,d,a),v=cross(c,d,b);if(s*t<0&&u*v<0)return true;return Math.abs(s)<eps&&segmentDistance(c,a,b)<eps||Math.abs(t)<eps&&segmentDistance(d,a,b)<eps||Math.abs(u)<eps&&segmentDistance(a,c,d)<eps||Math.abs(v)<eps&&segmentDistance(b,c,d)<eps}
function create(level){return {level,edges:new Map(),history:[],moves:0,hints:0}}
function degree(s,i){let n=0;for(const e of s.edges.values())if(e.includes(i))n++;return n}
function validate(s,a,b){
 const {stars,holes,range}=s.level;
 if(!Number.isInteger(a)||!Number.isInteger(b)||a===b||!stars[a]||!stars[b])return "Выбери две разные звезды.";
 if(degree(s,a)>=stars[a].need||degree(s,b)>=stars[b].need)return "У одной из звёзд уже достаточно нитей.";
 if(range&&dist(stars[a],stars[b])>range)return "Слишком далеко для этого сигнала.";
 if(holes.some(h=>segmentDistance(h,stars[a],stars[b])<=h.r+5))return "Нить не может пройти через чёрную дыру.";
 if(stars.some((p,i)=>i!==a&&i!==b&&segmentDistance(p,stars[a],stars[b])<12))return "Нить не может пройти через другую звезду.";
 for(const [c,d] of s.edges.values())if(![c,d].includes(a)&&![c,d].includes(b)&&intersects(stars[a],stars[b],stars[c],stars[d]))return "Нити не должны пересекаться.";
 return "";
}
function connected(s){const seen=new Set([0]);let changed=true;while(changed){changed=false;for(const [a,b] of s.edges.values())if(seen.has(a)!==seen.has(b)){seen.add(a);seen.add(b);changed=true}}return seen.size===s.level.stars.length}
function won(s){return s.level.stars.every((p,i)=>degree(s,i)===p.need)&&connected(s)}
function toggle(s,a,b){const k=key(a,b);if(s.edges.has(k)){const edge=s.edges.get(k);s.edges.delete(k);s.history.push({edge,added:false});s.moves++;return {ok:true,removed:true}}
 const error=validate(s,a,b);if(error)return {ok:false,error};
 s.edges.set(k,[a,b]);s.history.push({edge:[a,b],added:true});s.moves++;return {ok:true,removed:false}
}
function undo(s){const h=s.history.pop();if(!h)return false;const k=key(...h.edge);if(h.added)s.edges.delete(k);else s.edges.set(k,h.edge);s.moves++;return true}
function hint(s){
 const targets=new Set(s.level.solution.map(e=>key(...e)));
 for(const [k,e] of s.edges)if(!targets.has(k)){s.hints++;return {...toggle(s,...e),edge:e}}
 for(const e of s.level.solution)if(!s.edges.has(key(...e))){s.hints++;return {...toggle(s,...e),edge:e}}
 return {ok:false,error:"Все нити на месте."};
}
const api={key,create,degree,validate,toggle,undo,hint,won,connected,segmentDistance,intersects};
root.AQUA=api;if(typeof module!=="undefined")module.exports=api;
})(globalThis);
