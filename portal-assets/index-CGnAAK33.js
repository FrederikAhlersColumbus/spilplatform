(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=`platform.ledger.v1`,t=6e4,n=e=>typeof e==`string`&&/^https:\/\/[A-Za-z0-9.-]+(:\d+)?(\/[^\s"'<>]*)?$/.test(e)?e:``,r=(e,t)=>typeof e==`string`?e.slice(0,t):``,i=e=>typeof e==`string`&&/^[a-z0-9][a-z0-9-]{0,40}$/.test(e),a={Strategi:`Strategy`,Arkade:`Arcade`,Puslespil:`Puzzle`,Eventyr:`Adventure`,Andet:`Other`},o=e=>a[e]??(e||`Other`);function s(e){let t=e??{};return{ratings:(Array.isArray(t.ratings)?t.ratings:[]).flatMap(e=>{let t=e,n=Number(t.stars);return!i(t.game)||typeof t.user!=`string`||!Number.isInteger(n)||n<1||n>5?[]:[{game:t.game,user:r(t.user,39),stars:n,comment:r(t.comment,600),date:r(t.date,40),issue:Number(t.issue)||void 0}]}),games:(Array.isArray(t.games)?t.games:[]).flatMap(e=>{let t=e,a=t.developer??{},s=n(t.url);return!i(t.slug)||!s||typeof t.title!=`string`||typeof a.github!=`string`?[]:[{slug:t.slug,title:r(t.title,60),url:s,type:o(r(t.type,30)),developer:{name:r(a.name,60)||a.github,github:r(a.github,39)},devices:(Array.isArray(t.devices)?t.devices:[]).filter(e=>e===`mobil`||e===`pc`),tagline:r(t.tagline,140),description:r(t.description,2e3),cover:n(t.cover)||void 0,date:r(t.date,40),issue:Number(t.issue)||void 0}]})}}async function c(n){if(!n)return{ratings:[],games:[]};try{let r=JSON.parse(sessionStorage.getItem(e)??`null`);if(r&&r.repo===n&&Date.now()-r.at<t)return s(r.data)}catch{}try{let r=await fetch(`https://raw.githubusercontent.com/${n}/data/ledger.json?t=${Math.floor(Date.now()/t)}`,{cache:`no-cache`});if(!r.ok)throw Error(`GitHub answered ${r.status}`);let i=await r.json();try{sessionStorage.setItem(e,JSON.stringify({repo:n,at:Date.now(),data:i}))}catch{}return s(i)}catch(e){return{ratings:[],games:[],error:e.message}}}var l=(e,t,n)=>`https://github.com/${e}/issues/new?template=bedoem.yml&spil=${encodeURIComponent(t)}&title=${encodeURIComponent(`Rating: ${n}`)}`,u=e=>`https://github.com/${e}/issues/new?template=nyt-spil.yml`,d=(e,t)=>`https://github.com/${e}/issues/${t}`,f=document.getElementById(`app`),p=`platform.channel`,m={updated:null,games:[]},h={ratings:[],games:[]},g=[],_=e=>({slug:e.slug,title:e.title,tagline:e.tagline,description:e.description,cover:e.cover,tags:[],type:e.type,devices:e.devices,developer:e.developer,channels:{prod:`live`,dev:`live`},versions:[],url:e.url,issue:e.issue,date:e.date}),v={mobil:[`📱 Mobile`,`Can be played on a phone`],pc:[`💻 PC`,`Can be played on a computer`]},y=e=>(e.demo?`<span class="tag demo">Demo</span>`:``)+(e.devices??[]).filter(e=>v[e]).map(e=>`<span class="tag device" title="${v[e][1]}">${v[e][0]}</span>`).join(``),b=e=>(e?.github||e?.name||`ukendt`).toLowerCase(),x=e=>e?.name||e?.github||`Unknown`,S=new Map;function C(){let e=new Map(g.map(e=>[e.slug,(e.developer?.github??``).toLowerCase()])),t=new Map;for(let n of[...h.ratings].sort((e,t)=>e.date.localeCompare(t.date)))e.has(n.game)&&e.get(n.game)!==n.user.toLowerCase()&&t.set(`${n.game}|${n.user.toLowerCase()}`,n);S=new Map;for(let e of t.values()){let t=S.get(e.game)??{votes:[],sum:0,avg:0};t.votes.push(e),t.sum+=e.stars,t.avg=t.sum/t.votes.length,S.set(e.game,t)}}var w=e=>S.get(e)??{votes:[],sum:0,avg:0},T=3;function E(e,t,n=!1){if(!t)return`<span class="stars none${n?` small`:``}">No ratings yet</span>`;let r=Math.round(e);return`<span class="stars${n?` small`:``}" title="${e.toFixed(1)} of 5 – ${t} ${t===1?`rating`:`ratings`}">${`★`.repeat(r)}<i>${`★`.repeat(5-r)}</i> <b>${e.toFixed(1)}</b> <span class="muted">(${t})</span></span>`}var D=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),O=e=>new Date(e).toLocaleDateString(`en-GB`,{day:`numeric`,month:`long`,year:`numeric`}),k=`platform.devmode`,A=(()=>{let e=new URLSearchParams(location.search).get(`dev`);try{return e!==null&&localStorage.setItem(k,e===`0`?`0`:`1`),localStorage.getItem(k)===`1`}catch{return e!==null&&e!==`0`}})();function j(){if(!A)return`prod`;try{return localStorage.getItem(p)===`dev`?`dev`:`prod`}catch{return`prod`}}function M(e){try{localStorage.setItem(p,e)}catch{}document.body.classList.toggle(`dev`,e===`dev`),document.querySelectorAll(`[data-channel]`).forEach(t=>t.classList.toggle(`active`,t.dataset.channel===e)),K()}var N={prod:`Live`,dev:`Dev`};function P(e){return A?`<span class="badge ${e}">${N[e]}</span>`:``}var F={type:``,dev:``,sort:`best`};function I(){let e=j(),t=[...new Set(g.map(e=>e.type||`Other`))].sort(),n=[...new Map(g.map(e=>[b(e.developer),x(e.developer)])).entries()].sort((e,t)=>e[1].localeCompare(t[1])),r=g.filter(e=>(!F.type||(e.type||`Other`)===F.type)&&(!F.dev||b(e.developer)===F.dev)).sort((e,t)=>{let n=w(e.slug),r=w(t.slug);return F.sort===`az`?e.title.localeCompare(t.title,`en`):F.sort===`votes`?r.votes.length-n.votes.length||r.avg-n.avg:F.sort===`new`?L(t).localeCompare(L(e)):r.avg-n.avg||r.votes.length-n.votes.length}).map(t=>{let n=t.url?`live`:t.channels[e],r=w(t.slug);return`<a class="card ${n?``:`soon`}" href="#/spil/${t.slug}">
      <div class="cover">${t.cover?`<img src="${D(t.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="nocover">${D(t.title.slice(0,1))}</span>`}</div>
      <div class="card-body">
        <h3>${D(t.title)}</h3>
        <p class="by">by ${D(x(t.developer))}</p>
        <p>${D(t.tagline)}</p>
        ${E(r.avg,r.votes.length,!0)}
        <div class="meta">${y(t)}<span class="tag type">${D(t.type||`Other`)}</span>${t.tags.filter(e=>e!==t.type).map(e=>`<span class="tag">${D(e)}</span>`).join(``)}
          <span class="ver">${t.url?`Colleague`:n?`v${D(n)}`:`Coming soon`}</span></div>
      </div>
    </a>`}),i=m.platform?.repo;f.innerHTML=`
    <section class="hero">
      <h1>${D(m.platform?.tagline??`Library`)}</h1>
      <p>${g.length} games from ${n.length} ${n.length===1?`developer`:`developers`} · Play them, give them stars – and build the next one yourself.
        ${e===`dev`?` You are on the <b>Dev</b> channel.`:``}</p>
      ${h.error?`<p class="warn">The ratings could not be fetched from GitHub right now (${D(h.error)}). Try again in a moment.</p>`:``}
    </section>
    <section class="filters">
      <div class="chips"><button data-type="" class="${F.type?``:`on`}">All</button>${t.map(e=>`<button data-type="${D(e)}" class="${F.type===e?`on`:``}">${D(e)}</button>`).join(``)}</div>
      <span class="spacer"></span>
      <label>Developer <select data-dev><option value="">All</option>${n.map(([e,t])=>`<option value="${D(e)}" ${F.dev===e?`selected`:``}>${D(t)}</option>`).join(``)}</select></label>
      <label>Sort <select data-sort>
        ${[[`best`,`Top rated`],[`votes`,`Most ratings`],[`new`,`Newest`],[`az`,`A–Z`]].map(([e,t])=>`<option value="${e}" ${F.sort===e?`selected`:``}>${t}</option>`).join(``)}
      </select></label>
    </section>
    <section class="grid">${r.join(``)||`<p class="empty">No games match the filter.</p>`}
      ${i?`<a class="card add" href="#/guide"><div class="add-body"><span>＋</span><b>Add your game</b><p>Submit it on GitHub and join the competition.</p></div></a>`:``}
    </section>`,f.querySelectorAll(`[data-type]`).forEach(e=>e.onclick=()=>(F.type=e.dataset.type,I())),f.querySelector(`[data-dev]`).onchange=e=>(F.dev=e.target.value,I()),f.querySelector(`[data-sort]`).onchange=e=>(F.sort=e.target.value,I())}var L=e=>e.date??e.versions.at(-1)?.date??``;function R(e){let t=j(),n=w(e.slug),r=m.platform?.repo,i=e.channels[t],a=t===`prod`?`dev`:`prod`;f.innerHTML=`
    <section class="game">
      <div class="game-cover">${e.cover?`<img src="${D(e.cover)}" alt="${D(e.title)}">`:``}</div>
      <div class="game-info">
        <a class="back" href="#/">← Library</a>
        <h1>${D(e.title)}</h1>
        <p class="tagline">${D(e.tagline)}</p>
        <p class="by">by <b>${D(x(e.developer))}</b></p>
        <div class="meta">${y(e)}<span class="tag type">${D(e.type||`Other`)}</span>${e.tags.filter(t=>t!==e.type).map(e=>`<span class="tag">${D(e)}</span>`).join(``)}</div>
        <div class="rating">${E(n.avg,n.votes.length)}
          ${r?`<a class="rate" href="${D(l(r,e.slug,e.title))}" target="_blank" rel="noopener">★ Rate this game</a>`:``}</div>
        <p class="desc">${D(e.description)}</p>
        ${e.url?`<a class="play" href="#/spil/${e.slug}/spil">▶ Play now</a>
             <p class="muted small">A game by a colleague · <a href="${D(e.url)}" target="_blank" rel="noopener">open in a new window</a></p>`:i?`<a class="play" href="#/spil/${e.slug}/spil">▶ Play now</a>
             <p class="muted">Version ${D(i)}${A?` ${P(t)}${e.channels[a]&&e.channels[a]!==i?` · ${N[a]}: ${D(e.channels[a])}`:``}`:``}</p>`:`<p class="soon-note">${A?`Not published on ${N[t]} yet.${e.channels[a]?` Switch to ${N[a]} to play version ${D(e.channels[a])}.`:``}`:`Coming soon.`}</p>`}
        <p class="muted small">Your progress is saved in this browser.${A&&!e.url?` ${N.prod} and ${N.dev} keep separate saved games.`:``}</p>
      </div>
    </section>
    ${B(n)}
    <section class="discussion"><h2>Comments</h2><div id="giscus"></div></section>`,z(e)}function z(e){let t=document.getElementById(`giscus`),n=m.platform?.giscus,r=m.platform?.repo;if(!r||!n?.repoId||!n.categoryId){t.innerHTML=`<p class="muted">Comments will be turned on soon.</p>`;return}let i=document.createElement(`script`);i.src=`https://giscus.app/client.js`,i.async=!0,i.crossOrigin=`anonymous`;let a={repo:r,"repo-id":n.repoId,category:n.category,"category-id":n.categoryId,mapping:`specific`,term:`Kommentarer: ${e.slug}`,strict:`1`,"reactions-enabled":`1`,"emit-metadata":`0`,"input-position":`top`,theme:`dark_dimmed`,lang:`en`,loading:`lazy`};for(let[e,t]of Object.entries(a))i.setAttribute(`data-${e}`,t);t.append(i)}function B(e){if(!e.votes.length)return``;let t=m.platform?.repo,n=e.votes.filter(e=>e.comment.trim()).sort((e,t)=>t.date.localeCompare(e.date)),r=[...e.votes].sort((e,t)=>t.stars-e.stars||e.user.localeCompare(t.user)),i=e=>t&&e.issue?`href="${D(d(t,e.issue))}" target="_blank" rel="noopener"`:``;return`<section class="reviews">
    ${n.length?`<h2>What colleagues say</h2>
    ${n.slice(0,20).map(e=>`<div class="review"><div class="review-head">${`★`.repeat(e.stars)}<i>${`★`.repeat(5-e.stars)}</i>
      <b>${D(e.user)}</b><span class="muted small">${O(e.date)}</span></div><p>${D(e.comment)}</p></div>`).join(``)}`:``}
    <h3>All votes (${r.length})</h3>
    <p class="voters">${r.map(e=>`<a ${i(e)}>${D(e.user)} <span>${`★`.repeat(e.stars)}</span></a>`).join(``)}</p>
    <p class="muted small">All votes are open: every rating can be seen as an issue on GitHub. Each person has one vote per game (the latest counts), and never on their own games.</p>
  </section>`}function V(e){let t=j(),n=e.url?`live`:e.channels[t];if(!n)return R(e);let r=e.url??`games/${e.slug}/${encodeURIComponent(n)}/index.html?channel=${t}`;document.body.classList.add(`playing`),G(`start/${e.slug}`,`Start: ${e.title}`,!0),f.innerHTML=`
    <div class="player">
      <div class="player-bar">
        <a class="back" href="#/spil/${e.slug}">← ${D(e.title)}</a>
        ${e.url?`<span class="muted">by ${D(x(e.developer))}</span>`:`<span class="muted">v${D(n)}</span>${P(t)}`}
        <span class="spacer"></span>
        <button id="fullscreen" title="Full screen">⛶ Full screen</button>
      </div>
      <button id="unfill" aria-label="Show the menu bar" title="Show the menu bar">›</button>
      <iframe id="game-frame" src="${D(r)}" title="${D(e.title)}" allow="fullscreen; autoplay"
        ${e.url?`sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer"`:``}></iframe>
    </div>`;let i=f.querySelector(`.player`),a=document.getElementById(`game-frame`),o=e=>i.classList.toggle(`filled`,e);document.getElementById(`fullscreen`).onclick=()=>{if(!a.requestFullscreen)return o(!0);a.requestFullscreen().catch(()=>o(!0))},document.getElementById(`unfill`).onclick=()=>o(!1)}function H(){let e=new Map;for(let t of g){let n=b(t.developer),r=e.get(n)??{name:x(t.developer),points:0,votes:0,games:[]},i=w(t.slug);r.points+=i.sum,r.votes+=i.votes.length,r.games.push(t),e.set(n,r)}let t=[...e.values()].sort((e,t)=>t.points-e.points||t.votes-e.votes||e.name.localeCompare(t.name)),n=[...e.values()].sort((e,t)=>t.games.length-e.games.length||t.points-e.points),r=g.map(e=>({g:e,sc:w(e.slug)})).filter(e=>e.sc.votes.length>=T).sort((e,t)=>t.sc.avg-e.sc.avg||t.sc.votes.length-e.sc.votes.length),i=g.filter(e=>w(e.slug).votes.length<T),a=e=>e<3?[`🥇`,`🥈`,`🥉`][e]:`${e+1}.`,o=e=>`#/?udvikler=${encodeURIComponent(e)}`;f.innerHTML=`
    <section class="hero"><h1>Leaderboard</h1>
      <p>Points are all the stars your games have received from others. Each person counts once per game (the latest rating), and you can't rate your own games.</p>
      ${h.error?`<p class="warn">The ratings could not be fetched from GitHub right now – the leaderboard is empty until then.</p>`:``}</section>
    <section class="boards">
      <div class="board"><h2>Most points</h2>
        <table>${t.map((e,t)=>`<tr><td class="rank">${a(t)}</td><td><a href="${o(b(e.games[0].developer))}">${D(e.name)}</a></td>
          <td class="num"><b>${e.points}</b> points</td><td class="num muted">${e.votes} ${e.votes===1?`vote`:`votes`}</td></tr>`).join(``)}</table></div>
      <div class="board"><h2>Best games</h2>
        ${r.length?`<table>${r.map(({g:e,sc:t},n)=>`<tr><td class="rank">${a(n)}</td><td><a href="#/spil/${e.slug}">${D(e.title)}</a><div class="muted small">${D(x(e.developer))}</div></td>
          <td class="num">${E(t.avg,t.votes.length,!0)}</td></tr>`).join(``)}</table>`:`<p class="muted">No game has ${T} ratings yet.</p>`}
        ${i.length?`<p class="muted small">Needs more votes (under ${T}): ${i.map(e=>`<a href="#/spil/${e.slug}">${D(e.title)}</a> (${w(e.slug).votes.length})`).join(`, `)}</p>`:``}</div>
      <div class="board"><h2>Most games</h2>
        <table>${n.map((e,t)=>`<tr><td class="rank">${a(t)}</td><td><a href="${o(b(e.games[0].developer))}">${D(e.name)}</a>
          <div class="muted small">${e.games.map(e=>D(e.title)).join(`, `)}</div></td><td class="num"><b>${e.games.length}</b> ${e.games.length===1?`game`:`games`}</td></tr>`).join(``)}</table></div>
    </section>`}function U(){f.innerHTML=`<section class="hero"><h1>Not found</h1><p><a href="#/">Back to the library</a></p></section>`}function W(){let e=m.platform?.repo,t=e?u(e):``;f.innerHTML=`
    <section class="hero"><h1>How to add your game</h1>
      <p>Your game goes on the site right away and joins the race for the most points. It takes 5 minutes once the game is online.</p></section>
    <section class="guide">
      <div class="step"><span class="n">1</span><div><h2>What you need</h2>
        <ul>
          <li><b>A GitHub account that is at least 30 days old.</b> You submit through a GitHub issue, so the leaderboard knows who made the game.</li>
          <li><b>A game that runs in the browser</b> – HTML/JavaScript, for example made with Claude. No installation, no login.</li>
          <li><b>A public address that starts with <code>https://</code>.</b> The game stays with you, not on this site.</li>
        </ul></div></div>
      <div class="step"><span class="n">2</span><div><h2>Put the game online</h2>
        <p>Nowhere to put it? GitHub Pages is free:</p>
        <ol>
          <li>Create a <b>public</b> repository on GitHub and add the game's files (<code>index.html</code> at the root).</li>
          <li>Go to <b>Settings → Pages</b>, choose the branch <code>main</code> and the folder <code>/ (root)</code>, and save.</li>
          <li>After a minute the game is at <code>https://your-username.github.io/repo-name/</code>.</li>
        </ol>
        <p class="muted">Netlify, Vercel and the like work too. Use relative paths (<code>./game.js</code>, not <code>/game.js</code>), so the files are found inside the subfolder.</p></div></div>
      <div class="step"><span class="n">3</span><div><h2>Check that it can be played here</h2>
        <p>The site shows your game in a sandboxed frame (an <i>iframe</i>). That means:</p>
        <ul>
          <li>The page must <b>not</b> refuse to be shown in a frame (<code>X-Frame-Options</code> or <code>frame-ancestors</code>). GitHub Pages is fine.</li>
          <li>Scripts, saved games (<code>localStorage</code>), sound, full screen, mouse capture, forms and pop-ups work.</li>
          <li>Downloads and sending the whole browser tab to another page do not work.</li>
          <li>The game must start without a login and fill the window – it gets the whole screen below the menu bar.</li>
        </ul>
        <p class="muted">Optional: a "Back to menu" button can send <code>window.parent.postMessage({ type: "spilplatform:exit" }, "*")</code>, and the player returns to the game's page.</p></div></div>
      <div class="step"><span class="n">4</span><div><h2>Fill in the form</h2>
        <table class="fields">
          <tr><td>Title</td><td>The game's name, at most 60 characters.</td></tr>
          <tr><td>Developer</td><td>Your name as it should appear on the leaderboard. Points go to your GitHub account.</td></tr>
          <tr><td>Address</td><td>The game's <code>https://</code> address from step 2.</td></tr>
          <tr><td>Type</td><td>Strategy, Simulation, Action, Arcade, Puzzle, Adventure, Sport or Other – used for the filters.</td></tr>
          <tr><td>Played on</td><td>PC, mobile or both – required, and shown as a tag on the game. Only choose mobile if the game can be played with fingers and fits a phone screen. Try it on your own phone first.</td></tr>
          <tr><td>Short description</td><td>One line for the card in the library, at most 140 characters.</td></tr>
          <tr><td>Description</td><td>What is the game about, and how do you control it? At most 2000 characters.</td></tr>
          <tr><td>Cover image</td><td>Optional: the <code>https://</code> address of a 16:9 image, for example 1280×720. Keep it in the same place as the game.</td></tr>
        </table>
        ${t?`<p><a class="btn" href="${D(t)}" target="_blank" rel="noopener">Open the form on GitHub</a></p>`:``}</div></div>
      <div class="step"><span class="n">5</span><div><h2>After you press "Submit new issue"</h2>
        <ul>
          <li>Within a minute the referee answers in the issue with ✅, and the game is in the library. If it answers ⚠️, the title, the address or the choice of PC and mobile is missing – submit it again.</li>
          <li><b>Update the game by updating it at your own address.</b> The site always shows the latest version, and you keep your votes.</li>
          <li>Later edits to the issue do not count. To change the title or text you can submit a new issue, but it starts again without votes. If it is only a text, write to Frederik instead.</li>
          <li>Frederik is told about every new game and can take a game off the site.</li>
        </ul></div></div>
      <div class="step"><span class="n">★</span><div><h2>The competition</h2>
        <p>Colleagues give 1–5 stars with "★ Rate this game" on the game's page. You can't rate your own games, and only each person's latest vote counts. All votes are public. See the standings on the <a href="#/topliste">leaderboard</a>.</p></div></div>
    </section>`}function G(e,t,n=!1){if(A)return;let r=0,i=()=>{let a=window.goatcounter;a?.count?a.count({path:e,title:t,event:n}):++r<40&&setTimeout(i,250)};i()}function K(){document.body.classList.remove(`playing`);let[e,t=``]=location.hash.replace(/^#\/?/,``).split(`?`),n=e.split(`/`).filter(Boolean);if(G(`/${e}`),document.querySelectorAll(`nav a`).forEach(e=>e.classList.toggle(`on`,e.getAttribute(`href`)===`#/${n[0]??``}`)),!n.length){let e=new URLSearchParams(t).get(`udvikler`);return e!==null&&(F.dev=e),I()}if(n[0]===`topliste`)return H();if(n[0]===`guide`)return W();if(n[0]===`spil`&&n[1]){let e=g.find(e=>e.slug===n[1]);return e?(document.title=`${e.title} – ${document.getElementById(`brand-title`).textContent}`,n[2]===`spil`?V(e):R(e)):U()}U()}async function q(){document.querySelectorAll(`[data-channel]`).forEach(e=>e.onclick=()=>M(e.dataset.channel)),document.querySelector(`.channel`).hidden=!A;try{m=await(await fetch(`catalog.json`,{cache:`no-cache`})).json()}catch{f.innerHTML=`<section class="hero"><h1>The game list could not be loaded</h1><p>Try reloading the page.</p></section>`;return}m.platform&&(document.getElementById(`brand-title`).textContent=m.platform.title,document.title=m.platform.title);let e=m.platform?.repo;e||(document.getElementById(`nav-submit`).hidden=!0),h=await c(e),g=[...m.games,...h.games.map(_)],C(),window.addEventListener(`hashchange`,()=>{K(),location.hash.startsWith(`#/spil/`)&&scrollTo(0,0)}),window.addEventListener(`message`,e=>{let t=document.getElementById(`game-frame`);if(!t||e.source!==t.contentWindow||e.data?.type!==`spilplatform:exit`)return;let n=location.hash.replace(/^#\/?/,``).split(`/`)[1];location.hash=n?`#/spil/${n}`:`#/`}),M(j())}q();