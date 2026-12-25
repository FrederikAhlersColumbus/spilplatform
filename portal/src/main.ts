// The platform portal: a catalog of games, a page per game, a full-screen player – and the competition:
// colleagues' games, ratings and the leaderboard. The published games come from catalog.json (kept by the
// publish/promote tools); colleagues' games and all ratings come from the repository's GitHub issues.

import { keepFresh } from "./fresh";
import { lend, startsGame, takeBack } from "./sound";
import { Community, CommunityGame, Rating, STARS, issueUrl, loadCommunity, rateUrl, submitUrl } from "./github";

type Channel = "prod" | "dev";

interface Version {
  version: string;
  date: string;
  notes: string;
}
interface Developer {
  name: string;
  github?: string;
}
interface Game {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  cover?: string;
  tags: string[];
  /** What it is made to be played on. */
  devices?: string[];
  demo?: boolean;
  type?: string;
  developer?: Developer | null;
  channels: Record<Channel, string | null>;
  versions: Version[];
  /** A colleague's game, played from its own address (no channels or versions here). */
  url?: string;
  issue?: number;
  date?: string;
}
interface Catalog {
  updated: string | null;
  platform?: { title: string; tagline: string; repo?: string; giscus?: { repoId: string; category: string; categoryId: string } };
  games: Game[];
}

const app = document.getElementById("app")!;
const CHANNEL_KEY = "platform.channel";
let catalog: Catalog = { updated: null, games: [] };
let community: Community = { ratings: [], games: [] };
/** Every game: the published ones and the colleagues' approved ones. */
let games: Game[] = [];

const fromCommunity = (c: CommunityGame): Game => ({
  slug: c.slug, title: c.title, tagline: c.tagline, description: c.description, cover: c.cover, tags: [], type: c.type, devices: c.devices,
  developer: c.developer, channels: { prod: "live", dev: "live" }, versions: [], url: c.url, issue: c.issue, date: c.date,
});

const DEVICE: Record<string, [string, string]> = { mobil: ["📱 Mobile", "Can be played on a phone"], pc: ["💻 PC", "Can be played on a computer"] };
/** Demo and the devices a game is made for. */
const marks = (g: Game) => (g.demo ? `<span class="tag demo">Demo</span>` : "") + (g.devices ?? []).filter((d) => DEVICE[d]).map((d) => `<span class="tag device" title="${DEVICE[d][1]}">${DEVICE[d][0]}</span>`).join("");

// ---- Scores ----------------------------------------------------------------------------------------------

const devKey = (d?: Developer | null) => (d?.github || d?.name || "ukendt").toLowerCase();
const devName = (d?: Developer | null) => d?.name || d?.github || "Unknown";

interface Score { votes: Rating[]; sum: number; avg: number }
let scores = new Map<string, Score>();

/** One vote per person per game – the newest – and never for your own game. */
function computeScores() {
  const owner = new Map(games.map((g) => [g.slug, (g.developer?.github ?? "").toLowerCase()]));
  const latest = new Map<string, Rating>();
  for (const r of [...community.ratings].sort((a, b) => a.date.localeCompare(b.date))) {
    if (!owner.has(r.game) || owner.get(r.game) === r.user.toLowerCase()) continue;
    latest.set(`${r.game}|${r.user.toLowerCase()}`, r);
  }
  scores = new Map();
  for (const r of latest.values()) {
    const s = scores.get(r.game) ?? { votes: [], sum: 0, avg: 0 };
    s.votes.push(r);
    s.sum += r.stars;
    s.avg = s.sum / s.votes.length;
    scores.set(r.game, s);
  }
}
const scoreOf = (slug: string): Score => scores.get(slug) ?? { votes: [], sum: 0, avg: 0 };
const MIN_VOTES = 3;

