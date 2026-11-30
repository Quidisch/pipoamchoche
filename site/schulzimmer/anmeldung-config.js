/* Zugangsdaten für Firebase Authentication (Anmeldung zur Tafel).
   Diese Werte sind öffentlich und dürfen im Code stehen: Sie sagen dem Browser nur,
   bei welchem Firebase-Projekt er sich anmelden soll. Passwörter stehen hier nie.
   Steht hier null, ist die Anmeldung ausgeschaltet und die Tafel für alle offen. */
/* Schalter: true = Anmeldung nötig, false = Tafel für alle offen (Firebase-Angaben bleiben gespeichert). */
export const anmeldungAktiv = false;

export const firebaseConfig = {
  apiKey: "AIzaSyAjKgqvkNQ1zk3K98kkLHEQqJJ8e2niwMA",
  authDomain: "pipoamchoche.firebaseapp.com",
  projectId: "pipoamchoche",
  storageBucket: "pipoamchoche.firebasestorage.app",
  messagingSenderId: "350354463987",
  appId: "1:350354463987:web:26aa48960f47ffacf12b86"
};

/* Admin-Zugang ohne Anmeldung (auf Wunsch von Pipo).
   Hier steht nur ein Fingerabdruck (SHA-256) des geheimen Schlüssels, nicht der Schlüssel selbst.
   Wer pipoamchoche.ch/schulzimmer/#admin=SCHLÜSSEL öffnet, hat die Tafel auf diesem Gerät
   dauerhaft ohne Anmeldung offen. Achtung: Wer sich mit Browser-Technik auskennt, kann das umgehen.
   Neuer Schlüssel: neuen Fingerabdruck hier eintragen, dann gelten alte Admin-Geräte nicht mehr.
   Leer lassen ("") schaltet den Admin-Zugang aus. */
export const adminHash = "2613168bacc66ff34ad83147763878c115011445e81ea26a67503825804a76b8";
