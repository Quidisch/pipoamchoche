/* Benutzer für veröffentlichte Prüfungen und Karteikarten (siehe zugang.js).
   h = SHA-256 von "pipo:" + benutzer (klein geschrieben) + ":" + passwort
   Neue Prüfsumme: node -e 'console.log(require("crypto").createHash("sha256").update("pipo:5a:Passwort").digest("hex"))'
   alle: true = sieht alle Inhalte, sonst nur Inhalte ohne fuer oder mit diesem Benutzer in fuer. */
"use strict";
window.ZUGANG_BENUTZER = [
  { u: "test", name: "Test", alle: true, h: "691ce0d2cea1b178c493ebae62b47edd6d94e98a5c9fa53d0cb19b557409b146" }
];
