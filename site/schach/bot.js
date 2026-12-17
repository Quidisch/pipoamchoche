/* Schach-Bot mit 4 Levels (Pipo 17.12.2026). Eigene kleine Suchmaschine (Alpha-Beta mit Schlagzug-Suche),
   Züge und Regeln aus chess.js. Läuft im Hintergrund (bot-worker.js), damit die Seite nicht hängt.
   Level 1 «Anfänger» spielt fast zufällig, Level 3 und 4 spielen mit Stockfish (engine.js); dieser Bot ist dort nur Ersatz, falls Stockfish nicht lädt. */

import { Chess } from "./vendor/chess.js";

export const LEVEL = [
  { n: 1, name: "Anfänger", elo: 400, tiefe: 1, rauschen: 320, zufall: 0.35, zeit: 600 },
  { n: 2, name: "Fortgeschritten", elo: 800, tiefe: 2, rauschen: 70, zufall: 0.08, zeit: 1000 },
  { n: 3, name: "Stark", elo: 1500, tiefe: 3, rauschen: 18, zufall: 0, zeit: 1800, sf: { skill: 3, zeit: 700 } },
  { n: 4, name: "Profi", elo: 2800, tiefe: 6, rauschen: 0, zufall: 0, zeit: 2500, sf: { skill: 20, zeit: 1500 } }
];

const CAPTURE = 2, EP = 8, PROMO = 16;
const WERT = { p: 100, n: 320, b: 335, r: 500, q: 920, k: 0 };
/* Stellungswerte aus Sicht von Weiss, Zeile 0 = 8. Reihe (selbst festgelegt: Mitte gut, Rand schlecht) */
const T = {
  p: [0, 0, 0, 0, 0, 0, 0, 0, 60, 60, 60, 60, 60, 60, 60, 60, 20, 20, 28, 36, 36, 28, 20, 20, 8, 8, 14, 28, 28, 14, 8, 8,
      2, 2, 8, 24, 24, 8, 2, 2, 4, 0, -4, 6, 6, -4, 0, 4, 4, 8, 8, -18, -18, 8, 8, 4, 0, 0, 0, 0, 0, 0, 0, 0],
  n: [-50, -38, -30, -30, -30, -30, -38, -50, -38, -18, 0, 4, 4, 0, -18, -38, -30, 4, 12, 16, 16, 12, 4, -30, -30, 4, 16, 22, 22, 16, 4, -30,
      -30, 2, 16, 22, 22, 16, 2, -30, -30, 4, 12, 14, 14, 12, 4, -30, -38, -18, 0, 4, 4, 0, -18, -38, -50, -36, -30, -30, -30, -30, -36, -50],
  b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 6, 10, 10, 6, 0, -10, -10, 6, 6, 10, 10, 6, 6, -10,
      -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 6, 0, 0, 0, 0, 6, -10, -20, -10, -12, -10, -10, -12, -10, -20],
  r: [0, 0, 0, 0, 0, 0, 0, 0, 6, 12, 12, 12, 12, 12, 12, 6, -6, 0, 0, 0, 0, 0, 0, -6, -6, 0, 0, 0, 0, 0, 0, -6,
      -6, 0, 0, 0, 0, 0, 0, -6, -6, 0, 0, 0, 0, 0, 0, -6, -6, 0, 0, 0, 0, 0, 0, -6, 0, 0, 2, 8, 8, 4, 0, 0],
  q: [-20, -10, -10, -4, -4, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 4, 4, 4, 4, 0, -10, -4, 0, 4, 4, 4, 4, 0, -4,
      -2, 0, 4, 4, 4, 4, 0, -4, -10, 4, 4, 4, 4, 4, 0, -10, -10, 0, 4, 0, 0, 0, 0, -10, -20, -10, -10, -2, -4, -10, -10, -20],
  k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30,
      -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -24, -24, -20, -20, -10, 16, 16, -4, -6, -6, -4, 16, 16, 18, 30, 8, -4, 0, 6, 32, 20],
  ke: [-50, -36, -28, -20, -20, -28, -36, -50, -30, -16, -4, 4, 4, -4, -16, -30, -28, -4, 18, 26, 26, 18, -4, -28, -28, -4, 26, 34, 34, 26, -4, -28,
       -28, -4, 26, 34, 34, 26, -4, -28, -28, -4, 18, 26, 26, 18, -4, -28, -30, -24, 0, 0, 0, 0, -24, -30, -50, -30, -30, -30, -30, -30, -30, -50]
};
const MATT = 100000;

