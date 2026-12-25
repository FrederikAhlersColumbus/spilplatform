// Sound for the games. A phone only gives sound to the page that was pressed, and Play is pressed out here, not inside
// the game's frame. So that press starts a sound, and a game from this site may use it: `window.parent.arcadeAudio`.

interface Place { arcadeAudio?: AudioContext; AudioContext?: typeof AudioContext; matchMedia?: typeof matchMedia }

/** Does this link lead into a game, and not only to its page? */
export const startsGame = (href: string | null | undefined) => /^#\/spil\/[^/?]+\/spil$/.test(href ?? "");

/** Must be called while the press is still being handled. */
export function lend(here: Place = window as never) {
  try {
    if (!here.AudioContext) return;
    if (!here.arcadeAudio || here.arcadeAudio.state === "closed") here.arcadeAudio = new here.AudioContext({ latencyHint: here.matchMedia?.("(pointer: coarse)").matches ? 0.06 : "interactive" });
    void here.arcadeAudio.resume().catch(() => {});
  } catch { /* the game asks for a press of its own */ }
}

/** The game is over: whatever it was playing stops. */
export function takeBack(here: Place = window as never) {
  const a = here.arcadeAudio;
  delete here.arcadeAudio;
  if (a && a.state !== "closed") void a.close().catch(() => {});
}
