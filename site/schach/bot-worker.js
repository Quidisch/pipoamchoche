/* Hintergrund-Rechner für den Schach-Bot (siehe bot.js) */
import { besterZug } from "./bot.js?v=2";
self.onmessage = e => {
  const { id, fen, level } = e.data || {};
  let zug = null;
  try{ zug = besterZug(fen, level); }catch(x){ zug = null; }
  self.postMessage({ id, zug });
};
