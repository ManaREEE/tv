/* =====================================================================
   HotelStart – Test-App fuer Samsung Hotel-TVs (Tizen)
   ---------------------------------------------------------------------
   EINSTELLUNGEN (spaeter anpassen):
   INTRO_DAUER_MS : wie lange das Logo-Intro laeuft (Millisekunden)
   WEBSITE_URL    : leer lassen = eingebaute Info-Seite anzeigen.
                    Eintragen (z.B. "https://www.ihr-hotel.de/tv") =
                    nach dem Intro wird diese Website im Vollbild geladen.
   ===================================================================== */
var INTRO_DAUER_MS = 5000;
var WEBSITE_URL = "";

/* --------------------------------------------------------------------- */
var KEY = { LEFT: 37, UP: 38, RIGHT: 39, DOWN: 40, ENTER: 13, RETURN: 10009, EXIT: 10182, BACK_PC: 8 };

function hasTizen() { return typeof tizen !== "undefined" && tizen.application; }

function exitToTV() {
  // Beendet die App -> TV zeigt das normale Fernsehbild / den Startkanal.
  try { if (hasTizen()) { tizen.application.getCurrentApplication().exit(); return; } } catch (e) {}
  if (window.console) console.log("exitToTV (im PC-Browser ohne Funktion)");
}

function registerKeys() {
  try {
    if (typeof tizen !== "undefined" && tizen.tvinputdevice) {
      ["Exit"].forEach(function (k) { try { tizen.tvinputdevice.registerKey(k); } catch (e) {} });
    }
  } catch (e) {}
}

function pad(n) { return (n < 10 ? "0" : "") + n; }
function updateClock() {
  var d = new Date();
  var tage = ["Sonntag","Montag","Dienstag","Mittwoch","Donnerstag","Freitag","Samstag"];
  document.getElementById("clock").innerHTML =
    tage[d.getDay()] + ", " + pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear() +
    " &nbsp;·&nbsp; " + pad(d.getHours()) + ":" + pad(d.getMinutes()) + " Uhr";
}

/* ---------- Fokus-Navigation mit Fernbedienung ---------- */
var items = [], idx = 0, COLS = 3;
function setFocus(i) {
  if (i < 0 || i >= items.length) return;
  if (items[idx]) items[idx].className = items[idx].className.replace(" focused", "");
  idx = i;
  items[idx].className += " focused";
}
function onKey(e) {
  var k = e.keyCode, cards = items.length - 1; // letztes Element = Button
  switch (k) {
    case KEY.RIGHT: if (idx < cards && idx % COLS < COLS - 1 && idx + 1 < cards) setFocus(idx + 1); break;
    case KEY.LEFT:  if (idx < cards && idx % COLS > 0) setFocus(idx - 1); break;
    case KEY.DOWN:  setFocus(idx + COLS < cards ? idx + COLS : cards); break;
    case KEY.UP:    if (idx === cards) setFocus(cards - 1); else if (idx - COLS >= 0) setFocus(idx - COLS); break;
    case KEY.ENTER: if (idx === cards) exitToTV(); break;
    case KEY.RETURN: case KEY.EXIT: exitToTV(); break;
    default: return;
  }
  if (e.preventDefault) e.preventDefault();
}

/* ---------- Ablauf: Intro -> Info ---------- */
function showInfo() {
  var intro = document.getElementById("intro");
  intro.className = "fade";
  setTimeout(function () {
    intro.className = "hidden";
    if (WEBSITE_URL) { window.location.href = WEBSITE_URL; return; }
    document.getElementById("info").className = "";
    items = Array.prototype.slice.call(document.querySelectorAll(".focusable"));
    setFocus(0);
    updateClock(); setInterval(updateClock, 30000);
  }, 1000);
}

window.onload = function () {
  registerKeys();
  document.addEventListener("keydown", onKey);
  document.getElementById("btn-tv").onclick = exitToTV;
  setTimeout(showInfo, INTRO_DAUER_MS);
};
