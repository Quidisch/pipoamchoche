/* Direktverbindung zwischen den beiden Spielern (Pipo 17.12.2026: «die Übertragung soll extrem schnell gehen»).
   Firestore bleibt die Quelle der Wahrheit (Regeln, Uhr, Wiederaufnahme). Zusätzlich schickt jeder Zug
   denselben Patch direkt per WebRTC-Datenkanal ans andere Gerät: dort ist er nach wenigen Millisekunden.
   Verbindungsaufbau über Firestore (schach/{Code}/rtc/w = Angebot von Weiss, rtc/b = Antwort von Schwarz).
   Klappt die Direktverbindung nicht (strenges Netz), läuft alles wie vorher über Firestore. */
import * as netz from "./netz.js?v=2";

const ICE = [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }];
const sammeln = pc => new Promise(res => {
  if (pc.iceGatheringState === "complete") return res();
  const t = setTimeout(res, 2500);
  pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete"){ clearTimeout(t); res(); } });
});
const warte = ms => new Promise(r => setTimeout(r, ms));
async function schreibenNochmal(code, f, daten){
  for (let v = 0; ; v++){ try{ return await netz.rtcSchreiben(code, f, daten); }catch(e){ if (v >= 4) throw e; await warte(1500 * (v + 1)); } }
}
const nonce = () => Math.random().toString(36).slice(2, 10);

/* farbe: «w» (baut auf) oder «b» (antwortet). onNachricht(obj), onStatus(true|false) */
export function direkt(code, farbe, onNachricht, onStatus){
  if (typeof RTCPeerConnection === "undefined") return { senden: () => false, zu(){} };
  let pc = null, kanal = null, zu = false, n = "", aus = [], neuTimer = 0;
  const offen = () => !!kanal && kanal.readyState === "open";
  const status = () => onStatus && onStatus(offen());
  const neuerKanal = k => {
    kanal = k;
    k.onopen = status; k.onclose = () => { status(); if (!zu && farbe === "w") neuTimer = setTimeout(aufbauen, 3000); };
    k.onmessage = e => { try{ onNachricht(JSON.parse(e.data)); }catch(x){} };
  };
  const neuesPc = () => {
    try{ pc && pc.close(); }catch(e){}
    pc = new RTCPeerConnection({ iceServers: ICE });
    pc.onconnectionstatechange = () => { if (pc.connectionState === "failed" && !zu && farbe === "w") neuTimer = setTimeout(aufbauen, 4000); status(); };
    return pc;
  };
  async function aufbauen(){
    if (zu) return; clearTimeout(neuTimer);
    const p = neuesPc(); neuerKanal(p.createDataChannel("z", { ordered: true }));
    n = nonce();
    await p.setLocalDescription(await p.createOffer()); await sammeln(p);
    if (zu || p !== pc) return;
    await schreibenNochmal(code, "w", { typ: "offer", sdp: p.localDescription.sdp.slice(0, 20000), n });
  }
  /* direkt nach dem Beitreten kennt der Server den Platz manchmal noch nicht: dann kurz warten und nochmals */
  const hoeren = (f, cb, v = 0) => aus.push(netz.rtcBeobachten(code, f, cb, () => { if (!zu && v < 5) setTimeout(() => hoeren(f, cb, v + 1), 1500 * (v + 1)); }));
  if (farbe === "w"){
    hoeren("b", async d => {
      if (zu || !d || d.typ !== "answer" || d.n !== n || !pc || pc.signalingState !== "have-local-offer") return;
      try{ await pc.setRemoteDescription({ type: "answer", sdp: d.sdp }); }catch(e){ console.warn("rtc", e); }
    });
    aufbauen().catch(e => console.warn("rtc", e));
  } else {
    let zuletzt = "";
    hoeren("w", async d => {
      if (zu || !d || d.typ !== "offer" || !d.n || d.n === zuletzt) return;
      zuletzt = d.n;
      try{
        const p = neuesPc(); p.ondatachannel = e => neuerKanal(e.channel);
        await p.setRemoteDescription({ type: "offer", sdp: d.sdp });
        await p.setLocalDescription(await p.createAnswer()); await sammeln(p);
        if (zu || p !== pc) return;
        await schreibenNochmal(code, "b", { typ: "answer", sdp: p.localDescription.sdp.slice(0, 20000), n: d.n });
      }catch(e){ zuletzt = ""; console.warn("rtc", e); }
    });
  }
  return {
    senden(obj){ if (!offen()) return false; try{ kanal.send(JSON.stringify(obj)); return true; }catch(e){ return false; } },
    offen,
    zu(){ zu = true; clearTimeout(neuTimer); aus.forEach(f => f()); aus = []; try{ kanal && kanal.close(); }catch(e){} try{ pc && pc.close(); }catch(e){} }
  };
}
