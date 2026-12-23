(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=18e5,t=(e,t)=>`${e.match(/portal-assets\/index-[\w-]+\.js/)?.[0]??``}|${t}`;function n(t){return t.live!==t.mine&&t.playing?`offer`:t.live===t.mine?!t.playing&&t.awayMs>e?`reload`:`nothing`:t.tried===t.live?`nothing`:`reload`}var r=`tinker.tried`,i=()=>{try{return sessionStorage.getItem(r)}catch{return null}};function a(e){let a=t(document.documentElement.outerHTML,e),o=0,s=!1,c=e=>{try{sessionStorage.setItem(r,e)}catch{return l(e)}location.reload()},l=e=>{if(document.getElementById(`newer`))return;let t=document.createElement(`button`);t.id=`newer`,t.textContent=`New version. Tap to update`,t.onclick=()=>{try{sessionStorage.setItem(r,e)}catch{}location.reload()},document.body.append(t)};async function u(e){if(!s){s=!0;try{let[r,o]=await Promise.all([location.pathname,`catalog.json`].map(async e=>{let t=await fetch(e,{cache:`reload`});if(!t.ok)throw Error(String(t.status));return t.text()})),s=t(r,o),u=n({mine:a,live:s,playing:document.body.classList.contains(`playing`),tried:i(),awayMs:e});u===`reload`?c(s):u===`offer`&&l(s)}catch{}finally{s=!1}}}document.addEventListener(`visibilitychange`,()=>{document.hidden?o=Date.now():u(o?Date.now()-o:0)}),window.addEventListener(`pageshow`,e=>{e.persisted&&u(o?Date.now()-o:0)}),window.addEventListener(`hashchange`,()=>{document.body.classList.contains(`playing`)||u(0)}),u(0)}var o=`platform.ledger.v1`,s=6e4,c=e=>typeof e==`string`&&/^https:\/\/[A-Za-z0-9.-]+(:\d+)?(\/[^\s"'<>]*)?$/.test(e)?e:``,l=(e,t)=>typeof e==`string`?e.slice(0,t):``,u=e=>typeof e==`string`&&/^[a-z0-9][a-z0-9-]{0,40}$/.test(e),d={Strategi:`Strategy`,Arkade:`Arcade`,Puslespil:`Puzzle`,Eventyr:`Adventure`,Andet:`Other`},f=e=>d[e]??(e||`Other`);function p(e){let t=e??{};return{ratings:(Array.isArray(t.ratings)?t.ratings:[]).flatMap(e=>{let t=e,n=Number(t.stars);return!u(t.game)||typeof t.user!=`string`||!Number.isInteger(n)||n<1||n>5?[]:[{game:t.game,user:l(t.user,39),stars:n,comment:l(t.comment,600),date:l(t.date,40),issue:Number(t.issue)||void 0}]}),games:(Array.isArray(t.games)?t.games:[]).flatMap(e=>{let t=e,n=t.developer??{},r=c(t.url);return!u(t.slug)||!r||typeof t.title!=`string`||typeof n.github!=`string`?[]:[{slug:t.slug,title:l(t.title,60),url:r,type:f(l(t.type,30)),developer:{name:l(n.name,60)||n.github,github:l(n.github,39)},devices:(Array.isArray(t.devices)?t.devices:[]).filter(e=>e===`mobil`||e===`pc`),tagline:l(t.tagline,140),description:l(t.description,2e3),cover:c(t.cover)||void 0,date:l(t.date,40),issue:Number(t.issue)||void 0}]})}}async function m(e){if(!e)return{ratings:[],games:[]};try{let t=JSON.parse(sessionStorage.getItem(o)??`null`);if(t&&t.repo===e&&Date.now()-t.at<s)return p(t.data)}catch{}try{let t=await fetch(`https://raw.githubusercontent.com/${e}/data/ledger.json?t=${Math.floor(Date.now()/s)}`,{cache:`no-cache`});if(!t.ok)throw Error(`GitHub answered ${t.status}`);let n=await t.json();try{sessionStorage.setItem(o,JSON.stringify({repo:e,at:Date.now(),data:n}))}catch{}return p(n)}catch(e){return{ratings:[],games:[],error:e.message}}}var h=(e,t,n)=>`https://github.com/${e}/issues/new?template=bedoem.yml&spil=${encodeURIComponent(t)}&title=${encodeURIComponent(`Rating: ${n}`)}`,g=e=>`https://github.com/${e}/issues/new?template=nyt-spil.yml`,_=(e,t)=>`https://github.com/${e}/issues/${t}`,v=document.getElementById(`app`),y=`platform.channel`,b={updated:null,games:[]},x={ratings:[],games:[]},S=[],C=e=>({slug:e.slug,title:e.title,tagline:e.tagline,description:e.description,cover:e.cover,tags:[],type:e.type,devices:e.devices,developer:e.developer,channels:{prod:`live`,dev:`live`},versions:[],url:e.url,issue:e.issue,date:e.date}),w={mobil:[`📱 Mobile`,`Can be played on a phone`],pc:[`💻 PC`,`Can be played on a computer`]},T=e=>(e.demo?`<span class="tag demo">Demo</span>`:``)+(e.devices??[]).filter(e=>w[e]).map(e=>`<span class="tag device" title="${w[e][1]}">${w[e][0]}</span>`).join(``),E=e=>(e?.github||e?.name||`ukendt`).toLowerCase(),D=e=>e?.name||e?.github||`Unknown`,O=new Map;function k(){let e=new Map(S.map(e=>[e.slug,(e.developer?.github??``).toLowerCase()])),t=new Map;for(let n of[...x.ratings].sort((e,t)=>e.date.localeCompare(t.date)))e.has(n.game)&&e.get(n.game)!==n.user.toLowerCase()&&t.set(`${n.game}|${n.user.toLowerCase()}`,n);O=new Map;for(let e of t.values()){let t=O.get(e.game)??{votes:[],sum:0,avg:0};t.votes.push(e),t.sum+=e.stars,t.avg=t.sum/t.votes.length,O.set(e.game,t)}}var A=e=>O.get(e)??{votes:[],sum:0,avg:0},j=3;function M(e,t,n=!1){if(!t)return`<span class="stars none${n?` small`:``}">No ratings yet</span>`;let r=Math.round(e);return`<span class="stars${n?` small`:``}" title="${e.toFixed(1)} of 5 – ${t} ${t===1?`rating`:`ratings`}">${`★`.repeat(r)}<i>${`★`.repeat(5-r)}</i> <b>${e.toFixed(1)}</b> <span class="muted">(${t})</span></span>`}var N=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),P=e=>new Date(e).toLocaleDateString(`en-GB`,{day:`numeric`,month:`long`,year:`numeric`}),F=`platform.devmode`,I=(()=>{let e=new URLSearchParams(location.search).get(`dev`);try{return e!==null&&localStorage.setItem(F,e===`0`?`0`:`1`),localStorage.getItem(F)===`1`}catch{return e!==null&&e!==`0`}})();function L(){if(!I)return`prod`;try{return localStorage.getItem(y)===`dev`?`dev`:`prod`}catch{return`prod`}}function R(e){try{localStorage.setItem(y,e)}catch{}document.body.classList.toggle(`dev`,e===`dev`),document.querySelectorAll(`[data-channel]`).forEach(t=>t.classList.toggle(`active`,t.dataset.channel===e)),Q()}var z={prod:`Live`,dev:`Dev`};function B(e){return I?`<span class="badge ${e}">${z[e]}</span>`:``}var V={type:``,dev:``,sort:`best`};function H(){let e=L(),t=[...new Set(S.map(e=>e.type||`Other`))].sort(),n=[...new Map(S.map(e=>[E(e.developer),D(e.developer)])).entries()].sort((e,t)=>e[1].localeCompare(t[1])),r=S.filter(e=>(!V.type||(e.type||`Other`)===V.type)&&(!V.dev||E(e.developer)===V.dev)).sort((e,t)=>{let n=A(e.slug),r=A(t.slug);return V.sort===`az`?e.title.localeCompare(t.title,`en`):V.sort===`votes`?r.votes.length-n.votes.length||r.avg-n.avg:V.sort===`new`?U(t).localeCompare(U(e)):r.avg-n.avg||r.votes.length-n.votes.length}).map(t=>{let n=t.url?`live`:t.channels[e],r=A(t.slug);return`<a class="card ${n?``:`soon`}" href="#/spil/${t.slug}">
      <div class="cover">${t.cover?`<img src="${N(t.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">`:`<span class="nocover">${N(t.title.slice(0,1))}</span>`}</div>
      <div class="card-body">
        <h3>${N(t.title)}</h3>
        <p class="by">by ${N(D(t.developer))}</p>
        <p>${N(t.tagline)}</p>
        ${M(r.avg,r.votes.length,!0)}
        <div class="meta">${T(t)}<span class="tag type">${N(t.type||`Other`)}</span>${t.tags.filter(e=>e!==t.type).map(e=>`<span class="tag">${N(e)}</span>`).join(``)}
          <span class="ver">${t.url?`Colleague`:n?`v${N(n)}`:`Coming soon`}</span></div>
      </div>
    </a>`}),i=b.platform?.repo;v.innerHTML=`
    <section class="hero">
      <h1>${N(b.platform?.tagline??`Library`)}</h1>
      <p>${S.length} games from ${n.length} ${n.length===1?`developer`:`developers`} · Play them, give them stars – and build the next one yourself.
        ${e===`dev`?` You are on the <b>Dev</b> channel.`:``}</p>
      ${x.error?`<p class="warn">The ratings could not be fetched from GitHub right now (${N(x.error)}). Try again in a moment.</p>`:``}
    </section>
    <section class="filters">
      <div class="chips"><button data-type="" class="${V.type?``:`on`}">All</button>${t.map(e=>`<button data-type="${N(e)}" class="${V.type===e?`on`:``}">${N(e)}</button>`).join(``)}</div>
      <span class="spacer"></span>
      <label>Developer <select data-dev><option value="">All</option>${n.map(([e,t])=>`<option value="${N(e)}" ${V.dev===e?`selected`:``}>${N(t)}</option>`).join(``)}</select></label>
      <label>Sort <select data-sort>
        ${[[`best`,`Top rated`],[`votes`,`Most ratings`],[`new`,`Newest`],[`az`,`A–Z`]].map(([e,t])=>`<option value="${e}" ${V.sort===e?`selected`:``}>${t}</option>`).join(``)}
      </select></label>
    </section>
    <section class="grid">${r.join(``)||`<p class="empty">No games match the filter.</p>`}
      ${i?`<a class="card add" href="#/guide"><div class="add-body"><span>＋</span><b>Add your game</b><p>Submit it on GitHub and join the competition.</p></div></a>`:``}
    </section>`,v.querySelectorAll(`[data-type]`).forEach(e=>e.onclick=()=>(V.type=e.dataset.type,H())),v.querySelector(`[data-dev]`).onchange=e=>(V.dev=e.target.value,H()),v.querySelector(`[data-sort]`).onchange=e=>(V.sort=e.target.value,H())}var U=e=>e.date??e.versions.at(-1)?.date??``;function W(e){let t=L(),n=A(e.slug),r=b.platform?.repo,i=e.channels[t],a=t===`prod`?`dev`:`prod`;v.innerHTML=`
    <section class="game">
      <div class="game-cover">${e.cover?`<img src="${N(e.cover)}" alt="${N(e.title)}">`:``}</div>
      <div class="game-info">
        <a class="back" href="#/">← Library</a>
        <h1>${N(e.title)}</h1>
        <p class="tagline">${N(e.tagline)}</p>
        ${e.url||i?`<a class="play" href="#/spil/${e.slug}/spil">▶ Play now</a>`:`<p class="soon-note">${I?`Not published on ${z[t]} yet.${e.channels[a]?` Switch to ${z[a]} to play version ${N(e.channels[a])}.`:``}`:`Coming soon.`}</p>`}
        <p class="by">by <b>${N(D(e.developer))}</b></p>
        <div class="meta">${T(e)}<span class="tag type">${N(e.type||`Other`)}</span>${e.tags.filter(t=>t!==e.type).map(e=>`<span class="tag">${N(e)}</span>`).join(``)}</div>
        <div class="rating">${M(n.avg,n.votes.length)}
          ${r?`<a class="rate" href="${N(h(r,e.slug,e.title))}" target="_blank" rel="noopener">★ Rate this game</a>`:``}</div>
        <p class="desc">${N(e.description)}</p>
        ${e.url?`<p class="muted small">A game by a colleague · <a href="${N(e.url)}" target="_blank" rel="noopener">open in a new window</a></p>`:i?`<p class="muted">Version ${N(i)}${I?` ${B(t)}${e.channels[a]&&e.channels[a]!==i?` · ${z[a]}: ${N(e.channels[a])}`:``}`:``}</p>`:``}
        <p class="muted small">Your progress is saved in this browser.${I&&!e.url?` ${z.prod} and ${z.dev} keep separate saved games.`:``}</p>
      </div>
    </section>
    ${K(n)}
    <section class="discussion"><h2>Comments</h2><div id="giscus"></div></section>`,G(e)}function G(e){let t=document.getElementById(`giscus`),n=b.platform?.giscus,r=b.platform?.repo;if(!r||!n?.repoId||!n.categoryId){t.innerHTML=`<p class="muted">Comments will be turned on soon.</p>`;return}let i=document.createElement(`script`);i.src=`https://giscus.app/client.js`,i.async=!0,i.crossOrigin=`anonymous`;let a={repo:r,"repo-id":n.repoId,category:n.category,"category-id":n.categoryId,mapping:`specific`,term:`Kommentarer: ${e.slug}`,strict:`1`,"reactions-enabled":`1`,"emit-metadata":`0`,"input-position":`top`,theme:`dark_dimmed`,lang:`en`,loading:`lazy`};for(let[e,t]of Object.entries(a))i.setAttribute(`data-${e}`,t);t.append(i)}function K(e){if(!e.votes.length)return``;let t=b.platform?.repo,n=e.votes.filter(e=>e.comment.trim()).sort((e,t)=>t.date.localeCompare(e.date)),r=[...e.votes].sort((e,t)=>t.stars-e.stars||e.user.localeCompare(t.user)),i=e=>t&&e.issue?`href="${N(_(t,e.issue))}" target="_blank" rel="noopener"`:``;return`<section class="reviews">
    ${n.length?`<h2>What colleagues say</h2>
    ${n.slice(0,20).map(e=>`<div class="review"><div class="review-head">${`★`.repeat(e.stars)}<i>${`★`.repeat(5-e.stars)}</i>
      <b>${N(e.user)}</b><span class="muted small">${P(e.date)}</span></div><p>${N(e.comment)}</p></div>`).join(``)}`:``}
    <h3>All votes (${r.length})</h3>
    <p class="voters">${r.map(e=>`<a ${i(e)}>${N(e.user)} <span>${`★`.repeat(e.stars)}</span></a>`).join(``)}</p>
    <p class="muted small">All votes are open: every rating can be seen as an issue on GitHub. Each person has one vote per game (the latest counts), and never on their own games.</p>
  </section>`}function q(e){let t=L(),n=e.url?`live`:e.channels[t];if(!n)return W(e);let r=e.url??`games/${e.slug}/${encodeURIComponent(n)}/index.html?channel=${t}`;document.body.classList.add(`playing`),Z(`start/${e.slug}`,`Start: ${e.title}`,!0),v.innerHTML=`
    <div class="player">
      <div class="player-bar">
        <a class="back" href="#/spil/${e.slug}">← ${N(e.title)}</a>
        ${e.url?`<span class="muted">by ${N(D(e.developer))}</span>`:`<span class="muted">v${N(n)}</span>${B(t)}`}
        <span class="spacer"></span>
        <button id="fullscreen" title="Full screen">⛶ Full screen</button>
      </div>
      <button id="unfill" aria-label="Show the menu bar" title="Show the menu bar">›</button>
      <iframe id="game-frame" src="${N(r)}" title="${N(e.title)}" allow="fullscreen; autoplay"
        ${e.url?`sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer"`:``}></iframe>
    </div>`;let i=v.querySelector(`.player`),a=document.getElementById(`game-frame`),o=e=>i.classList.toggle(`filled`,e);document.getElementById(`fullscreen`).onclick=()=>{if(!a.requestFullscreen)return o(!0);a.requestFullscreen().catch(()=>o(!0))},document.getElementById(`unfill`).onclick=()=>o(!1)}function J(){let e=new Map;for(let t of S){let n=E(t.developer),r=e.get(n)??{name:D(t.developer),points:0,votes:0,games:[]},i=A(t.slug);r.points+=i.sum,r.votes+=i.votes.length,r.games.push(t),e.set(n,r)}let t=[...e.values()].sort((e,t)=>t.points-e.points||t.votes-e.votes||e.name.localeCompare(t.name)),n=[...e.values()].sort((e,t)=>t.games.length-e.games.length||t.points-e.points),r=S.map(e=>({g:e,sc:A(e.slug)})).filter(e=>e.sc.votes.length>=j).sort((e,t)=>t.sc.avg-e.sc.avg||t.sc.votes.length-e.sc.votes.length),i=S.filter(e=>A(e.slug).votes.length<j),a=e=>e<3?[`🥇`,`🥈`,`🥉`][e]:`${e+1}.`,o=e=>`#/?udvikler=${encodeURIComponent(e)}`;v.innerHTML=`
    <section class="hero"><h1>Leaderboard</h1>
      <p>Points are all the stars your games have received from others. Each person counts once per game (the latest rating), and you can't rate your own games.</p>
      ${x.error?`<p class="warn">The ratings could not be fetched from GitHub right now – the leaderboard is empty until then.</p>`:``}</section>
    <section class="boards">
      <div class="board"><h2>Most points</h2>
        <table>${t.map((e,t)=>`<tr><td class="rank">${a(t)}</td><td><a href="${o(E(e.games[0].developer))}">${N(e.name)}</a></td>
          <td class="num"><b>${e.points}</b> points</td><td class="num muted">${e.votes} ${e.votes===1?`vote`:`votes`}</td></tr>`).join(``)}</table></div>
      <div class="board"><h2>Best games</h2>
        ${r.length?`<table>${r.map(({g:e,sc:t},n)=>`<tr><td class="rank">${a(n)}</td><td><a href="#/spil/${e.slug}">${N(e.title)}</a><div class="muted small">${N(D(e.developer))}</div></td>
          <td class="num">${M(t.avg,t.votes.length,!0)}</td></tr>`).join(``)}</table>`:`<p class="muted">No game has ${j} ratings yet.</p>`}
        ${i.length?`<p class="muted small">Needs more votes (under ${j}): ${i.map(e=>`<a href="#/spil/${e.slug}">${N(e.title)}</a> (${A(e.slug).votes.length})`).join(`, `)}</p>`:``}</div>
      <div class="board"><h2>Most games</h2>
        <table>${n.map((e,t)=>`<tr><td class="rank">${a(t)}</td><td><a href="${o(E(e.games[0].developer))}">${N(e.name)}</a>
          <div class="muted small">${e.games.map(e=>N(e.title)).join(`, `)}</div></td><td class="num"><b>${e.games.length}</b> ${e.games.length===1?`game`:`games`}</td></tr>`).join(``)}</table></div>
    </section>`}function Y(){v.innerHTML=`<section class="hero"><h1>Not found</h1><p><a href="#/">Back to the library</a></p></section>`}function X(){let e=b.platform?.repo,t=e?g(e):``;v.innerHTML=`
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
        ${t?`<p><a class="btn" href="${N(t)}" target="_blank" rel="noopener">Open the form on GitHub</a></p>`:``}</div></div>
      <div class="step"><span class="n">5</span><div><h2>After you press "Submit new issue"</h2>
        <ul>
          <li>Within a minute the referee answers in the issue with ✅, and the game is in the library. If it answers ⚠️, the title, the address or the choice of PC and mobile is missing – submit it again.</li>
          <li><b>Update the game by updating it at your own address.</b> The site always shows the latest version, and you keep your votes.</li>
          <li>Later edits to the issue do not count. To change the title or text you can submit a new issue, but it starts again without votes. If it is only a text, write to Frederik instead.</li>
          <li>Frederik is told about every new game and can take a game off the site.</li>
        </ul></div></div>
      <div class="step"><span class="n">★</span><div><h2>The competition</h2>
        <p>Colleagues give 1–5 stars with "★ Rate this game" on the game's page. You can't rate your own games, and only each person's latest vote counts. All votes are public. See the standings on the <a href="#/topliste">leaderboard</a>.</p></div></div>
    </section>`}function Z(e,t,n=!1){if(I)return;let r=0,i=()=>{let a=window.goatcounter;a?.count?a.count({path:e,title:t,event:n}):++r<40&&setTimeout(i,250)};i()}function Q(){document.body.classList.remove(`playing`);let[e,t=``]=location.hash.replace(/^#\/?/,``).split(`?`),n=e.split(`/`).filter(Boolean);if(Z(`/${e}`),document.querySelectorAll(`nav a`).forEach(e=>e.classList.toggle(`on`,e.getAttribute(`href`)===`#/${n[0]??``}`)),!n.length){let e=new URLSearchParams(t).get(`udvikler`);return e!==null&&(V.dev=e),H()}if(n[0]===`topliste`)return J();if(n[0]===`guide`)return X();if(n[0]===`spil`&&n[1]){let e=S.find(e=>e.slug===n[1]);return e?(document.title=`${e.title} – ${document.getElementById(`brand-title`).textContent}`,n[2]===`spil`?q(e):W(e)):Y()}Y()}async function $(){let e;document.querySelectorAll(`[data-channel]`).forEach(e=>e.onclick=()=>R(e.dataset.channel)),document.querySelector(`.channel`).hidden=!I;try{e=await(await fetch(`catalog.json`,{cache:`no-cache`})).text(),b=JSON.parse(e)}catch{v.innerHTML=`<section class="hero"><h1>The game list could not be loaded</h1><p>Try reloading the page.</p></section>`;return}b.platform&&(document.getElementById(`brand-title`).textContent=b.platform.title,document.title=b.platform.title);let t=b.platform?.repo;t||(document.getElementById(`nav-submit`).hidden=!0),x=await m(t),S=[...b.games,...x.games.map(C)],k(),window.addEventListener(`hashchange`,()=>{Q(),location.hash.startsWith(`#/spil/`)&&scrollTo(0,0)}),window.addEventListener(`message`,e=>{let t=document.getElementById(`game-frame`);if(!t||e.source!==t.contentWindow||e.data?.type!==`spilplatform:exit`)return;let n=location.hash.replace(/^#\/?/,``).split(`/`)[1];location.hash=n?`#/spil/${n}`:`#/`}),R(L()),a(e)}$();