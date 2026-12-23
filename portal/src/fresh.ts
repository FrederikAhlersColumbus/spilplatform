// Keeps the page up to date. A page opened from an icon on a phone's home screen is not loaded again when you come
// back to it: the phone wakes the old one. So each time it wakes, it asks whether something newer has been published.

const LONG_AWAY = 30 * 60e3;

/** What a published edition can be known by: the page's own program and the list of games. */
export const mark = (html: string, catalog: string) => `${html.match(/portal-assets\/index-[\w-]+\.js/)?.[0] ?? ""}|${catalog}`;

export function whatToDo(s: { mine: string; live: string; playing: boolean; /** The edition we last reloaded for. */ tried: string | null; awayMs: number }): "nothing" | "reload" | "offer" {
  if (s.live !== s.mine && s.playing) return "offer";
  if (s.live !== s.mine) return s.tried === s.live ? "nothing" : "reload";
  return !s.playing && s.awayMs > LONG_AWAY ? "reload" : "nothing";
}

const TRIED = "tinker.tried";
const remembered = () => { try { return sessionStorage.getItem(TRIED); } catch { return null; } };

/** `catalog` is the game list this page was built from, exactly as it was fetched. */
export function keepFresh(catalog: string) {
  const mine = mark(document.documentElement.outerHTML, catalog);
  let left = 0, asking = false;
  const reload = (live: string) => {
    // Without a place to remember it, reloading by itself could go on for ever.
    try { sessionStorage.setItem(TRIED, live); } catch { return offer(live); }
    location.reload();
  };
  const offer = (live: string) => {
    if (document.getElementById("newer")) return;
    const b = document.createElement("button");
    b.id = "newer"; b.textContent = "New version. Tap to update";
    b.onclick = () => { try { sessionStorage.setItem(TRIED, live); } catch { /* The tap is enough. */ } location.reload(); };
    document.body.append(b);
  };
  async function look(awayMs: number) {
    if (asking) return;
    asking = true;
    try {
      // "reload" goes past the browser's own copy and replaces it, so the page we then load is the new one too.
      const [html, list] = await Promise.all([location.pathname, "catalog.json"].map(async (u) => { const r = await fetch(u, { cache: "reload" }); if (!r.ok) throw new Error(String(r.status)); return r.text(); }));
      const live = mark(html, list), todo = whatToDo({ mine, live, playing: document.body.classList.contains("playing"), tried: remembered(), awayMs });
      if (todo === "reload") reload(live); else if (todo === "offer") offer(live);
    } catch { /* No connection: the page we have is better than none. */ } finally { asking = false; }
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) left = Date.now(); else void look(left ? Date.now() - left : 0); });
  window.addEventListener("pageshow", (e) => { if (e.persisted) void look(left ? Date.now() - left : 0); });
  // Someone who steps out of a game may have been in there a long time.
  window.addEventListener("hashchange", () => { if (!document.body.classList.contains("playing")) void look(0); });
  void look(0);
}
