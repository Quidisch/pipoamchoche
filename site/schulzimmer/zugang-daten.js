/* Benutzer für veröffentlichte Prüfungen und Karteikarten (siehe zugang.js).
   h = SHA-256 von "pipo:" + benutzer (klein geschrieben) + ":" + passwort
   Neue Prüfsumme: node -e 'console.log(require("crypto").createHash("sha256").update("pipo:5a:Passwort").digest("hex"))'
   alle: true = sieht alle Inhalte, sonst nur Inhalte ohne fuer oder mit diesem Benutzer in fuer. */
"use strict";
window.ZUGANG_BENUTZER = [
  { u: "5Klasse", name: "5Klasse", alle: true, h: "ba8731c7e2a48fa948dbcf4fc9dedba0d111cf9e33e8a5da48260efd4111b057" }
];