function starsHtml(avg: number, n: number, small = false) {
  if (!n) return `<span class="stars none${small ? " small" : ""}">No ratings yet</span>`;
  const full = Math.round(avg);
  return `<span class="stars${small ? " small" : ""}" title="${avg.toFixed(1)} of ${STARS} – ${n} ${n === 1 ? "rating" : "ratings"}">${"★".repeat(full)}<i>${"★".repeat(STARS - full)}</i> <b>${avg.toFixed(1)}</b> <span class="muted">(${n})</span></span>`;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

/**
 * Developer mode shows the Live/Dev switch. Visitors only ever see Live. Turn it on with ?dev in
 * the address (remembered in this browser) and off again with ?dev=0.
 */
const DEV_KEY = "platform.devmode";
const devMode = (() => {
  const q = new URLSearchParams(location.search).get("dev");
  try {
    if (q !== null) localStorage.setItem(DEV_KEY, q === "0" ? "0" : "1");
    return localStorage.getItem(DEV_KEY) === "1";
  } catch {
    return q !== null && q !== "0";
  }
})();

function getChannel(): Channel {
  if (!devMode) return "prod";
  try {
    return localStorage.getItem(CHANNEL_KEY) === "dev" ? "dev" : "prod";
  } catch {
    return "prod";
  }
}
function setChannel(c: Channel) {
  try {
    localStorage.setItem(CHANNEL_KEY, c);
  } catch {
    /* ignore */
  }
  document.body.classList.toggle("dev", c === "dev");
  document.querySelectorAll<HTMLButtonElement>("[data-channel]").forEach((b) => b.classList.toggle("active", b.dataset.channel === c));
  route();
}

const CHANNEL_NAME: Record<Channel, string> = { prod: "Live", dev: "Dev" };

function channelBadge(c: Channel) {
  if (!devMode) return ""; // visitors only see Live, so there is nothing to label
  return `<span class="badge ${c}">${CHANNEL_NAME[c]}</span>`;
}

// ---- Pages -----------------------------------------------------------------------------

// What the library shows: a type, a developer, and the order.
const view = { type: "", dev: "", sort: "best" as "best" | "votes" | "new" | "az" };

function catalogPage() {
  const ch = getChannel();
  const types = [...new Set(games.map((g) => g.type || "Other"))].sort();
  const devs = [...new Map(games.map((g) => [devKey(g.developer), devName(g.developer)])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const shown = games
    .filter((g) => (!view.type || (g.type || "Other") === view.type) && (!view.dev || devKey(g.developer) === view.dev))
    .sort((a, b) => {
      const sa = scoreOf(a.slug), sb = scoreOf(b.slug);
      if (view.sort === "az") return a.title.localeCompare(b.title, "en");
      if (view.sort === "votes") return sb.votes.length - sa.votes.length || sb.avg - sa.avg;
      if (view.sort === "new") return newest(b).localeCompare(newest(a));
      return sb.avg - sa.avg || sb.votes.length - sa.votes.length;
    });
  const cards = shown.map((g) => {
    const v = g.url ? "live" : g.channels[ch];
    const sc = scoreOf(g.slug);
    return `<a class="card ${v ? "" : "soon"}" href="#/spil/${g.slug}">
      <div class="cover">${g.cover ? `<img src="${esc(g.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : `<span class="nocover">${esc(g.title.slice(0, 1))}</span>`}</div>
      <div class="card-body">
        <h3>${esc(g.title)}</h3>
        <p class="by">by ${esc(devName(g.developer))}</p>
        <p>${esc(g.tagline)}</p>
        ${starsHtml(sc.avg, sc.votes.length, true)}
        <div class="meta">${marks(g)}<span class="tag type">${esc(g.type || "Other")}</span>${g.tags.filter((t) => t !== g.type).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
          <span class="ver">${g.url ? "Colleague" : v ? `v${esc(v)}` : "Coming soon"}</span></div>
      </div>
    </a>`;
  });
  const repo = catalog.platform?.repo;
  app.innerHTML = `
    <section class="hero">
      <h1>${esc(catalog.platform?.tagline ?? "Library")}</h1>
      <p>${games.length} games from ${devs.length} ${devs.length === 1 ? "developer" : "developers"} · Play them, give them stars – and build the next one yourself.
        ${ch === "dev" ? " You are on the <b>Dev</b> channel." : ""}</p>
      ${community.error ? `<p class="warn">The ratings could not be fetched from GitHub right now (${esc(community.error)}). Try again in a moment.</p>` : ""}
    </section>
    <section class="filters">
      <div class="chips"><button data-type="" class="${view.type ? "" : "on"}">All</button>${types.map((t) => `<button data-type="${esc(t)}" class="${view.type === t ? "on" : ""}">${esc(t)}</button>`).join("")}</div>
      <span class="spacer"></span>
      <label>Developer <select data-dev><option value="">All</option>${devs.map(([k, n]) => `<option value="${esc(k)}" ${view.dev === k ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
      <label>Sort <select data-sort>
        ${([["best", "Top rated"], ["votes", "Most ratings"], ["new", "Newest"], ["az", "A–Z"]] as const).map(([k, n]) => `<option value="${k}" ${view.sort === k ? "selected" : ""}>${n}</option>`).join("")}
      </select></label>
    </section>
    <section class="grid">${cards.join("") || `<p class="empty">No games match the filter.</p>`}
      ${repo ? `<a class="card add" href="#/guide"><div class="add-body"><span>＋</span><b>Add your game</b><p>Submit it on GitHub and join the competition.</p></div></a>` : ""}
    </section>`;
  app.querySelectorAll<HTMLButtonElement>("[data-type]").forEach((b) => (b.onclick = () => ((view.type = b.dataset.type!), catalogPage())));
  app.querySelector<HTMLSelectElement>("[data-dev]")!.onchange = (e) => ((view.dev = (e.target as HTMLSelectElement).value), catalogPage());
  app.querySelector<HTMLSelectElement>("[data-sort]")!.onchange = (e) => ((view.sort = (e.target as HTMLSelectElement).value as typeof view.sort), catalogPage());
}

const newest = (g: Game) => g.date ?? g.versions.at(-1)?.date ?? "";

function gamePage(g: Game) {
  const ch = getChannel();
  const sc = scoreOf(g.slug);
  const repo = catalog.platform?.repo;
  const v = g.channels[ch];
  const other: Channel = ch === "prod" ? "dev" : "prod";
  app.innerHTML = `
    <section class="game">
      <div class="game-cover">${g.cover ? `<img src="${esc(g.cover)}" alt="${esc(g.title)}">` : ""}</div>
      <div class="game-info">
        <a class="back" href="#/">← Library</a>
        <h1>${esc(g.title)}</h1>
        <p class="tagline">${esc(g.tagline)}</p>
        ${g.url || v
          ? `<a class="play" href="#/spil/${g.slug}/spil">▶ Play now</a>`
          : `<p class="soon-note">${devMode ? `Not published on ${CHANNEL_NAME[ch]} yet.${g.channels[other] ? ` Switch to ${CHANNEL_NAME[other]} to play version ${esc(g.channels[other]!)}.` : ""}` : "Coming soon."}</p>`}
        <p class="by">by <b>${esc(devName(g.developer))}</b></p>
        <div class="meta">${marks(g)}<span class="tag type">${esc(g.type || "Other")}</span>${g.tags.filter((t) => t !== g.type).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="rating">${starsHtml(sc.avg, sc.votes.length)}
          ${repo ? `<a class="rate" href="${esc(rateUrl(repo, g.slug, g.title))}" target="_blank" rel="noopener">★ Rate this game</a>` : ""}</div>
        <p class="desc">${esc(g.description)}</p>
        ${g.url
          ? `<p class="muted small">A game by a colleague · <a href="${esc(g.url)}" target="_blank" rel="noopener">open in a new window</a></p>`
          : v
          ? `<p class="muted">Version ${esc(v)}${devMode ? ` ${channelBadge(ch)}${g.channels[other] && g.channels[other] !== v ? ` · ${CHANNEL_NAME[other]}: ${esc(g.channels[other]!)}` : ""}` : ""}</p>`
          : ""}
        <p class="muted small">Your progress is saved in this browser.${devMode && !g.url ? ` ${CHANNEL_NAME.prod} and ${CHANNEL_NAME.dev} keep separate saved games.` : ""}</p>
      </div>
    </section>
    ${reviewsHtml(sc)}
    <section class="discussion"><h2>Comments</h2><div id="giscus"></div></section>`;
  mountComments(g);
}

/**
 * The game's comment thread: giscus shows a GitHub Discussion for the game (one per game, made on the first
 * comment) and lets people write as the GitHub user they are logged in as. Comments give no points.
 */
function mountComments(g: Game) {
  const box = document.getElementById("giscus")!;
  const cfg = catalog.platform?.giscus;
  const repo = catalog.platform?.repo;
  if (!repo || !cfg?.repoId || !cfg.categoryId) {
    box.innerHTML = `<p class="muted">Comments will be turned on soon.</p>`;
    return;
  }
  const s = document.createElement("script");
  s.src = "https://giscus.app/client.js";
  s.async = true;
  s.crossOrigin = "anonymous";
  const attrs: Record<string, string> = {
    repo, "repo-id": cfg.repoId, category: cfg.category, "category-id": cfg.categoryId,
    mapping: "specific", /* the old name: it finds the threads people already wrote in */ term: `Kommentarer: ${g.slug}`, strict: "1", "reactions-enabled": "1",
    "emit-metadata": "0", "input-position": "top", theme: "dark_dimmed", lang: "en", loading: "lazy",
  };
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(`data-${k}`, v);
  box.append(s);
}

/** What people wrote, newest first (their own words, as written – escaped) – and, open for all to see, who gave what. */
function reviewsHtml(sc: Score) {
  if (!sc.votes.length) return "";
  const repo = catalog.platform?.repo;
  const said = sc.votes.filter((r) => r.comment.trim()).sort((a, b) => b.date.localeCompare(a.date));
  const all = [...sc.votes].sort((a, b) => b.stars - a.stars || a.user.localeCompare(b.user));
  const link = (r: Rating) => (repo && r.issue ? `href="${esc(issueUrl(repo, r.issue))}" target="_blank" rel="noopener"` : "");
  return `<section class="reviews">
    ${said.length ? `<h2>What colleagues say</h2>
    ${said.slice(0, 20).map((r) => `<div class="review"><div class="review-head">${"★".repeat(r.stars)}<i>${"★".repeat(STARS - r.stars)}</i>
      <b>${esc(r.user)}</b><span class="muted small">${fmtDate(r.date)}</span></div><p>${esc(r.comment)}</p></div>`).join("")}` : ""}
    <h3>All votes (${all.length})</h3>
    <p class="voters">${all.map((r) => `<a ${link(r)}>${esc(r.user)} <span>${"★".repeat(r.stars)}</span></a>`).join("")}</p>
    <p class="muted small">All votes are open: every rating can be seen as an issue on GitHub. Each person has one vote per game (the latest counts), and never on their own games.</p>
  </section>`;
}

function playPage(g: Game) {
  const ch = getChannel();
  const v = g.url ? "live" : g.channels[ch];
  if (!v) return gamePage(g);
  const src = g.url ?? `games/${g.slug}/${encodeURIComponent(v)}/index.html?channel=${ch}`;
  document.body.classList.add("playing");
  track(`start/${g.slug}`, `Start: ${g.title}`, true);
  app.innerHTML = `
    <div class="player">
      <div class="player-bar">
        <a class="back" href="#/spil/${g.slug}">← ${esc(g.title)}</a>
        ${g.url ? `<span class="muted">by ${esc(devName(g.developer))}</span>` : `<span class="muted">v${esc(v)}</span>${channelBadge(ch)}`}
        <span class="spacer"></span>
        <button id="fullscreen" title="Full screen">⛶ Full screen</button>
      </div>
      <button id="unfill" aria-label="Show the menu bar" title="Show the menu bar">›</button>
      <iframe id="game-frame" src="${esc(src)}" title="${esc(g.title)}" allow="fullscreen; autoplay"
        ${g.url ? `sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer"` : ""}></iframe>
    </div>`;
  // iPhones have no full screen for ordinary pages: there the game takes over the whole page instead.
  const player = app.querySelector<HTMLElement>(".player")!, frame = document.getElementById("game-frame")!;
  const fill = (on: boolean) => player.classList.toggle("filled", on);
  document.getElementById("fullscreen")!.onclick = () => {
    if (!frame.requestFullscreen) return fill(true);
    frame.requestFullscreen().catch(() => fill(true));
  };
  document.getElementById("unfill")!.onclick = () => fill(false);
}

// ---- The leaderboard ----------------------------------------------------------------------------------------

function leaderboardPage() {
  // Developers: points are all the stars given to their games (by others).
  const devs = new Map<string, { name: string; points: number; votes: number; games: Game[] }>();
  for (const g of games) {
    const k = devKey(g.developer);
    const d = devs.get(k) ?? { name: devName(g.developer), points: 0, votes: 0, games: [] };
    const sc = scoreOf(g.slug);
    d.points += sc.sum;
    d.votes += sc.votes.length;
    d.games.push(g);
    devs.set(k, d);
  }
  const byPoints = [...devs.values()].sort((a, b) => b.points - a.points || b.votes - a.votes || a.name.localeCompare(b.name));
  const byGames = [...devs.values()].sort((a, b) => b.games.length - a.games.length || b.points - a.points);
  const ranked = games.map((g) => ({ g, sc: scoreOf(g.slug) })).filter((x) => x.sc.votes.length >= MIN_VOTES)
    .sort((a, b) => b.sc.avg - a.sc.avg || b.sc.votes.length - a.sc.votes.length);
  const waiting = games.filter((g) => scoreOf(g.slug).votes.length < MIN_VOTES);
  const medal = (i: number) => (i < 3 ? ["🥇", "🥈", "🥉"][i] : `${i + 1}.`);
  const filter = (k: string) => `#/?udvikler=${encodeURIComponent(k)}`;
  app.innerHTML = `
    <section class="hero"><h1>Leaderboard</h1>
      <p>Points are all the stars your games have received from others. Each person counts once per game (the latest rating), and you can't rate your own games.</p>
      ${community.error ? `<p class="warn">The ratings could not be fetched from GitHub right now – the leaderboard is empty until then.</p>` : ""}</section>
    <section class="boards">
      <div class="board"><h2>Most points</h2>
        <table>${byPoints.map((d, i) => `<tr><td class="rank">${medal(i)}</td><td><a href="${filter(devKey(d.games[0].developer))}">${esc(d.name)}</a></td>
          <td class="num"><b>${d.points}</b> points</td><td class="num muted">${d.votes} ${d.votes === 1 ? "vote" : "votes"}</td></tr>`).join("")}</table></div>
      <div class="board"><h2>Best games</h2>
        ${ranked.length ? `<table>${ranked.map(({ g, sc }, i) => `<tr><td class="rank">${medal(i)}</td><td><a href="#/spil/${g.slug}">${esc(g.title)}</a><div class="muted small">${esc(devName(g.developer))}</div></td>
          <td class="num">${starsHtml(sc.avg, sc.votes.length, true)}</td></tr>`).join("")}</table>` : `<p class="muted">No game has ${MIN_VOTES} ratings yet.</p>`}
        ${waiting.length ? `<p class="muted small">Needs more votes (under ${MIN_VOTES}): ${waiting.map((g) => `<a href="#/spil/${g.slug}">${esc(g.title)}</a> (${scoreOf(g.slug).votes.length})`).join(", ")}</p>` : ""}</div>
      <div class="board"><h2>Most games</h2>
        <table>${byGames.map((d, i) => `<tr><td class="rank">${medal(i)}</td><td><a href="${filter(devKey(d.games[0].developer))}">${esc(d.name)}</a>
          <div class="muted small">${d.games.map((g) => esc(g.title)).join(", ")}</div></td><td class="num"><b>${d.games.length}</b> ${d.games.length === 1 ? "game" : "games"}</td></tr>`).join("")}</table></div>
    </section>`;
}

function notFound() {
  app.innerHTML = `<section class="hero"><h1>Not found</h1><p><a href="#/">Back to the library</a></p></section>`;
}

function guidePage() {
  const repo = catalog.platform?.repo;
  const form = repo ? submitUrl(repo) : "";
  app.innerHTML = `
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
        ${form ? `<p><a class="btn" href="${esc(form)}" target="_blank" rel="noopener">Open the form on GitHub</a></p>` : ""}</div></div>
      <div class="step"><span class="n">5</span><div><h2>After you press "Submit new issue"</h2>
        <ul>
          <li>Within a minute the referee answers in the issue with ✅, and the game is in the library. If it answers ⚠️, the title, the address or the choice of PC and mobile is missing – submit it again.</li>
          <li><b>Update the game by updating it at your own address.</b> The site always shows the latest version, and you keep your votes.</li>
          <li>Later edits to the issue do not count. To change the title or text you can submit a new issue, but it starts again without votes. If it is only a text, write to Frederik instead.</li>
          <li>Frederik is told about every new game and can take a game off the site.</li>
        </ul></div></div>
      <div class="step"><span class="n">★</span><div><h2>The competition</h2>
        <p>Colleagues give 1–5 stars with "★ Rate this game" on the game's page. You can't rate your own games, and only each person's latest vote counts. All votes are public. See the standings on the <a href="#/topliste">leaderboard</a>.</p></div></div>
    </section>`;
}

// ---- Routing (hash based, so it works on GitHub Pages without server rules) -------------

// ---- Visitor counts (GoatCounter, no cookies) ------------------------------------------------------
// The portal uses #-addresses, so each page is counted by hand; starting a game is counted as an event.
type GC = { count: (o: { path: string; title?: string; event?: boolean }) => void };
function track(path: string, title?: string, event = false) {
  if (devMode) return; // your own testing on Dev does not count
  // the script loads async: retry for a while, so the first page of a visit is counted too
  let tries = 0;
  const send = () => {
    const gc = (window as unknown as { goatcounter?: GC }).goatcounter;
    if (gc?.count) gc.count({ path, title, event });
    else if (++tries < 40) setTimeout(send, 250);
  };
  send();
}

function route() {
  document.body.classList.remove("playing");
  if (!startsGame(location.hash)) takeBack();
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const parts = path.split("/").filter(Boolean);
  track(`/${path}`);
  document.querySelectorAll<HTMLAnchorElement>("nav a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === `#/${parts[0] ?? ""}`));
  if (!parts.length) {
    const dev = new URLSearchParams(query).get("udvikler");
    if (dev !== null) view.dev = dev;
    return catalogPage();
  }
  if (parts[0] === "topliste") return leaderboardPage();
  if (parts[0] === "guide") return guidePage();
  if (parts[0] === "spil" && parts[1]) {
    const g = games.find((x) => x.slug === parts[1]);
    if (!g) return notFound();
    document.title = `${g.title} – ${document.getElementById("brand-title")!.textContent}`;
    return parts[2] === "spil" ? playPage(g) : gamePage(g);
  }
  notFound();
}

async function start() {
  let listed: string;
  document.querySelectorAll<HTMLButtonElement>("[data-channel]").forEach((b) => (b.onclick = () => setChannel(b.dataset.channel as Channel)));
  (document.querySelector(".channel") as HTMLElement).hidden = !devMode;
  try {
    const res = await fetch("catalog.json", { cache: "no-cache" });
    listed = await res.text();
    catalog = JSON.parse(listed);
  } catch {
    app.innerHTML = `<section class="hero"><h1>The game list could not be loaded</h1><p>Try reloading the page.</p></section>`;
    return;
  }
  if (catalog.platform) {
    document.getElementById("brand-title")!.textContent = catalog.platform.title;
    document.title = catalog.platform.title;
  }
  const repo = catalog.platform?.repo;
  if (!repo) (document.getElementById("nav-submit") as HTMLAnchorElement).hidden = true;
  community = await loadCommunity(repo);
  games = [...catalog.games, ...community.games.map(fromCommunity)];
  computeScores();
  document.addEventListener("click", (e) => { if (startsGame((e.target as Element).closest?.("a")?.getAttribute("href"))) lend(); }, { capture: true });
  window.addEventListener("hashchange", () => { route(); if (location.hash.startsWith("#/spil/")) scrollTo(0, 0); });
  // A game asks to go back to the menu (its own "Back to menu"): show the game's page again.
  window.addEventListener("message", (e) => {
    const frame = document.getElementById("game-frame") as HTMLIFrameElement | null;
    if (!frame || e.source !== frame.contentWindow || e.data?.type !== "spilplatform:exit") return;
    const slug = location.hash.replace(/^#\/?/, "").split("/")[1];
    location.hash = slug ? `#/spil/${slug}` : "#/";
  });
  setChannel(getChannel());
  keepFresh(listed);
}

start();
