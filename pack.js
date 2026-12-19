"use strict";
const fs=require("fs"),path=require("path");
const root=__dirname;
const read=file=>fs.readFileSync(path.join(root,file),"utf8").replace(/^\uFEFF/,"");
const css=read("css/style.css").trim();
const levels=read("js/levels.js").trim();
const engine=read("js/engine.js").trim();
const game=read("js/game.js").trim();
const html=`<!doctype html><html lang="ru"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#070b1c"><title>AQUARIUS — Нити вселенной</title>
<style>
${css}
</style>
</head><body>
<div class="app">
<header><a href="#play" class="brand" aria-label="AQUARIUS"><span class="mark">♒</span><span>AQUARIUS<small>НИТИ ВСЕЛЕННОЙ</small></span></a><div class="head-actions"><button id="sound" aria-pressed="false" aria-label="Включить звук">♪ <span>Звук</span></button><button id="help">? <span>Правила</span></button></div></header>
<main id="play">
<div class="intro"><div><p class="eyebrow" id="chapter">СЕКТОР 01 · ПРОБУЖДЕНИЕ</p><h1 id="title">Первая искра</h1><p class="subtitle">Соедини звёзды. Верни свет вселенной.</p></div><div class="counter"><span>Уровень</span><strong id="number">01</strong><small id="total">/ 15</small></div></div>
<section class="pick-panel" aria-label="Выбор уровня и сложности">
<label class="pick-field">Уровень<select id="level-select" aria-label="Выбрать уровень"></select></label>
<div class="pick-field"><span id="diff-label">Сложность</span><div class="difficulty" role="group" aria-labelledby="diff-label"><button type="button" id="diff-easy" aria-pressed="false">Лёгкая</button><button type="button" id="diff-normal" class="current" aria-pressed="true">Обычная</button><button type="button" id="diff-hard" aria-pressed="false">Сложная</button></div></div>
<p class="quiet" id="difficulty-note">Обычная: исходные правила созвездий.</p>
</section>
<div class="layout">
<section class="game">
<div class="game-head"><span class="online"><i></i> <span id="status" role="status">Ожидается первая нить</span></span><span id="count" class="count">0 / 2 нити</span></div>
<div id="board" class="board" role="group" aria-label="Звёздное поле"><div class="board-sizer" aria-hidden="true"></div><canvas id="space" aria-hidden="true"></canvas><div id="nodes"></div><div id="sector-banner" class="sector-banner" aria-hidden="true"><p class="eyebrow" id="sector-kicker"></p><strong id="sector-title"></strong></div></div>
<div class="connection"><span id="message" role="status" aria-live="polite">Выбери любую звезду, затем вторую.</span><button id="cancel" class="small" disabled>Отменить выбор</button></div>
<div class="progress"><div><span>Энергия созвездия</span><strong id="percent">0%</strong></div><div class="progress-track" role="progressbar" aria-label="Энергия созвездия" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="fill"></i></div></div>
<div class="game-actions"><button class="primary" id="hint">✧ Подсказка</button><button id="undo">↶ Отменить ход</button><button id="restart">⟲ Заново</button></div>
</section>
<aside>
<section class="panel"><p class="eyebrow">ЦЕЛЬ</p><h2>Восстанови созвездие</h2><p id="task">Число на звезде показывает, сколько нитей ей ещё нужно. Все звёзды должны стать частью одной сети.</p><div class="rule"><span class="sample">2</span><span>Нужны ещё две нити</span></div><div class="rule"><span class="sample complete">✓</span><span>Звезда восстановлена</span></div><div class="rule"><span class="sample hole"></span><span>Чёрная дыра — обходи её</span></div></section>
<section class="panel statistics"><h2>Твоя орбита</h2><div><span>Ходы</span><strong id="moves">0</strong></div><div><span>Подсказки</span><strong id="hints">0</strong></div><div><span>Звёзды за уровень</span><strong id="rating" class="gold">★★★</strong></div><p class="quiet">Для трёх звёзд пройди уровень без подсказок и лишних ходов. Таймера нет.</p></section>
<section class="panel"><h2>Галактика</h2><div class="galaxy-art" aria-hidden="true"><div class="planet"><i></i></div><div class="orbit one"></div><div class="orbit two"></div></div><div class="galaxy-text"><span>Восстановлено</span><strong id="completed">0 / 15</strong></div><div class="mini-progress"><i id="galaxy-fill"></i></div></section>
</aside></div>
<section class="level-panel"><div class="level-head"><h2>Карта вселенной</h2><span id="all-stars">0 / 45 ★</span></div><p class="quiet">Любой уровень можно открыть сразу. Сложность выбирается сверху.</p><div id="levels" class="level-map"></div></section>
</main><footer>Игровые созвездия вымышлены · Офлайн-режим</footer>
</div>
<dialog id="rules"><button class="close" data-close aria-label="Закрыть">×</button><p class="eyebrow">ПРАВИЛА</p><h2>Управляй светом</h2><ol><li>Нажми на одну звезду, затем на другую, чтобы создать нить.</li><li>Цифра на звезде показывает оставшееся число нитей. Когда их достаточно, появится галочка.</li><li>Нити не пересекаются и не проходят через другие звёзды или чёрные дыры. В некоторых уровнях есть ограничение длины сигнала.</li><li>Чтобы убрать нить, снова выбери две соединённые звезды. Отменить последний ход можно отдельной кнопкой.</li><li>Когда все звёзды восстановлены и связаны в одну сеть, уровень завершён.</li><li>Уровень и сложность можно выбрать самостоятельно. На лёгкой сложности подсвечиваются подходящие звёзды. На сложной подсказки выключены.</li></ol><button class="primary" data-close>Начать</button></dialog>
<dialog id="win"><p class="eyebrow">СОЗВЕЗДИЕ ВОССТАНОВЛЕНО</p><h2 id="win-title">Ты вернул свет!</h2><div id="win-stars" class="win-stars">★★★</div><p id="win-stats"></p><div class="game-actions"><button id="again">Ещё раз</button><button id="next" class="primary">Следующий уровень →</button></div></dialog>
<script>window.globalThis=window.globalThis||window;</script>
<script>
${levels}
</script>
<script>
${engine}
</script>
<script>
${game}
</script>
</body></html>
`;
fs.writeFileSync(path.join(root,"index.html"),html);
console.log("index.html собран, байт:",Buffer.byteLength(html));
