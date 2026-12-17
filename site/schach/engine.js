/* Stockfish für die starken Bot-Levels (Pipo 17.12.2026: «mache den Bot professioneller»).
   Stockfish.js 19 (lite, ein Thread, GPLv3, vendor/stockfish/) läuft als Web Worker und spricht UCI.
   Klappt etwas nicht (alter Browser, Laden dauert zu lange), gibt engineZug() null zurück
   und das Spiel nimmt den eigenen Bot (bot.js). */

const PFAD = new URL("./vendor/stockfish/stockfish-19-lite-single.js?v=1", import.meta.url);
let sf = null, bereit = null, kaputt = false, warten = null;

function starten(){
  if (bereit) return bereit;
  bereit = new Promise((res, rej) => {
    try{ sf = new Worker(PFAD); }catch(e){ rej(e); return; }
    const t = setTimeout(() => rej(new Error("Stockfish lädt zu lange")), 20000);
    sf.onerror = e => { clearTimeout(t); rej(e); };
    sf.onmessage = e => {
      const z = typeof e.data === "string" ? e.data : "";
      if (z === "uciok"){ sf.postMessage("isready"); }
      else if (z === "readyok" && t){ clearTimeout(t); sf.onmessage = zeile; res(); }
    };
    sf.postMessage("uci");
  }).catch(e => { kaputt = true; try{ sf && sf.terminate(); }catch(x){} sf = null; throw e; });
  return bereit;
}

function zeile(e){
  const z = typeof e.data === "string" ? e.data : "";
  if (warten && z.startsWith("bestmove")){ const w = warten; warten = null; const m = z.split(" ")[1]; w(m && m !== "(none)" ? m : null); }
}

/* stufe: { skill 0–20, zeit ms } */
export async function engineZug(fen, stufe){
  if (kaputt || typeof Worker === "undefined") return null;
  try{
    await starten();
    if (warten){ sf.postMessage("stop"); warten(null); warten = null; }
    return await new Promise(res => {
      const t = setTimeout(() => { if (warten === fertig){ warten = null; sf.postMessage("stop"); res(null); } }, stufe.zeit + 6000);
      const fertig = m => { clearTimeout(t); res(m); };
      warten = fertig;
      sf.postMessage(`setoption name Skill Level value ${Math.max(0, Math.min(20, stufe.skill | 0))}`);
      sf.postMessage(`position fen ${fen}`);
      sf.postMessage(`go movetime ${stufe.zeit}`);
    });
  }catch(e){ console.warn("Stockfish", e); return null; }
}

export const vorladen = () => { if (!kaputt && typeof Worker !== "undefined") starten().catch(() => {}); };
export function neuePartie(){ if (sf && !kaputt) sf.postMessage("ucinewgame"); }
