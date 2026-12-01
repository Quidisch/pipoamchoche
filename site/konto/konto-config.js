/* Schalter für das Konto der ganzen Website (Rezepte und Schulzimmertafel).
   false = ausgeschaltet: Keine Knöpfe, keine Verbindung zu Firebase, alles bleibt nur im Browser wie bisher.
   true  = eingeschaltet: «Registrieren» und Anmelde-Symbol erscheinen, angemeldete Personen haben
           Tafeln, Klassenlisten, Favoriten usw. auf allen Geräten.
   Erst auf true stellen, wenn Pipo «Anmeldung wieder online» sagt.
   Die Firebase-Angaben kommen aus der Tafel-Anmeldung (schulzimmer/anmeldung-config.js), es gibt nur ein Firebase-Projekt. */
export const kontoAktiv = true;

export { firebaseConfig } from "../schulzimmer/anmeldung-config.js";

/* Firebase App Check: Websiteschlüssel von reCAPTCHA v3 (öffentlich, darf im Code stehen).
   Leer = App Check aus. Anleitung: Firebase-Konsole → App Check → Web-App → reCAPTCHA v3. */
export const appCheckKey = "";

/* Kommentare unter den Rezepten: Diese Konten (bestätigte E-Mail-Adresse) dürfen alle Kommentare löschen,
   nicht nur die eigenen. Dieselbe Liste steht in firestore.rules (function admin), nur dort wirkt sie wirklich. */
export const kommentarAdmins = ["ph.wetter@bluewin.ch", "ph.wetter@icloud.com"];