function bewerten(c){
  const B = c._board;
  let s = 0, figurenOhneBauer = 0;
  for (let q = 0; q < 120; q++){ if (q & 0x88){ q += 7; continue; } const p = B[q]; if (p && p.type !== "p" && p.type !== "k") figurenOhneBauer += WERT[p.type]; }
  const endspiel = figurenOhneBauer <= 2600;
  for (let q = 0; q < 120; q++){
    if (q & 0x88){ q += 7; continue; }
    const p = B[q]; if (!p) continue;
    const r = q >> 4, f = q & 7, i = p.color === "w" ? r * 8 + f : (7 - r) * 8 + f;
    const tab = p.type === "k" && endspiel ? T.ke : T[p.type];
    const v = WERT[p.type] + tab[i];
    s += p.color === "w" ? v : -v;
  }
  return c._turn === "w" ? s : -s;
}

function ordnen(moves){
  for (const m of moves){
    m._o = (m.captured ? 10 * WERT[m.captured] - WERT[m.piece] / 10 + 1000 : 0) + (m.promotion ? WERT[m.promotion] : 0);
  }
  moves.sort((a, b) => b._o - a._o);
  return moves;
}

let knoten = 0, bis = 0, abbruch = false;
function zeitUm(){ if ((++knoten & 1023) === 0 && Date.now() > bis) abbruch = true; return abbruch; }

function ruhe(c, a, b, tiefe){
  if (zeitUm()) return 0;
  const stand = bewerten(c);
  if (stand >= b) return stand;
  if (stand > a) a = stand;
  if (tiefe <= 0) return a;
  const moves = ordnen(c._moves().filter(m => m.flags & (CAPTURE | EP | PROMO)));
  for (const m of moves){
    c._makeMove(m);
    const w = -ruhe(c, -b, -a, tiefe - 1);
    c._undoMove();
    if (abbruch) return 0;
    if (w >= b) return w;
    if (w > a) a = w;
  }
  return a;
}

function suche(c, tiefe, a, b, ply){
  if (zeitUm()) return 0;
  if (c._halfMoves >= 100) return 0;
  if (tiefe <= 0) return ruhe(c, a, b, 6);
  const moves = c._moves();
  if (!moves.length) return c._isKingAttacked(c._turn) ? -MATT + ply : 0;
  ordnen(moves);
  let best = -Infinity;
  for (const m of moves){
    c._makeMove(m);
    const w = -suche(c, tiefe - 1, -b, -a, ply + 1);
    c._undoMove();
    if (abbruch) return 0;
    if (w > best) best = w;
    if (w > a) a = w;
    if (a >= b) break;
  }
  return best;
}

const feld = q => "abcdefgh"[q & 7] + (8 - (q >> 4));
const uci = m => feld(m.from) + feld(m.to) + (m.promotion || "");

/* fen + bisherige Züge (für Wiederholungen nicht nötig). Gibt einen Zug wie "e2e4" zurück. */
export function besterZug(fen, level){
  const L = LEVEL[Math.max(0, Math.min(3, level - 1))];
  const c = new Chess(fen);
  let moves = c._moves();
  if (!moves.length) return null;
  if (L.zufall && Math.random() < L.zufall) return uci(moves[Math.floor(Math.random() * moves.length)]);
  bis = Date.now() + L.zeit; abbruch = false; knoten = 0;
  let ergebnis = null;
  ordnen(moves);
  for (let t = 1; t <= L.tiefe; t++){
    let bestW = -Infinity, bestM = null, a = -Infinity;
    const bew = [];
    for (const m of moves){
      c._makeMove(m);
      let w = -suche(c, t - 1, -Infinity, -a + (L.rauschen ? L.rauschen * 2 : 0), 1);
      c._undoMove();
      if (abbruch) break;
      if (L.rauschen) w += (Math.random() - 0.5) * 2 * L.rauschen;
      bew.push([m, w]);
      if (w > bestW){ bestW = w; bestM = m; }
      if (w > a) a = w;
    }
    if (abbruch && !bestM) break;
    if (bestM){ ergebnis = bestM; if (!abbruch){ bew.sort((x, y) => y[1] - x[1]); moves = bew.map(x => x[0]).concat(moves.filter(m => !bew.some(x => x[0] === m))); } }
    if (abbruch || bestW > MATT - 100) break;
  }
  return uci(ergebnis || moves[0]);
}
