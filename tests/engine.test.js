const {test}=require("node:test"),assert=require("node:assert/strict"),fs=require("fs"),path=require("path");
const E=require("../js/engine"),levels=require("../js/levels");
const {prepareLevel,DIFFICULTIES}=levels;
for(const [i,l] of levels.entries())test("Проходимость "+(i+1)+": "+l.name,()=>{
 const s=E.create(l);
 for(const [a,b] of l.solution){const r=E.toggle(s,a,b);assert.ok(r.ok,r.error)}
 assert.ok(E.won(s));assert.ok(E.connected(s));
 assert.ok(E.undo(s));assert.ok(!E.won(s));assert.ok(E.hint(s).ok);assert.ok(E.won(s));
});
for(const difficulty of Object.keys(DIFFICULTIES)){
 for(const [i,l] of levels.entries())test("Сложность "+difficulty+", уровень "+(i+1)+": "+l.name,()=>{
  const prepared=prepareLevel(l,difficulty);
  assert.equal(prepared.difficulty,difficulty);
  assert.equal(prepared.stars.length,l.stars.length);
  if(l.range)assert.equal(prepared.range,Math.round(l.range*DIFFICULTIES[difficulty].rangeMul));
  const s=E.create(prepared);
  for(const [a,b] of prepared.solution){const r=E.toggle(s,a,b);assert.ok(r.ok,r.error)}
  assert.ok(E.won(s));
 });
}
test("Пересечение запрещено",()=>{const l={stars:[{x:0,y:0,need:2},{x:100,y:100,need:2},{x:0,y:100,need:2},{x:100,y:0,need:2}],holes:[]};const s=E.create(l);assert.ok(E.toggle(s,0,1).ok);assert.match(E.toggle(s,2,3).error,/пересекаться/)});
test("Чёрная дыра блокирует диагональ",()=>{const s=E.create(levels[7]);assert.match(E.toggle(s,0,2).error,/чёрную дыру/)});
test("Слишком длинная нить блокируется",()=>{const s=E.create(levels[10]);assert.match(E.toggle(s,0,3).error,/далеко/)});
test("Сеть из отдельных замкнутых групп не считается победой",()=>{const l={stars:[{x:0,y:0,need:1},{x:100,y:0,need:1},{x:0,y:100,need:1},{x:100,y:100,need:1}],holes:[]};const s=E.create(l);E.toggle(s,0,1);E.toggle(s,2,3);assert.equal(E.won(s),false)});
test("Удаление нити и отмена удаления",()=>{const s=E.create(levels[0]);assert.ok(E.toggle(s,0,1).ok);assert.ok(E.toggle(s,0,1).removed);assert.equal(s.edges.size,0);assert.ok(E.undo(s));assert.equal(s.edges.size,1)});
test("Подсказка исправляет ошибочную нить",()=>{const s=E.create(levels[1]);assert.ok(E.toggle(s,0,3).ok);assert.ok(E.hint(s).removed);assert.equal(s.edges.size,0)});
test("Один index.html содержит стили и логику",()=>{
 const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
 assert.equal(html.includes('src="js/'),false);
 assert.equal(html.includes('href="css/'),false);
 for(const file of ["css/style.css","js/levels.js","js/engine.js","js/game.js"]){
  const src=fs.readFileSync(path.join(__dirname,"../",file),"utf8").replace(/^\uFEFF/,"").trim();
  assert.ok(html.includes(src),file);
 }
});
