/* OnFaitQuoi? — logique du site (démo).
   Pas de base de données ni de serveur : tout est mémorisé dans le navigateur (localStorage). */
(function () {
  "use strict";

  /* ================= Réglages ================= */
  var CATS = {
    concert:    { nom: "Concert",            emoji: "🎸", c1: "#ff2bd6", c2: "#8b5cff" },
    soiree:     { nom: "Bar & soirée",       emoji: "🍸", c1: "#19e3ff", c2: "#5b3bff" },
    theatre:    { nom: "Théâtre & humour",   emoji: "🎭", c1: "#a855f7", c2: "#ff2bd6" },
    sport:      { nom: "Sport",              emoji: "⚡", c1: "#b6ff3b", c2: "#00b3ff" },
    expo:       { nom: "Expo & musée",       emoji: "🖼️", c1: "#ffb020", c2: "#ff2bd6" },
    marche:     { nom: "Marché",             emoji: "🎄", c1: "#ff6a3d", c2: "#ff2b7a" },
    festival:   { nom: "Festival & fête",    emoji: "✨", c1: "#ff2bd6", c2: "#ffb020" },
    cinema:     { nom: "Cinéma",             emoji: "🎬", c1: "#5b3bff", c2: "#19e3ff" },
    famille:    { nom: "En famille",         emoji: "🧸", c1: "#33e1a0", c2: "#19a7ff" },
    decouverte: { nom: "Visite & découverte",emoji: "🧭", c1: "#00d4c8", c2: "#6b3bff" }
  };
  var AGES = ["Moins de 18 ans", "18–25 ans", "26–35 ans", "36–50 ans", "51–65 ans", "Plus de 65 ans"];
  var BONUS_AGE = {
    "Moins de 18 ans": { famille: .5, sport: .6, concert: .4, cinema: .4 },
    "18–25 ans":       { soiree: 1, concert: .7, sport: .6, cinema: .4, theatre: .3 },
    "26–35 ans":       { soiree: .7, concert: .6, sport: .5, theatre: .4, cinema: .3, expo: .2 },
    "36–50 ans":       { famille: .7, theatre: .4, marche: .3 },
    "51–65 ans":       { decouverte: .6, expo: .5, concert: .4, marche: .3 },
    "Plus de 65 ans":  { decouverte: .8, expo: .6, concert: .4, marche: .4 }
  };
  var BUDGETS = [
    { id: "gratuit", nom: "🆓 Gratuit seulement", max: 0 },
    { id: "petit", nom: "💸 Petit prix (≤ 15 €)", max: 15 },
    { id: "moyen", nom: "💳 Jusqu'à 30 €", max: 30 },
    { id: "tout", nom: "💎 Peu importe", max: Infinity }
  ];
  function budgetUser() { var id = (S.user && S.user.budget) || "tout"; return BUDGETS.filter(function (b) { return b.id === id; })[0] || BUDGETS[3]; }
  function prixMin(e) { // 0 si gratuit, sinon le plus petit montant trouvé, null si inconnu
    if (e.gratuit === true) return 0;
    var m = String(e.prix || "").match(/\d+(?:[.,]\d+)?/g);
    return m ? Math.min.apply(null, m.map(function (x) { return parseFloat(x.replace(",", ".")); })) : null;
  }
  function dansBudget(e) { // true = oui, false = non, null = prix inconnu
    var b = budgetUser(), p = prixMin(e);
    if (b.max === Infinity) return true;
    if (p !== null) return p <= b.max;
    if (e.gratuit === false && b.max === 0) return false;
    return null;
  }
  var CENTRE_AIX = { lat: 43.5297, lon: 5.4474 };
  var COMMUNES = [
    ["Aix-en-Provence (centre)", 43.5297, 5.4474], ["Les Milles", 43.5040, 5.3810], ["Luynes", 43.4800, 5.4270],
    ["Puyricard", 43.5800, 5.4170], ["Venelles", 43.5980, 5.4820], ["Éguilles", 43.5690, 5.3550],
    ["Le Tholonet", 43.5210, 5.5110], ["Meyreuil", 43.4870, 5.4970], ["Gardanne", 43.4550, 5.4690],
    ["Bouc-Bel-Air", 43.4520, 5.4130], ["Cabriès", 43.4410, 5.3800], ["Rousset", 43.4830, 5.6200],
    ["Trets", 43.4480, 5.6840], ["Pertuis", 43.6940, 5.5020], ["Salon-de-Provence", 43.6400, 5.0970],
    ["Marseille", 43.2965, 5.3698]
  ];
  var JOUR = 864e5, CLE = "onfaitquoi_v1", PIN_ADMIN = "2026";

  /* ================= Mémoire du navigateur ================= */
  var etatDefaut = { user: null, swipes: {}, propositions: [], ajoutes: [], signalements: {}, masques: {}, notifies: {}, semaine: 0, prefs: { grosTextes: false, lecteur: false, notifs: false } };
  var S;
  try { S = Object.assign({}, etatDefaut, JSON.parse(localStorage.getItem(CLE) || "{}")); } catch (e) { S = Object.assign({}, etatDefaut); }
  S.prefs = Object.assign({}, etatDefaut.prefs, S.prefs || {});
  function sauver() { try { localStorage.setItem(CLE, JSON.stringify(S)); } catch (e) { /* stockage indisponible : la démo continue en mémoire */ } }

  /* ================= OnFaitQuoi+ (paywall de démo) ================= */
  function config() { return Object.assign({ paywallActif: true, limiteSwipes: 10, prixPlus: "2,99 € / mois" }, window.ONFQ_CONFIG || {}, S.adminConfig || {}); }
  function debutSemaine() { var d = new Date(); d.setHours(0, 0, 0, 0); var j = (d.getDay() + 6) % 7; d.setDate(d.getDate() - j); return +d; } // lundi 0 h
  function swipesSemaine() { var lundi = debutSemaine(); return Object.keys(S.swipes).filter(function (k) { return (S.swipes[k].date || 0) >= lundi; }).length; }
  function estPlus() { return !!S.plus; }
  function bloque() { var c = config(); return c.paywallActif && !estPlus() && swipesSemaine() >= c.limiteSwipes; }
  function restants() { return Math.max(0, config().limiteSwipes - swipesSemaine()); }

  /* ================= Utilitaires ================= */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function annoncer(t) { $("#annonce").textContent = ""; setTimeout(function () { $("#annonce").textContent = t; }, 50); }
  var toastT;
  function toast(t) { var el = $("#toast"); el.textContent = t; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2600); annoncer(t); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }
  function distanceKm(a, b) {
    var R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLon = (b.lon - a.lon) * Math.PI / 180;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }
  function fmtDist(km) { return km < 1 ? Math.round(km * 1000) + " m" : (km < 10 ? km.toFixed(1).replace(".", ",") : Math.round(km)) + " km"; }
  var fJour = new Intl.DateTimeFormat("fr-FR", { weekday: "short", day: "numeric", month: "short" });
  var fHeure = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });
  var fCourt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
  function debutDuJour(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function libDate(e) {
    var d = new Date(e.debut), f = new Date(e.fin || e.debut), now = new Date();
    var multi = f - d > JOUR * 1.2;
    if (multi) return (d < now ? "Jusqu'au " + fCourt.format(f) : "Du " + fCourt.format(d) + " au " + fCourt.format(f)) + (e.horaires ? " · " + e.horaires : "");
    var j = Math.round((debutDuJour(d) - debutDuJour(now)) / JOUR);
    var jour = j === 0 ? (d.getHours() >= 18 ? "Ce soir" : "Aujourd'hui") : j === 1 ? "Demain" : fJour.format(d);
    return jour.charAt(0).toUpperCase() + jour.slice(1) + " · " + fHeure.format(d).replace(":", " h ");
  }
  function libPrix(e) {
    if (e.gratuit === true) return { txt: "GRATUIT", gratuit: true };
    if (e.prix) return { txt: e.prix, gratuit: false };
    if (e.gratuit === false) return { txt: "Payant", gratuit: false };
    return { txt: "Prix : voir source", gratuit: false };
  }
  function degrade(e) { var c = CATS[e.categorie] || CATS.decouverte; return "linear-gradient(135deg," + c.c1 + "," + c.c2 + ")"; }
  var estIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var estAndroid = /Android/i.test(navigator.userAgent);
  var estMac = !estIOS && /Macintosh|Mac OS X/.test(navigator.userAgent);
  var estMobile = estIOS || estAndroid || matchMedia("(pointer: coarse)").matches;
  var estInstalle = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  /* ================= Données ================= */
  var DONNEES = window.ONFQ_DONNEES || { evenements: [] };
  function tousEvenements() { return DONNEES.evenements.concat(S.ajoutes || []); }
  function parId(id) { return tousEvenements().filter(function (e) { return e.id === id; })[0]; }
  function centre() { return S.user && S.user.centre ? S.user.centre : CENTRE_AIX; }
  function distanceDe(e) { return distanceKm(centre(), e.lieu); }
  function fenetre(semaine) { var now = Date.now(); return { de: now + semaine * 7 * JOUR, a: now + (semaine + 1) * 7 * JOUR }; }
  function dansFenetre(e, w) {
    var d = +new Date(e.debut), f = +new Date(e.fin || e.debut);
    if (f < Date.now()) return false;
    return d < w.a && f >= w.de;
  }
  function visible(e) { return !S.masques[e.id]; }

  /* ================= Recommandations ================= */
  function poids() {
    var w = { cat: {}, tag: {} };
    Object.keys(S.swipes).forEach(function (id) {
      var e = parId(id); if (!e) return;
      var v = S.swipes[id].choix === "oui" ? 1 : -.6;
      w.cat[e.categorie] = (w.cat[e.categorie] || 0) + v;
      (e.tags || []).forEach(function (t) { w.tag[t] = (w.tag[t] || 0) + v; });
    });
    return w;
  }
  /* Ciblage intelligent (OnFaitQuoi+) : apprend les habitudes à partir des swipes */
  function profilAppris() {
    var p = { heures: { jour: 0, aprem: 0, soir: 0 }, weekend: 0, semaine: 0, prixOui: [], n: 0 };
    Object.keys(S.swipes).forEach(function (id) {
      var e = parId(id); if (!e || S.swipes[id].choix !== "oui") return;
      var d = new Date(e.debut), h = d.getHours(), v = 1; p.n++;
      p.heures[h < 12 ? "jour" : h < 18 ? "aprem" : "soir"] += v;
      if (d.getDay() === 0 || d.getDay() === 6) p.weekend += v; else p.semaine += v;
      var px = prixMin(e); if (px !== null) p.prixOui.push(px);
    });
    p.prixMoyen = p.prixOui.length ? p.prixOui.reduce(function (a, b) { return a + b; }, 0) / p.prixOui.length : null;
    return p;
  }
  function bonusCiblage(e, w, pa) {
    var b = 0, raison = null; if (pa.n < 2) return { b: 0, raison: null };
    var d = new Date(e.debut), h = d.getHours(), creneau = h < 12 ? "jour" : h < 18 ? "aprem" : "soir";
    var partCreneau = pa.heures[creneau] / pa.n; b += (partCreneau - .33) * 2;
    if (partCreneau > .6) raison = "🎯 Ciblé pour toi : tu sors plutôt " + ({ jour: "le matin", aprem: "l'après-midi", soir: "le soir" })[creneau];
    var we = d.getDay() === 0 || d.getDay() === 6, partWe = pa.weekend / pa.n;
    b += (we ? partWe - .5 : .5 - partWe) * 1.2;
    var px = prixMin(e);
    if (pa.prixMoyen !== null && px !== null) { var ecart = Math.abs(px - pa.prixMoyen); b += Math.max(-1, 1 - ecart / 15); if (ecart < 5 && !raison) raison = "🎯 Ciblé pour toi : pile dans tes prix habituels"; }
    var best = null; (e.tags || []).forEach(function (t) { var tw = w.tag[t] || 0; b += tw * .7; if (tw > .9 && (!best || tw > best[1])) best = [t, tw]; });
    if (best) raison = "🎯 Ciblé pour toi : tu kiffes « " + best[0] + " »";
    b -= popularite(e) * .9; // moins de sorties « génériques »
    return { b: b, raison: raison };
  }
  function popularite(e) { // simulée pour la démo (pas encore d'autres utilisateurs)
    return hash(e.id + "pop");
  }
  function scorer(e, w) {
    var u = S.user || {}, interets = u.interets || [], s = 0, raison = null;
    var cw = w.cat[e.categorie] || 0;
    s += cw * 1.3;
    if (interets.indexOf(e.categorie) >= 0) { s += 2; raison = "Parce que tu aimes : " + CATS[e.categorie].nom.toLowerCase(); }
    var bonusAge = (BONUS_AGE[u.age] || {})[e.categorie] || 0; s += bonusAge;
    var meilleurTag = null;
    (e.tags || []).forEach(function (t) { var tw = w.tag[t] || 0; s += tw * .6; if (tw > .9 && (!meilleurTag || tw > meilleurTag[1])) meilleurTag = [t, tw]; });
    if (cw > .9) raison = "Tu as aimé d'autres sorties « " + CATS[e.categorie].nom.toLowerCase() + " »";
    if (meilleurTag) raison = "Parce que tu as aimé : " + meilleurTag[0];
    var km = distanceDe(e); s -= km * .04; if (km < 1.5 && !raison) raison = "À deux pas de toi";
    var pop = popularite(e); s += pop * 1.2; if (pop > .85 && !raison) raison = "🔥 Très apprécié cette semaine";
    var jours = Math.max(0, (new Date(e.debut) - Date.now()) / JOUR); s -= Math.min(jours, 7) * .12;
    if (jours < 1 && new Date(e.debut) > Date.now() && !raison) raison = "C'est aujourd'hui !";
    if (e.gratuit === true) s += .3;
    var bu = budgetUser();
    if (bu.max !== Infinity) {
      var db = dansBudget(e);
      if (db === true) { s += bu.max === 0 ? 1.2 : .6; if (!raison || raison === "À découvrir") raison = bu.max === 0 ? "🆓 Gratuit, comme tu aimes" : "💸 Dans ton budget"; }
      if (db === null) s -= .8; // prix inconnu : proposé, mais après
    }
    s += hash(e.id + (S.user ? S.user.cree : "")) * .4; // un peu de hasard
    if (estPlus()) { var cb = bonusCiblage(e, w, PA || profilAppris()); s += cb.b; if (cb.raison) raison = cb.raison; }
    return { e: e, score: s, raison: raison || "À découvrir" };
  }
  var PA = null;
  function pile() {
    PA = estPlus() ? profilAppris() : null;
    var w = poids(), u = S.user || {}, rayon = u.rayon || 15, fen = fenetre(S.semaine || 0);
    var dispo = tousEvenements().filter(function (e) { return visible(e) && !S.swipes[e.id] && dansFenetre(e, fen) && distanceDe(e) <= rayon && dansBudget(e) !== false; })
      .map(function (e) { return scorer(e, w); })
      .sort(function (a, b) { return b.score - a.score; });
    // 1 carte sur 5 : découverte hors de tes goûts
    var interets = u.interets || [], res = [], surprises = dispo.filter(function (x) { return interets.indexOf(x.e.categorie) < 0 && (w.cat[x.e.categorie] || 0) <= 0; });
    var normaux = dispo.filter(function (x) { return surprises.indexOf(x) < 0; });
    while (normaux.length || surprises.length) {
      if ((res.length + 1) % 5 === 0 && surprises.length) { var sp = surprises.shift(); sp.raison = "✨ Découverte : sors de tes habitudes"; res.push(sp); }
      else if (normaux.length) res.push(normaux.shift());
      else res.push(surprises.shift());
    }
    // évite deux cartes identiques (même titre) à la suite
    for (var i = 1; i < res.length - 1; i++) {
      if (res[i].e.titre === res[i - 1].e.titre) { var t = res[i]; res[i] = res[i + 1]; res[i + 1] = t; }
    }
    return res;
  }

  /* ================= Position ================= */
  function remplirCommunes(sel, nomActuel) {
    sel.innerHTML = COMMUNES.map(function (c, i) { return '<option value="' + i + '"' + (c[0] === nomActuel ? " selected" : "") + ">" + c[0] + "</option>"; }).join("");
  }
  function communeVers(i) { var c = COMMUNES[+i]; return { centre: { lat: c[1], lon: c[2] }, nom: c[0] }; }
  function aideLocalisation() {
    if (estIOS) return "Sur iPhone : Réglages › Confidentialité et sécurité › Service de localisation › Safari › « Lorsque l'app est active ». Puis recharge la page.";
    if (estMac) return "Sur Mac : Réglages Système › Confidentialité et sécurité › Service de localisation › active ton navigateur (Safari ou Chrome). Puis recharge la page.";
    if (estAndroid) return "Sur Android : touche le cadenas à gauche de l'adresse › Autorisations › Position › Autoriser.";
    return "Clique sur le cadenas à gauche de l'adresse › Position › Autoriser, puis recharge la page.";
  }
  function localiser(etat, cb) { // cb({centre, nom}) ou cb(null)
    if (!navigator.geolocation) { etat.textContent = "Ton navigateur ne donne pas la position : choisis ta commune ci-dessous."; cb(null); return; }
    if (location.protocol === "file:") { etat.innerHTML = "⚠️ La position ne marche pas quand le site est ouvert depuis un fichier sur l'ordinateur (Safari la bloque). Elle fonctionnera une fois le site en ligne. En attendant, choisis ta commune ci-dessous."; }
    else etat.textContent = "Recherche de ta position…";
    var fini = false;
    var garde = setTimeout(function () { if (!fini) { fini = true; etat.textContent = "La position met trop de temps à arriver : choisis ta commune ci-dessous."; cb(null); } }, 16000);
    navigator.geolocation.getCurrentPosition(function (p) {
      if (fini) return; fini = true; clearTimeout(garde);
      var pos = { lat: p.coords.latitude, lon: p.coords.longitude }, d = distanceKm(pos, CENTRE_AIX);
      if (d > 60) { etat.textContent = "📍 Tu es à " + Math.round(d) + " km d'Aix : le site ne couvre que le Pays d'Aix pour l'instant. Choisis une commune ci-dessous pour tester."; cb(null); return; }
      var proche = COMMUNES.map(function (c) { return [c[0], distanceKm(pos, { lat: c[1], lon: c[2] })]; }).sort(function (a, b) { return a[1] - b[1]; })[0][0];
      etat.textContent = "📍 Position trouvée (près de " + proche + ") : ta zone est centrée sur toi.";
      cb({ centre: pos, nom: "Ma position (près de " + proche + ")" });
    }, function (err) {
      if (fini) return; fini = true; clearTimeout(garde);
      etat.textContent = err.code === 1 ? "Accès à la position refusé. " + aideLocalisation() + " Ou choisis ta commune ci-dessous."
        : "Position introuvable pour le moment : choisis ta commune ci-dessous.";
      cb(null);
    }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
  }

  /* ================= Onboarding ================= */
  var brouillon = { interets: [], rayon: 15, centre: null, age: null };
  function etapeOb(n) { $$(".ob-step").forEach(function (s) { s.hidden = +s.dataset.step !== n; }); var t = $('.ob-step[data-step="' + n + '"] h2'); if (t) { t.setAttribute("tabindex", "-1"); t.focus(); } }
  function initOnboarding() {
    $("#onboarding").hidden = false; $("#app").hidden = true; etapeOb(0);
    $$("[data-auth]").forEach(function (b) {
      b.onclick = function () { brouillon.fournisseur = b.dataset.auth; etapeOb(1); };
    });
    var ages = $("#ob-age"); ages.innerHTML = "";
    AGES.forEach(function (a) {
      var c = document.createElement("button"); c.className = "chip"; c.textContent = a; c.setAttribute("role", "radio"); c.setAttribute("aria-checked", "false");
      c.onclick = function () { $$("#ob-age .chip").forEach(function (x) { x.setAttribute("aria-checked", "false"); }); c.setAttribute("aria-checked", "true"); brouillon.age = a; $('.ob-step[data-step="1"] [data-next]').disabled = false; };
      ages.appendChild(c);
    });
    var it = $("#ob-interets"); it.innerHTML = "";
    Object.keys(CATS).forEach(function (k) {
      var c = document.createElement("button"); c.className = "chip"; c.textContent = CATS[k].emoji + " " + CATS[k].nom; c.setAttribute("aria-pressed", "false");
      c.onclick = function () {
        var i = brouillon.interets.indexOf(k);
        if (i >= 0) brouillon.interets.splice(i, 1); else brouillon.interets.push(k);
        c.setAttribute("aria-pressed", i < 0 ? "true" : "false");
        $('.ob-step[data-step="2"] [data-next]').disabled = brouillon.interets.length === 0;
      };
      it.appendChild(c);
    });
    $$("[data-next]").forEach(function (b) { b.onclick = function () { etapeOb(+b.closest(".ob-step").dataset.step + 1); if (+b.closest(".ob-step").dataset.step === 3) preparerNotifOb(); }; });
    var r = $("#ob-rayon"); r.oninput = function () { brouillon.rayon = +r.value; $("#ob-rayon-val").textContent = r.value + " km"; };
    var selOb = $("#ob-commune"); remplirCommunes(selOb, COMMUNES[0][0]);
    brouillon.centre = null; brouillon.centreNom = COMMUNES[0][0];
    selOb.onchange = function () { var c = communeVers(selOb.value); brouillon.centre = c.centre; brouillon.centreNom = c.nom; $("#ob-gps-etat").textContent = "Zone centrée sur " + c.nom + "."; };
    $("#ob-gps").onclick = function () {
      localiser($("#ob-gps-etat"), function (r) { if (r) { brouillon.centre = r.centre; brouillon.centreNom = r.nom; } });
    };
    $("#ob-fin").onclick = function () {
      S.user = { fournisseur: brouillon.fournisseur || "google", age: brouillon.age, interets: brouillon.interets, rayon: brouillon.rayon, centre: brouillon.centre, centreNom: brouillon.centreNom, cree: Date.now() };
      sauver(); demarrerApp(); toast("Bienvenue ! Swipe à droite ce qui te tente 💜");
    };
  }
  function preparerNotifOb() {
    var z = $("#ob-notif-zone"); z.innerHTML = "";
    if (estIOS && !estInstalle) {
      z.innerHTML = '<p class="ob-sub">Sur iPhone, les notifications marchent une fois le site <strong>ajouté à l\'écran d\'accueil</strong>.</p>';
      var b = document.createElement("button"); b.className = "btn-secondary"; b.textContent = "📲 Ajouter à l'écran d'accueil"; b.onclick = guideInstallation; z.appendChild(b);
    } else if ("Notification" in window) {
      var b2 = document.createElement("button"); b2.className = "btn-secondary"; b2.textContent = "🔔 Activer les notifications";
      b2.onclick = function () { demanderNotifs(function (ok) { b2.textContent = ok ? "✅ Notifications activées" : "Notifications refusées (modifiable plus tard)"; }); };
      z.appendChild(b2);
    } else {
      z.innerHTML = '<p class="ob-sub">Ton navigateur ne gère pas les notifications. Tu retrouveras tes rappels dans « Mes sorties ».</p>';
    }
  }

  /* ================= Notifications (rappel 48 h avant) ================= */
  function demanderNotifs(cb) {
    if (!("Notification" in window)) { cb && cb(false); return; }
    Notification.requestPermission().then(function (p) { S.prefs.notifs = p === "granted"; sauver(); cb && cb(S.prefs.notifs); });
  }
  function notifier(titre, corps, tag) {
    if (!("Notification" in window) || Notification.permission !== "granted") return false;
    var opts = { body: corps, tag: tag, icon: "icons/icon-192.png", badge: "icons/icon-192.png" };
    if (navigator.serviceWorker && navigator.serviceWorker.ready && location.protocol.indexOf("http") === 0) {
      navigator.serviceWorker.ready.then(function (r) { r.showNotification(titre, opts); }).catch(function () { try { new Notification(titre, opts); } catch (e) {} });
    } else { try { new Notification(titre, opts); } catch (e) { return false; } }
    return true;
  }
  function verifierRappels() {
    if (!S.prefs.notifs) return;
    Object.keys(S.swipes).forEach(function (id) {
      if (S.swipes[id].choix !== "oui" || S.notifies[id]) return;
      var e = parId(id); if (!e) return;
      var d = new Date(e.debut), reste = d - Date.now();
      if (reste > 0 && reste <= 2 * JOUR) {
        if (notifier("⏰ Dans moins de 48 h : " + e.titre, libDate(e) + " · " + e.lieu.nom, id)) { S.notifies[id] = Date.now(); sauver(); }
      }
    });
  }

  /* ================= Installation (écran d'accueil) ================= */
  var promptInstall = null;
  window.addEventListener("beforeinstallprompt", function (ev) { ev.preventDefault(); promptInstall = ev; majBoutonInstall(); });
  function majBoutonInstall() { var b = $("#btn-installer"); if (b) b.hidden = estInstalle || !(estIOS || promptInstall || estMobile); }
  function guideInstallation() {
    if (promptInstall) { promptInstall.prompt(); promptInstall.userChoice.then(function () { promptInstall = null; majBoutonInstall(); }); return; }
    if (estIOS) {
      modal('<h2>Ajoute OnFaitQuoi? à ton écran d\'accueil</h2><p>Apple ne permet pas de le faire automatiquement, mais c\'est rapide :</p>' +
        '<div class="etapes-ios"><div class="etape-ios"><b>1</b><span>Dans Safari, touche <span class="ico-partage">⬆︎</span> <strong>Partager</strong> (en bas de l\'écran)</span></div>' +
        '<div class="etape-ios"><b>2</b><span>Fais défiler et choisis <strong>« Sur l\'écran d\'accueil »</strong></span></div>' +
        '<div class="etape-ios"><b>3</b><span>Touche <strong>Ajouter</strong> : l\'icône néon apparaît 🎉</span></div></div>' +
        '<p>Ensuite, ouvre le site depuis l\'icône pour recevoir les rappels.</p><div class="boutons"><button class="btn-primary" data-fermer>Compris</button></div>');
      return;
    }
    if (estAndroid) { modal('<h2>Installer sur Android</h2><p>Dans Chrome, touche le menu <strong>⋮</strong> puis <strong>« Ajouter à l\'écran d\'accueil »</strong> (ou « Installer l\'application »).</p><div class="boutons"><button class="btn-primary" data-fermer>Compris</button></div>'); return; }
    modal('<h2>Sur ordinateur</h2><p>Dans Chrome ou Edge : clique sur l\'icône d\'installation à droite de la barre d\'adresse.<br>Dans Safari (Mac) : menu <strong>Fichier › Ajouter au Dock</strong>.</p><p>Sur téléphone, ouvre simplement la même adresse.</p><div class="boutons"><button class="btn-primary" data-fermer>Compris</button></div>');
  }

  /* ================= Modale / fiche ================= */
  function modal(html) {
    var m = $("#modal"); $("#modal-contenu").innerHTML = html; m.hidden = false;
    $$("[data-fermer]", m).forEach(function (b) { b.onclick = fermerModal; });
    m.onclick = function (ev) { if (ev.target === m) fermerModal(); };
    var f = $("button, input, select, textarea", m); if (f) f.focus();
  }
  function fermerModal() { $("#modal").hidden = true; }

  function lienItineraire(e) {
    var q = e.lieu.lat + "," + e.lieu.lon;
    return estIOS ? "https://maps.apple.com/?daddr=" + q + "&q=" + encodeURIComponent(e.lieu.nom) : "https://www.google.com/maps/dir/?api=1&destination=" + q;
  }
  function ouvrirFiche(id) {
    var e = parId(id); if (!e) return;
    var c = CATS[e.categorie] || CATS.decouverte, p = libPrix(e), garde = S.swipes[id] && S.swipes[id].choix === "oui";
    var nbSig = (S.signalements[id] || {}).n || 0;
    var sh = $("#sheet");
    sh.innerHTML =
      '<div class="sheet-visuel" style="background:' + degrade(e) + '">' + imageHTML(e, "sheet-photo") + '<span class="sheet-poignee"></span><button class="sheet-fermer" aria-label="Fermer">✕</button><span aria-hidden="true">' + c.emoji + '</span></div>' +
      '<div class="sheet-contenu"><h2 id="sheet-titre">' + esc(e.titre) + '</h2>' + (lieuPrecis(e) ? '<p class="fiche-note">' + noteHTML(e, true) + '</p>' : "") + '<p class="fiche-accroche">' + esc(accroche(e)) + '</p>' +
      (RAISONS[id] ? '<p class="fiche-raison">💡 ' + esc(RAISONS[id]) + '</p>' : "") +
      '<div class="infos">' +
      '<div class="info"><span>📅</span><span><strong>' + esc(libDate(e)) + '</strong></span></div>' +
      '<div class="info"><span>📍</span><span><strong>' + esc(e.lieu.nom) + '</strong><br>' + esc(e.lieu.adresse) + ' · à ' + fmtDist(distanceDe(e)) + '</span></div>' +
      '<div class="info"><span>🎟️</span><span><strong>' + esc(p.gratuit ? "Gratuit" : p.txt) + '</strong></span></div>' +
      '<div class="info"><span>' + c.emoji + '</span><span>' + esc(c.nom) + ((e.tags || []).length ? " · " + esc(e.tags.join(", ")) : "") + '</span></div></div>' +
      '<p class="description">' + esc(e.description) + '</p>' +
      '<div class="fiche-gmap"><iframe title="Plan : ' + esc(e.lieu.nom) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + urlEmbed(requeteLieu(e), 16) + '"></iframe></div>' +
      '<div class="actions-grille">' +
      (garde ? '<button class="action" data-act="agenda">📆 Ajouter à l\'agenda</button>' : '<button class="action principale" data-act="garder">♥ Ça me tente</button>') +
      '<a class="action" href="' + lienItineraire(e) + '" target="_blank" rel="noopener">🧭 Itinéraire</a>' +
      (e.lien ? '<a class="action" href="' + esc(e.lien) + '" target="_blank" rel="noopener">🎟️ Billetterie / site</a>' : '<span class="action" aria-disabled="true">🎟️ Pas de lien</span>') +
      '<button class="action" data-act="partager">📤 Partager</button>' +
      (lieuPrecis(e) ? '<a class="action" href="' + urlAvis(e) + '" target="_blank" rel="noopener">⭐ Avis Google</a>' : "") +
      '<button class="action" data-act="sms" style="grid-column:1/-1">💬 ' + (estIOS || estMac || estAndroid ? "Prévenir mes potes par SMS" : "Inviter mes potes") + '</button>' +
      '</div>' +
      '<button class="btn-ghost btn-petit" data-act="signaler">⚠️ Signaler une erreur' + (nbSig ? " (" + nbSig + "/3)" : "") + '</button>' +
      creditHTML(e) +
      '<p class="source">Source : ' + (e.lien ? '<a href="' + esc(e.lien) + '" target="_blank" rel="noopener">' + esc(e.source) + '</a>' : esc(e.source)) + '</p>' +
      '<p class="avertissement">Infos collectées automatiquement le ' + fCourt.format(new Date(DONNEES.mis_a_jour_le)) + ' : vérifie auprès de l\'organisateur avant de te déplacer.</p></div>';
    sh.hidden = false; $("#sheet-fond").hidden = false;
    $(".sheet-fermer", sh).onclick = fermerFiche; $("#sheet-fond").onclick = fermerFiche;
    $(".sheet-fermer", sh).focus();
    $$("[data-act]", sh).forEach(function (b) {
      b.onclick = function () {
        var a = b.dataset.act;
        if (a === "garder") { fermerFiche(); swiper("oui", id); }
        if (a === "agenda") telechargerIcs(e);
        if (a === "partager") partager(e);
        if (a === "sms") envoyerSms(e);
        if (a === "signaler") signaler(e);
      };
    });
    try { history.replaceState(null, "", "#e=" + encodeURIComponent(id)); } catch (er) {}
  }
  function fermerFiche() { $("#sheet").hidden = true; $("#sheet-fond").hidden = true; try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} }

  function telechargerIcs(e) {
    var f = function (d) { return new Date(d).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z"; };
    var x = function (t) { return String(t || "").replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n"); };
    var fin = e.fin || new Date(new Date(e.debut).getTime() + 2 * 3600e3).toISOString();
    var multi = new Date(fin) - new Date(e.debut) > JOUR * 1.2;
    var debut = multi ? new Date(Math.max(Date.now(), new Date(e.debut))).toISOString() : e.debut;
    if (multi) fin = new Date(new Date(debut).getTime() + 2 * 3600e3).toISOString();
    var ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//OnFaitQuoi//FR", "BEGIN:VEVENT", "UID:" + e.id + "@onfaitquoi", "DTSTAMP:" + f(Date.now()),
      "DTSTART:" + f(debut), "DTEND:" + f(fin), "SUMMARY:" + x(e.titre), "LOCATION:" + x(e.lieu.nom + ", " + e.lieu.adresse),
      "DESCRIPTION:" + x(e.description + (e.lien ? " " + e.lien : "")), "BEGIN:VALARM", "TRIGGER:-P2D", "ACTION:DISPLAY", "DESCRIPTION:" + x(e.titre), "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    var blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = e.id + ".ics"; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    toast("📆 Fichier agenda téléchargé (rappel 48 h avant inclus)");
  }
  function partager(e) {
    var url = location.href.split("#")[0] + "#e=" + encodeURIComponent(e.id);
    var texte = "On y va ? " + e.titre + " – " + libDate(e) + " @ " + e.lieu.nom;
    if (navigator.share) { navigator.share({ title: e.titre, text: texte, url: url }).catch(function () {}); return; }
    var copie = texte + " " + url;
    if (navigator.clipboard) navigator.clipboard.writeText(copie).then(function () { toast("🔗 Lien copié, colle-le à tes potes !"); }, function () { prompt("Copie ce texte :", copie); });
    else prompt("Copie ce texte :", copie);
  }
  function signaler(e) {
    modal('<h2>Signaler une erreur</h2><p>' + esc(e.titre) + '</p><form class="form" id="f-sig">' +
      ['Annulé', 'Mauvaise date ou heure', 'Mauvais lieu', 'Autre'].map(function (m, i) { return '<label class="case"><input type="radio" name="motif" value="' + m + '"' + (i === 0 ? " checked" : "") + '> ' + m + '</label>'; }).join("") +
      '<div class="boutons"><button class="btn-primary" type="submit">Envoyer</button><button class="btn-ghost" type="button" data-fermer>Annuler</button></div></form>');
    $("#f-sig").onsubmit = function (ev) {
      ev.preventDefault();
      var sig = S.signalements[e.id] || { n: 0, motifs: [] };
      if (sig.moi) { fermerModal(); toast("Tu as déjà signalé cet événement, merci !"); return; }
      sig.n += 1; sig.moi = true; sig.motifs.push($('input[name=motif]:checked').value); sig.date = Date.now();
      S.signalements[e.id] = sig;
      if (sig.n >= 3) S.masques[e.id] = true;
      sauver(); fermerModal(); fermerFiche();
      toast(sig.n >= 3 ? "Merci ! Événement masqué (3 signalements) et admin prévenu." : "Merci ! Signalement envoyé (" + sig.n + "/3).");
      rendreDeck();
    };
  }

  /* ================= Swipe ================= */
  var historique = [], RAISONS = {};
  function rendreDeck() {
    var deck = $("#deck"), cartes = pile();
    deck.innerHTML = "";
    var fen = fenetre(S.semaine || 0);
    $("#semaine-chip").innerHTML = (S.semaine ? "Semaine prochaine" : "Cette semaine") + '<span class="dates"> · ' + fCourt.format(new Date(fen.de)) + " → " + fCourt.format(new Date(fen.a - 1)) + "</span>";
    $("#deck-actions").hidden = cartes.length === 0;
    if (cartes.length && bloque()) {
      $("#deck-actions").hidden = true;
      deck.innerHTML = '<div class="fin-deck verrou"><div style="font-size:3rem">🔒</div><h2>T\'as utilisé tes ' + config().limiteSwipes + ' swipes gratuits</h2><p>Encore ' + cartes.length + ' sorties t\'attendent cette semaine. Tes swipes gratuits reviennent lundi.</p>' +
        '<button class="btn-primary btn-plus" data-fin="plus">✨ Passer à OnFaitQuoi+</button><button class="btn-secondary" data-fin="sorties">Voir mes sorties</button></div>';
      $$("[data-fin]", deck).forEach(function (b) { b.onclick = function () { if (b.dataset.fin === "plus") afficherPaywall(); else afficher("sorties"); }; });
      return;
    }
    if (!cartes.length) {
      var rayon = (S.user && S.user.rayon) || 15;
      deck.innerHTML = '<div class="fin-deck"><div style="font-size:3rem">🌙</div><h2>T\'as tout vu&nbsp;!</h2><p>' + (S.semaine ? "Plus rien à swiper pour la semaine prochaine dans ton rayon de " + rayon + " km." : "Plus aucune sortie cette semaine dans ton rayon de " + rayon + " km.") + '</p>' +
        (S.semaine ? '<button class="btn-secondary" data-fin="retour">← Revenir à cette semaine</button>' : '<button class="btn-primary" data-fin="suivante">Voir la semaine prochaine →</button>') +
        (rayon < 50 ? '<button class="btn-secondary" data-fin="elargir">Élargir à ' + Math.min(50, rayon + 15) + ' km</button>' : "") +
        (budgetUser().max !== Infinity ? '<button class="btn-secondary" data-fin="budget">Élargir mon budget</button>' : "") + '</div>';
      $$("[data-fin]", deck).forEach(function (b) {
        b.onclick = function () {
          var a = b.dataset.fin;
          if (a === "suivante") { S.semaine = 1; }
          if (a === "retour") { S.semaine = 0; }
          if (a === "budget") { var i = BUDGETS.indexOf(budgetUser()); S.user.budget = BUDGETS[Math.min(3, i + 1)].id; toast("Budget : " + budgetUser().nom); }
          if (a === "elargir") { S.user.rayon = Math.min(50, rayon + 15); toast("Rayon élargi à " + S.user.rayon + " km"); }
          sauver(); rendreDeck();
        };
      });
      return;
    }
    cartes.forEach(function (x) { RAISONS[x.e.id] = x.raison; });
    cartes.slice(0, 3).reverse().forEach(function (x, i, arr) {
      var pos = arr.length - 1 - i, el = carteHTML(x, pos);
      deck.appendChild(el);
      if (pos === 0) activerDrag(el, x.e.id);
    });
    annoncer("Carte : " + cartes[0].e.titre + ", " + libDate(cartes[0].e));
  }
  function carteHTML(x, pos) {
    var e = x.e, c = CATS[e.categorie] || CATS.decouverte, p = libPrix(e);
    var el = document.createElement("article");
    el.className = "carte-evt" + (pos === 1 ? " derriere" : pos === 2 ? " derriere2" : "");
    el.dataset.id = e.id; el.tabIndex = pos === 0 ? 0 : -1;
    el.setAttribute("aria-label", e.titre + ". " + accroche(e) + " " + libDate(e) + ", " + e.lieu.nom + ", " + (p.gratuit ? "gratuit" : p.txt) + ". Appuie pour les détails.");
    el.innerHTML =
      '<div class="tampon oui">J\'Y VAIS</div><div class="tampon non">BOF</div>' +
      '<div class="carte-visuel" style="background:' + degrade(e) + '">' + imageHTML(e, "carte-photo") +
      '<span class="prix-badge' + (p.gratuit ? " gratuit" : "") + '">' + esc(p.txt) + '</span><span class="carte-emoji" aria-hidden="true">' + c.emoji + '</span></div>' +
      '<div class="carte-corps mini"><h2 class="carte-titre">' + esc(e.titre) + '</h2>' +
      '<p class="carte-accroche">' + esc(accroche(e)) + '</p>' +
      '<div class="carte-ligne"><strong>' + esc(libDate(e)) + '</strong><span class="sep">·</span>' + fmtDist(distanceDe(e)) + '</div></div>';
    return el;
  }
  var ACCROCHES = {
    concert: "Un live à vivre en vrai, pas sur ton téléphone !", soiree: "La soirée parfaite pour décompresser entre potes.",
    theatre: "Installe-toi confortablement et laisse-toi embarquer.", sport: "Viens vibrer et encourager au bord du terrain !",
    expo: "Une parenthèse culturelle pour en prendre plein les yeux.", marche: "Flâne, goûte et repars avec de bonnes trouvailles.",
    festival: "L'ambiance festive à ne pas rater cette semaine.", cinema: "Un grand écran, une salle noire : la magie du cinéma.",
    famille: "Un vrai bon moment à partager avec les enfants.", decouverte: "Découvre Aix sous un nouveau jour."
  };
  function accroche(e) { return e.accroche || ACCROCHES[e.categorie] || ACCROCHES.decouverte; }
  // Note de DÉMONSTRATION (prototype) : stable par lieu, entre 3,8 et 4,9. Ce ne sont PAS de vraies notes Google.
  function noteDemo(e) { return Math.round((3.8 + hash(e.lieu.nom + "note") * 1.1) * 10) / 10; }
  function etoilesHTML(n) {
    var h = ""; for (var i = 1; i <= 5; i++) { var r = Math.max(0, Math.min(1, n - i + 1)); h += '<span class="etoile" style="--r:' + Math.round(r * 100) + '%">★</span>'; }
    return '<span class="etoiles" aria-hidden="true">' + h + "</span>";
  }
  function noteHTML(e, grand) {
    var n = noteDemo(e), txt = n.toFixed(1).replace(".", ",");
    return '<span class="note' + (grand ? " grande" : "") + '" aria-label="Note de démonstration ' + txt + ' sur 5">' + etoilesHTML(n) + '<b>' + txt + '</b><small>note de démo</small></span>';
  }
  function imageHTML(e, cls) { // vraie photo si disponible, sinon illustration unique dessinée par code
    if (!e.image) return window.ONFQ_ILLUS ? window.ONFQ_ILLUS(e, CATS).replace('class="illus"', 'class="illus ' + cls + '"') : "";
    return '<img class="' + cls + '" src="' + esc(e.image) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">';
  }
  function creditHTML(e) {
    if (!e.image || !e.credit) return "";
    return '<p class="credit-photo">📷 Photo : ' + (e.credit_lien ? '<a href="' + esc(e.credit_lien) + '" target="_blank" rel="noopener">' + esc(e.credit) + '</a>' : esc(e.credit)) + '</p>';
  }
  function lieuPrecis(e) { return !/Plusieurs lieux|Centre-ville|À regarder/i.test(e.lieu.nom); }
  function urlAvis(e) { var ville = /\d{5}\s+([^,]+)$/.exec(e.lieu.adresse); return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(e.lieu.nom.replace(/\s*\(.*\)$/, "") + ", " + (ville ? ville[1] : "Aix-en-Provence")); }
  function activerDrag(el, id) {
    var x0 = 0, y0 = 0, dx = 0, dy = 0, actif = false, bouge = false;
    var tOui = $(".tampon.oui", el), tNon = $(".tampon.non", el);
    el.addEventListener("pointerdown", function (ev) { if (ev.target.closest("[data-avis]")) return; actif = true; bouge = false; x0 = ev.clientX; y0 = ev.clientY; dx = dy = 0; el.style.transition = "none"; try { el.setPointerCapture(ev.pointerId); } catch (e) {} });
    el.addEventListener("pointermove", function (ev) {
      if (!actif) return; dx = ev.clientX - x0; dy = ev.clientY - y0;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) bouge = true;
      el.style.transform = "translate(" + dx + "px," + dy * .3 + "px) rotate(" + dx / 16 + "deg)";
      tOui.style.opacity = Math.max(0, Math.min(1, dx / 90)); tNon.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    });
    function fin() {
      if (!actif) return; actif = false; el.style.transition = "";
      if (dx > 100) swiper("oui", id); else if (dx < -100) swiper("non", id);
      else { el.style.transform = ""; tOui.style.opacity = 0; tNon.style.opacity = 0; if (!bouge) ouvrirFiche(id); }
    }
    el.addEventListener("pointerup", fin); el.addEventListener("pointercancel", fin);
    el.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); ouvrirFiche(id); } });
  }
  function swiper(choix, id) {
    var top = $("#deck .carte-evt:last-child");
    if (!id && top) id = top.dataset.id;
    if (!id) return;
    if (bloque()) { var t = $('#deck .carte-evt[data-id="' + id + '"]'); if (t) t.style.transform = ""; afficherPaywall(); return; }
    var el = $('#deck .carte-evt[data-id="' + id + '"]');
    if (el) { el.style.transition = "transform .32s ease, opacity .32s ease"; el.style.transform = "translate(" + (choix === "oui" ? 140 : -140) + "vw, -30px) rotate(" + (choix === "oui" ? 30 : -30) + "deg)"; el.style.opacity = "0"; }
    S.swipes[id] = { choix: choix, date: Date.now() }; historique.push(id); sauver(); majBadge();
    var e = parId(id);
    setTimeout(rendreDeck, el ? 260 : 0);
    if (!estPlus() && config().paywallActif) {
      var r = restants();
      if (r === 0) { setTimeout(afficherPaywall, 450); return; }
      if (r <= 3) toast(r + " swipe" + (r > 1 ? "s" : "") + " gratuit" + (r > 1 ? "s" : "") + " restant" + (r > 1 ? "s" : "") + " cette semaine");
    }
    if (choix === "oui") apresLike(e);
  }
  function texteInvitation(e) {
    var url = location.protocol.indexOf("http") === 0 ? " " + location.href.split("#")[0] + "#e=" + encodeURIComponent(e.id) : "";
    return "Hey ! Ça vous dit " + e.titre + " ? 📅 " + libDate(e) + " 📍 " + e.lieu.nom + (libPrix(e).gratuit ? " (gratuit !)" : "") + ". On y va ? 🙌" + url;
  }
  function envoyerSms(e) {
    var corps = encodeURIComponent(texteInvitation(e));
    if (estIOS || estMac) { location.href = "sms:&body=" + corps; return; }          // iPhone, iPad, Mac (app Messages)
    if (estAndroid) { location.href = "sms:?body=" + corps; return; }                // Android
    // PC Windows/Linux : pas d'app SMS fiable → partage du système, sinon copie du message
    if (navigator.share) { navigator.share({ text: texteInvitation(e) }).catch(function () {}); return; }
    var t = texteInvitation(e);
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast("💬 Message copié : colle-le dans WhatsApp, Messenger…"); }, function () { prompt("Copie ce message :", t); });
    else prompt("Copie ce message :", t);
  }
  function apresLike(e) {
    var dejaNotifs = S.prefs.notifs && "Notification" in window && Notification.permission === "granted";
    toast("♥ Ajouté à Mes sorties" + (dejaNotifs ? " · rappel 48 h avant" : ""));
    if (S.prefs.lecteur) return;
    setTimeout(function () {
      modal('<h2>♥ ' + esc(e.titre) + '</h2><p>C\'est dans <strong>Mes sorties</strong>. On l\'ajoute aussi à ton agenda&nbsp;?</p><div class="boutons">' +
        '<button class="btn-primary" id="m-agenda">📆 Ajouter à mon agenda</button>' +
        '<button class="btn-secondary" id="m-sms">' + (estIOS || estMac || estAndroid ? "💬 Prévenir mes potes par SMS" : "💬 Inviter mes potes") + '</button>' +
        (dejaNotifs ? "" : '<button class="btn-secondary" id="m-rappel">🔔 Me rappeler 48 h avant</button>') +
        '<button class="btn-ghost" data-fermer>Plus tard</button></div>');
      $("#m-agenda").onclick = function () { telechargerIcs(e); fermerModal(); };
      $("#m-sms").onclick = function () { fermerModal(); envoyerSms(e); };
      var r = $("#m-rappel");
      if (r) r.onclick = function () {
        if (estIOS && !estInstalle) { fermerModal(); guideInstallation(); return; }
        demanderNotifs(function (ok) { fermerModal(); toast(ok ? "🔔 Rappel programmé 48 h avant" : "Notifications refusées : tu pourras les activer dans Profil"); verifierRappels(); });
      };
    }, 380);
  }
  function afficherPaywall(motif) {
    var c = config(), ouverture = motif === "ouverture"; $("#toast").hidden = true;
    modal('<div class="paywall"><div class="paywall-logo">OnFaitQuoi<span>+</span></div>' +
      (ouverture
        ? '<h2>Salut ! Prêt·e à sortir&nbsp;? ✨</h2><p>Avec la formule gratuite, tu as <strong>' + c.limiteSwipes + ' swipes par semaine</strong> (encore ' + restants() + ' cette semaine). Passe à la vitesse supérieure&nbsp;:</p>'
        : '<h2>Swipe sans limite ✨</h2><p>Tu as utilisé tes <strong>' + c.limiteSwipes + ' swipes gratuits</strong> de la semaine.</p>') +
      '<ul class="avantages"><li>♾️ <strong>Swipes illimités</strong>, toute la semaine</li><li>🎯 <strong>Ciblage intelligent</strong> : un algorithme apprend tes goûts, tes horaires et ton budget pour te proposer des sorties moins génériques</li><li>💜 Tu soutiens un projet local et indépendant</li></ul>' +
      '<p class="prix-plus">' + esc(c.prixPlus) + '<small>Sans engagement</small></p>' +
      '<div class="boutons"><button class="btn-primary btn-plus" id="pw-ok">Passer à OnFaitQuoi+</button><button class="btn-ghost" data-fermer>' + (ouverture ? "Continuer gratuitement" : "Plus tard (retour lundi)") + '</button></div>' +
      '<p class="pw-note">Version de démonstration : aucun paiement n\'est demandé ni enregistré.</p></div>');
    $("#pw-ok").onclick = function () { S.plus = { depuis: Date.now() }; sauver(); fermerModal(); rendreDeck(); toast("✨ Bienvenue dans OnFaitQuoi+ ! Swipes illimités et ciblage intelligent activés."); };
  }
  function annuler() {
    var id = historique.pop(); if (!id) return; delete S.swipes[id]; sauver(); majBadge(); rendreDeck();
  }

  /* ================= Mes sorties ================= */
  function majBadge() { var n = Object.keys(S.swipes).filter(function (id) { return S.swipes[id].choix === "oui" && parId(id); }).length; var b = $("#badge-sorties"); b.textContent = n; b.hidden = n === 0; }
  function itemHTML(e, actions) {
    var c = CATS[e.categorie] || CATS.decouverte, p = libPrix(e);
    return '<div class="item"><button class="item-visuel" style="background:' + degrade(e) + ';border:0" data-ouvrir="' + e.id + '" aria-label="Détails de ' + esc(e.titre) + '">' + c.emoji + imageHTML(e, "vignette-photo") + '</button>' +
      '<div class="item-texte"><h3>' + esc(e.titre) + '</h3><p>' + esc(libDate(e)) + '</p><p>📍 ' + esc(e.lieu.nom) + ' · ' + (p.gratuit ? "<b class='ok'>Gratuit</b>" : esc(p.txt)) + '</p></div>' +
      '<div class="item-actions">' + actions + '</div></div>';
  }
  function rendreSorties() {
    var ids = Object.keys(S.swipes).filter(function (id) { return S.swipes[id].choix === "oui"; });
    var ev = ids.map(parId).filter(Boolean).sort(function (a, b) { return new Date(a.debut) - new Date(b.debut); });
    var aVenir = ev.filter(function (e) { return new Date(e.fin || e.debut) >= Date.now(); }), passes = ev.filter(function (e) { return new Date(e.fin || e.debut) < Date.now(); });
    var L = $("#liste-sorties");
    if (!ev.length) { L.innerHTML = '<div class="vide"><div style="font-size:2.6rem">💜</div>Rien pour l\'instant.<br>Swipe à droite les sorties qui te tentent, elles arriveront ici.</div>'; return; }
    var act = function (e) { return '<button class="mini-btn" data-ics="' + e.id + '" aria-label="Ajouter à l\'agenda">📆</button><button class="mini-btn" data-retirer="' + e.id + '" aria-label="Retirer">✕</button>'; };
    L.innerHTML = (aVenir.length ? '<p class="groupe-titre">À venir</p>' + aVenir.map(function (e) { return itemHTML(e, act(e)); }).join("") : "") +
      (passes.length ? '<p class="groupe-titre">Passées</p>' + passes.map(function (e) { return itemHTML(e, act(e)); }).join("") : "");
    $$("[data-ouvrir]", L).forEach(function (b) { b.onclick = function () { ouvrirFiche(b.dataset.ouvrir); }; });
    $$("[data-ics]", L).forEach(function (b) { b.onclick = function () { telechargerIcs(parId(b.dataset.ics)); }; });
    $$("[data-retirer]", L).forEach(function (b) { b.onclick = function () { delete S.swipes[b.dataset.retirer]; sauver(); majBadge(); rendreSorties(); toast("Retiré de Mes sorties"); }; });
  }

  /* ================= Carte (Google Maps intégrée, sans clé) ================= */
  var map = null; // conservé pour compatibilité avec le profil
  function requeteLieu(e) { return /\d/.test(e.lieu.adresse) ? e.lieu.nom + ", " + e.lieu.adresse : e.lieu.lat + "," + e.lieu.lon; }
  function urlEmbed(q, zoom) { return "https://maps.google.com/maps?q=" + encodeURIComponent(q) + "&z=" + (zoom || 15) + "&hl=fr&output=embed"; }
  function urlGoogle(q) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); }
  function centrerCarte(q, titre, zoom) {
    $("#gmap").src = urlEmbed(q, zoom);
    $("#carte-ouvrir").href = urlGoogle(q);
    $("#carte-titre").textContent = titre;
  }
  function rendreCarte() {
    var c = centre(), fen = fenetre(0), fen2 = fenetre(1);
    var ev = tousEvenements().filter(function (e) { return visible(e) && (dansFenetre(e, fen) || dansFenetre(e, fen2)); })
      .sort(function (a, b) { return distanceDe(a) - distanceDe(b); });
    centrerCarte(c.lat + "," + c.lon, "📍 Ta zone · " + ev.length + " sorties autour", 13);
    var L = $("#carte-liste");
    L.innerHTML = ev.map(function (e) {
      var k = CATS[e.categorie] || CATS.decouverte;
      return '<div class="carte-item" data-id="' + e.id + '"><button class="carte-item-pin" style="background:' + degrade(e) + '" data-centrer="' + e.id + '" aria-label="Voir ' + esc(e.titre) + ' sur la carte">' + k.emoji + '</button>' +
        '<button class="carte-item-texte" data-centrer="' + e.id + '"><strong>' + esc(e.titre) + '</strong><small>' + esc(libDate(e)) + '</small><small>📍 ' + esc(e.lieu.nom) + ' · ' + fmtDist(distanceDe(e)) + '</small></button>' +
        '<button class="mini-btn" data-fiche="' + e.id + '" aria-label="Fiche de ' + esc(e.titre) + '">Voir</button></div>';
    }).join("") || '<div class="vide">Aucune sortie dans ta zone pour le moment.</div>';
    $$("[data-centrer]", L).forEach(function (b) {
      b.onclick = function () {
        var e = parId(b.dataset.centrer);
        $$(".carte-item", L).forEach(function (x) { x.classList.toggle("actif", x.dataset.id === e.id); });
        centrerCarte(requeteLieu(e), (CATS[e.categorie] || CATS.decouverte).emoji + " " + e.titre, 16);
        $(".gmap-wrap").scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
    });
    $$("[data-fiche]", L).forEach(function (b) { b.onclick = function () { ouvrirFiche(b.dataset.fiche); }; });
  }

  /* ================= Profil ================= */
  function rendreProfil() {
    var u = S.user, nbOui = Object.keys(S.swipes).filter(function (k) { return S.swipes[k].choix === "oui"; }).length, nbNon = Object.keys(S.swipes).length - nbOui;
    var P = $("#profil");
    P.innerHTML =
      '<div class="bloc"><div class="user-tete"><div class="avatar">' + (u.fournisseur === "apple" ? "" : "G") + '</div><div><h2>Connecté avec ' + (u.fournisseur === "apple" ? "Apple" : "Google") + '</h2><p>Mode démo : données sur cet appareil</p></div></div>' +
      '<div class="stats"><div class="stat"><b>' + nbOui + '</b><small>gardées</small></div><div class="stat"><b>' + nbNon + '</b><small>passées</small></div><div class="stat"><b>' + u.rayon + '</b><small>km</small></div></div></div>' +

      '<div class="bloc"><h2>Ma tranche d\'âge</h2><div class="chips" id="p-age">' + AGES.map(function (a) { return '<button class="chip" role="radio" aria-checked="' + (u.age === a) + '" data-age="' + a + '">' + a + '</button>'; }).join("") + '</div></div>' +

      '<div class="bloc"><h2>Mon budget</h2><p>Par sortie. Les événements au-dessus sont masqués ; ceux dont le prix n\'est pas connu passent après.</p><div class="chips" id="p-budget" role="radiogroup" aria-label="Budget">' +
        BUDGETS.map(function (b) { return '<button class="chip" role="radio" aria-checked="' + (budgetUser().id === b.id) + '" data-budget="' + b.id + '">' + b.nom + '</button>'; }).join("") + '</div></div>' +

      '<div class="bloc"><h2>Mes centres d\'intérêt</h2><div class="chips" id="p-int">' + Object.keys(CATS).map(function (k) { return '<button class="chip" aria-pressed="' + ((u.interets || []).indexOf(k) >= 0) + '" data-int="' + k + '">' + CATS[k].emoji + " " + CATS[k].nom + '</button>'; }).join("") + '</div></div>' +

      '<div class="bloc"><h2>Ma zone</h2><p>Centrée sur : <strong id="p-centre-nom">' + esc(u.centreNom || "Aix-en-Provence (centre)") + '</strong></p>' +
      '<button class="btn-secondary btn-petit" id="p-gps">📍 Utiliser ma position</button><p id="p-gps-etat"></p>' +
      '<label class="slider-label" for="p-commune">Ou choisis une commune</label><select id="p-commune" class="select-commune"></select>' +
      '<label class="slider-label" for="p-rayon">Rayon : <strong id="p-rayon-val">' + u.rayon + ' km</strong></label><input type="range" id="p-rayon" min="5" max="50" step="5" value="' + u.rayon + '"></div>' +

      '<div class="bloc"><h2>Notifications</h2><label class="toggle"><span>Rappel 48 h avant mes sorties</span><input type="checkbox" id="p-notifs"' + (S.prefs.notifs ? " checked" : "") + '></label>' +
      '<button class="btn-secondary btn-petit" id="p-test-notif">Tester une notification</button>' +
      '<button class="btn-secondary btn-petit" id="p-installer">📲 Ajouter à l\'écran d\'accueil</button></div>' +

      '<div class="bloc"><h2>Accessibilité</h2><label class="toggle"><span>Gros textes</span><input type="checkbox" id="p-gros"' + (S.prefs.grosTextes ? " checked" : "") + '></label>' +
      '<label class="toggle"><span>Mode lecteur d\'écran (moins d\'animations, annonces vocales)</span><input type="checkbox" id="p-lecteur"' + (S.prefs.lecteur ? " checked" : "") + '></label></div>' +

      '<div class="bloc"><h2>Abonnement</h2>' + (estPlus()
        ? '<p>✨ Tu es membre <strong>OnFaitQuoi+</strong> depuis le ' + fCourt.format(new Date(S.plus.depuis)) + '  : swipes illimités et ciblage intelligent' + (profilAppris().n < 2 ? " (il s\'affine après 2 likes)" : " actif") + '.</p><button class="btn-ghost btn-petit" id="p-plus-stop">Résilier (démo)</button>'
        : '<p>Formule gratuite : <strong>' + restants() + ' swipe' + (restants() > 1 ? "s" : "") + ' restant' + (restants() > 1 ? "s" : "") + '</strong> sur ' + config().limiteSwipes + ' cette semaine.</p><button class="btn-primary btn-plus btn-petit" id="p-plus">✨ Découvrir OnFaitQuoi+</button>') + '</div>' +

      '<div class="bloc"><h2>Participer</h2><button class="btn-secondary" id="p-proposer">➕ Proposer un événement</button></div>' +

      '<div class="bloc"><h2>Mes données</h2><p>Aucun traceur, aucune pub. Tes choix restent dans ce navigateur.</p>' +
      '<button class="btn-secondary btn-petit" id="p-export">⬇️ Télécharger mes données</button>' +
      '<button class="btn-secondary btn-petit" id="p-histo">↺ Effacer mon historique de swipes</button>' +
      '<button class="btn-danger btn-petit" id="p-suppr">Supprimer mon compte</button></div>' +

      '<div class="bloc"><h2>À propos</h2><p>OnFaitQuoi? — les sorties de la semaine autour d\'Aix-en-Provence. Événements collectés le ' + fCourt.format(new Date(DONNEES.mis_a_jour_le)) + ' depuis l\'agenda de l\'Office de Tourisme et les salles (liens sur chaque fiche). Carte © OpenStreetMap.</p>' +
      '<button class="btn-ghost btn-petit" id="p-admin">🔐 Espace admin</button></div>';

    $$("#p-budget .chip").forEach(function (b) { b.onclick = function () { u.budget = b.dataset.budget; sauver(); $$("#p-budget .chip").forEach(function (x) { x.setAttribute("aria-checked", x === b); }); toast("Budget : " + budgetUser().nom); }; });
    $$("#p-age .chip").forEach(function (b) { b.onclick = function () { u.age = b.dataset.age; sauver(); rendreProfil(); toast("Âge mis à jour"); }; });
    $$("#p-int .chip").forEach(function (b) {
      b.onclick = function () {
        var k = b.dataset.int, i = u.interets.indexOf(k);
        if (i >= 0) { if (u.interets.length === 1) { toast("Garde au moins un centre d'intérêt"); return; } u.interets.splice(i, 1); } else u.interets.push(k);
        sauver(); b.setAttribute("aria-pressed", i < 0);
      };
    });
    var selP = $("#p-commune"); remplirCommunes(selP, u.centreNom || COMMUNES[0][0]);
    if (!COMMUNES.some(function (c) { return c[0] === u.centreNom; })) selP.insertAdjacentHTML("afterbegin", '<option value="" selected>— ' + esc(u.centreNom || "Aix-en-Provence (centre)") + " —</option>");
    selP.onchange = function () { if (selP.value === "") return; var c = communeVers(selP.value); u.centre = c.centre; u.centreNom = c.nom; S.semaine = 0; sauver(); rendreProfil(); toast("Zone centrée sur " + c.nom); };
    $("#p-gps").onclick = function () {
      localiser($("#p-gps-etat"), function (res) {
        if (!res) return;
        u.centre = res.centre; u.centreNom = res.nom; S.semaine = 0; sauver();
        rendreProfil(); // met à jour le nom de la zone ET la liste des communes
        $("#p-gps-etat").textContent = "📍 Position trouvée : ta zone est maintenant centrée sur toi.";
        toast("📍 Zone centrée sur ta position");
      });
    };
    var r = $("#p-rayon"); r.oninput = function () { $("#p-rayon-val").textContent = r.value + " km"; }; r.onchange = function () { u.rayon = +r.value; sauver(); toast("Rayon : " + u.rayon + " km"); };
    $("#p-notifs").onchange = function (ev) {
      if (ev.target.checked) {
        if (estIOS && !estInstalle) { ev.target.checked = false; guideInstallation(); return; }
        demanderNotifs(function (ok) { ev.target.checked = ok; toast(ok ? "🔔 Rappels activés" : "Notifications refusées par le navigateur"); verifierRappels(); });
      } else { S.prefs.notifs = false; sauver(); }
    };
    $("#p-test-notif").onclick = function () {
      if (estIOS && !estInstalle) { guideInstallation(); return; }
      var go = function () { if (!notifier("⏰ Dans 48 h : ta prochaine sortie", "Voilà à quoi ressemblera ton rappel OnFaitQuoi?", "test")) toast("Notifications indisponibles sur ce navigateur"); };
      if ("Notification" in window && Notification.permission !== "granted") demanderNotifs(function (ok) { if (ok) go(); else toast("Notifications refusées"); }); else go();
    };
    $("#p-installer").onclick = guideInstallation;
    $("#p-gros").onchange = function (ev) { S.prefs.grosTextes = ev.target.checked; sauver(); appliquerPrefs(); };
    $("#p-lecteur").onchange = function (ev) { S.prefs.lecteur = ev.target.checked; sauver(); appliquerPrefs(); toast(ev.target.checked ? "Mode lecteur d'écran activé" : "Mode lecteur d'écran désactivé"); };
    if ($("#p-plus")) $("#p-plus").onclick = afficherPaywall;
    if ($("#p-plus-stop")) $("#p-plus-stop").onclick = function () { S.plus = null; sauver(); rendreProfil(); toast("Abonnement résilié"); };
    $("#p-proposer").onclick = function () { afficher("proposer"); };
    $("#p-export").onclick = function () {
      var blob = new Blob([JSON.stringify({ exporte_le: new Date().toISOString(), profil: S.user, swipes: S.swipes, propositions: S.propositions, preferences: S.prefs }, null, 2)], { type: "application/json" });
      var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "mes-donnees-onfaitquoi.json"; document.body.appendChild(a); a.click(); a.remove();
      toast("⬇️ Données téléchargées");
    };
    $("#p-histo").onclick = function () {
      modal('<h2>Effacer ton historique&nbsp;?</h2><p>Tes swipes et Mes sorties seront remis à zéro. Les recommandations repartiront de ton profil.</p><div class="boutons"><button class="btn-danger" id="ok-histo">Effacer</button><button class="btn-ghost" data-fermer>Annuler</button></div>');
      $("#ok-histo").onclick = function () { S.swipes = {}; S.notifies = {}; historique = []; sauver(); fermerModal(); majBadge(); rendreProfil(); toast("Historique effacé"); };
    };
    $("#p-suppr").onclick = function () {
      modal('<h2>Supprimer ton compte&nbsp;?</h2><p>Toutes tes données seront effacées de cet appareil. C\'est définitif.</p><div class="boutons"><button class="btn-danger" id="ok-suppr">Supprimer définitivement</button><button class="btn-ghost" data-fermer>Annuler</button></div>');
      $("#ok-suppr").onclick = function () { try { localStorage.removeItem(CLE); } catch (e) {} S = JSON.parse(JSON.stringify(etatDefaut)); fermerModal(); location.hash = ""; initOnboarding(); };
    };
    $("#p-admin").onclick = function () {
      modal('<h2>🔐 Espace admin</h2><p>Réservé au créateur du site. (Démo : code <strong>' + PIN_ADMIN + '</strong>)</p><form class="form" id="f-pin"><label>Code<input id="pin" inputmode="numeric" autocomplete="off" required></label><div class="boutons"><button class="btn-primary" type="submit">Entrer</button><button class="btn-ghost" type="button" data-fermer>Annuler</button></div></form>');
      $("#f-pin").onsubmit = function (ev) { ev.preventDefault(); if ($("#pin").value === PIN_ADMIN) { fermerModal(); afficher("admin"); } else toast("Code incorrect"); };
    };
  }
  function appliquerPrefs() {
    document.documentElement.classList.toggle("gros-textes", !!S.prefs.grosTextes);
    document.documentElement.classList.toggle("sans-animations", !!S.prefs.lecteur || matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* ================= Proposer un événement ================= */
  function rendreProposer() {
    var F = $("#form-proposer"), demain = new Date(Date.now() + JOUR).toISOString().slice(0, 10);
    F.innerHTML =
      '<label>Titre *<input name="titre" required maxlength="90" placeholder="Ex. : Soirée DJ au Bar du Coin"></label>' +
      '<label>Catégorie *<select name="categorie" required>' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '">' + CATS[k].emoji + " " + CATS[k].nom + '</option>'; }).join("") + '</select></label>' +
      '<div class="ligne2"><label>Date *<input type="date" name="date" required value="' + demain + '"></label><label>Heure *<input type="time" name="heure" required value="20:00"></label></div>' +
      '<label>Lieu *<input name="lieu" required placeholder="Nom du bar, de la salle…"></label>' +
      '<label>Adresse *<input name="adresse" required placeholder="Rue, code postal, ville"></label>' +
      '<label class="case"><input type="checkbox" name="gratuit"> C\'est gratuit</label>' +
      '<label>Prix<input name="prix" placeholder="Ex. : 8 €"></label>' +
      '<label>Lien (billetterie, page…)<input type="url" name="lien" placeholder="https://"></label>' +
      '<label>Description *<textarea name="description" required maxlength="400" placeholder="Deux ou trois phrases pour donner envie"></textarea></label>' +
      '<label>Ton e-mail (pour te prévenir de la validation)<input type="email" name="email" placeholder="toi@exemple.fr"></label>' +
      '<button class="btn-primary" type="submit">Envoyer pour validation</button>' +
      '<button class="btn-ghost" type="button" id="prop-retour">← Retour au profil</button>';
    $("#prop-retour").onclick = function () { afficher("profil"); };
    F.onsubmit = function (ev) {
      ev.preventDefault();
      var d = new FormData(F), debut = new Date(d.get("date") + "T" + d.get("heure") + ":00");
      S.propositions.push({
        id: "prop-" + Date.now(), statut: "en_attente", recu_le: Date.now(), email: d.get("email") || "",
        titre: d.get("titre"), categorie: d.get("categorie"), tags: ["proposé"], debut: debut.toISOString(), fin: new Date(debut.getTime() + 2 * 3600e3).toISOString(),
        lieu: { nom: d.get("lieu"), adresse: d.get("adresse"), lat: CENTRE_AIX.lat, lon: CENTRE_AIX.lon },
        gratuit: d.get("gratuit") ? true : (d.get("prix") ? false : null), prix: d.get("gratuit") ? "Gratuit" : (d.get("prix") || null),
        description: d.get("description"), lien: d.get("lien") || "", source: "Proposé par un utilisateur"
      });
      sauver(); F.reset(); afficher("profil");
      modal('<h2>Merci ! 🙌</h2><p>Ta proposition est bien reçue. Elle apparaîtra dans le swipe dès qu\'elle sera validée.</p><div class="boutons"><button class="btn-primary" data-fermer>Super</button></div>');
    };
  }

  /* ================= Admin ================= */
  function geocoder(prop, cb) { // OpenStreetMap Nominatim (gratuit) ; sinon centre d'Aix
    if (!window.fetch) { cb(); return; }
    fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=fr&q=" + encodeURIComponent(prop.lieu.adresse))
      .then(function (r) { return r.json(); }).then(function (j) { if (j && j[0]) { prop.lieu.lat = +j[0].lat; prop.lieu.lon = +j[0].lon; } cb(); }).catch(function () { cb(); });
  }
  function rendreAdmin() {
    var A = $("#admin"), attente = S.propositions.filter(function (p) { return p.statut === "en_attente"; });
    var sigs = Object.keys(S.signalements).map(function (id) { return { id: id, s: S.signalements[id], e: parId(id) }; }).filter(function (x) { return x.e; });
    var tous = tousEvenements(), likes = {};
    Object.keys(S.swipes).forEach(function (id) { if (S.swipes[id].choix === "oui") likes[id] = 1; });
    var top = tous.map(function (e) { return { e: e, v: Math.round(popularite(e) * 40) + (likes[e.id] ? 1 : 0) }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 5);
    var sources = {}; tous.forEach(function (e) { var s = e.source || "?"; sources[s] = (sources[s] || 0) + 1; });
    A.innerHTML =
      '<div class="profil">' +
      '<div class="bloc"><h2>📊 Statistiques</h2><div class="stats"><div class="stat"><b>1</b><small>utilisateur (démo)</small></div><div class="stat"><b>' + tous.length + '</b><small>événements</small></div><div class="stat"><b>' + attente.length + '</b><small>à valider</small></div></div>' +
      '<p>Mise à jour des événements : ' + fCourt.format(new Date(DONNEES.mis_a_jour_le)) + ' · prochaine collecte prévue mercredi.</p></div>' +

      '<div class="bloc"><h2>📝 Propositions à valider</h2>' + (attente.length ? attente.map(function (p) {
        return itemHTML(p, '<button class="mini-btn ok" data-valider="' + p.id + '" aria-label="Valider">✓</button><button class="mini-btn ko" data-refuser="' + p.id + '" aria-label="Refuser">✕</button>') + '<p>' + esc(p.description) + (p.email ? " · contact : " + esc(p.email) : "") + '</p>';
      }).join("") : "<p>Aucune proposition en attente.</p>") + '</div>' +

      '<div class="bloc"><h2>⚠️ Signalements</h2>' + (sigs.length ? '<table class="tableau"><tr><th>Événement</th><th>Nb</th><th>Motifs</th><th></th></tr>' + sigs.map(function (x) {
        return '<tr><td>' + esc(x.e.titre) + (S.masques[x.id] ? ' <b class="ko">(masqué)</b>' : "") + '</td><td>' + x.s.n + '/3</td><td>' + esc(x.s.motifs.join(", ")) + '</td><td>' +
          (S.masques[x.id] ? '<button class="mini-btn" data-retablir="' + x.id + '">Rétablir</button>' : '<button class="mini-btn" data-masquer="' + x.id + '">Masquer</button>') + '</td></tr>';
      }).join("") + '</table>' : "<p>Aucun signalement.</p>") + '<p>Un événement est masqué automatiquement à 3 signalements (un e-mail sera envoyé à l\'admin dans la version complète).</p></div>' +

      '<div class="bloc"><h2>🔥 Les plus likés</h2><table class="tableau"><tr><th>Événement</th><th>Likes</th></tr>' + top.map(function (x) { return '<tr><td>' + esc(x.e.titre) + '</td><td>' + x.v + '</td></tr>'; }).join("") + '</table><p>Popularité simulée pour la démo (il n\'y a pas encore d\'autres utilisateurs).</p></div>' +

      '<div class="bloc"><h2>✨ OnFaitQuoi+</h2><form class="form" id="f-plus">' +
        '<label class="toggle"><span>Activer la limite de swipes</span><input type="checkbox" name="actif"' + (config().paywallActif ? " checked" : "") + '></label>' +
        '<label>Swipes gratuits par semaine<input type="number" name="limite" min="1" max="500" value="' + config().limiteSwipes + '"></label>' +
        '<label>Prix affiché<input name="prix" value="' + esc(config().prixPlus) + '"></label>' +
        '<button class="btn-primary btn-petit" type="submit">Enregistrer</button></form>' +
        '<p>Sur cet appareil : ' + swipesSemaine() + ' swipe(s) cette semaine · ' + (estPlus() ? "abonné ✨" : "formule gratuite") + '</p>' +
        '<button class="btn-secondary btn-petit" id="a-reset-compteur">Remettre mon compteur à zéro</button>' +
        '<p>ℹ️ Sans base de données, ces réglages ne valent que pour cet appareil. Pour les changer pour tout le monde, demande à Claude de modifier <code>config.js</code> (actuellement : ' + ((window.ONFQ_CONFIG || {}).limiteSwipes || 10) + ' swipes).</p></div>' +

      '<div class="bloc"><h2>🛰️ État des sources</h2><table class="tableau"><tr><th>Source</th><th>Événements</th><th></th></tr>' + Object.keys(sources).map(function (s) { return '<tr><td>' + esc(s) + '</td><td>' + sources[s] + '</td><td class="ok">●</td></tr>'; }).join("") + '</table></div>' +

      '<button class="btn-ghost" id="admin-sortir">← Quitter l\'espace admin</button></div>';

    $$("[data-valider]", A).forEach(function (b) {
      b.onclick = function () {
        var p = S.propositions.filter(function (x) { return x.id === b.dataset.valider; })[0]; b.disabled = true;
        geocoder(p, function () { p.statut = "valide"; var copie = JSON.parse(JSON.stringify(p)); delete copie.statut; delete copie.email; S.ajoutes.push(copie); sauver(); rendreAdmin(); toast("✓ Publié dans le swipe"); });
      };
    });
    $$("[data-refuser]", A).forEach(function (b) { b.onclick = function () { S.propositions.filter(function (x) { return x.id === b.dataset.refuser; })[0].statut = "refuse"; sauver(); rendreAdmin(); toast("Proposition refusée"); }; });
    $$("[data-retablir]", A).forEach(function (b) { b.onclick = function () { delete S.masques[b.dataset.retablir]; delete S.signalements[b.dataset.retablir]; sauver(); rendreAdmin(); toast("Événement rétabli"); }; });
    $$("[data-masquer]", A).forEach(function (b) { b.onclick = function () { S.masques[b.dataset.masquer] = true; sauver(); rendreAdmin(); toast("Événement masqué"); }; });
    $("#f-plus").onsubmit = function (ev) {
      ev.preventDefault(); var d = new FormData(ev.target), n = parseInt(d.get("limite"), 10);
      if (!(n >= 1)) { toast("Entre un nombre de swipes valide"); return; }
      S.adminConfig = { paywallActif: !!d.get("actif"), limiteSwipes: n, prixPlus: d.get("prix") || "2,99 € / mois" }; sauver(); rendreAdmin(); toast("Réglages OnFaitQuoi+ enregistrés");
    };
    $("#a-reset-compteur").onclick = function () { var lundi = debutSemaine(); Object.keys(S.swipes).forEach(function (k) { if (S.swipes[k].date >= lundi) S.swipes[k].date = lundi - 1; }); S.plus = null; sauver(); rendreAdmin(); toast("Compteur remis à zéro"); };
    $("#admin-sortir").onclick = function () { afficher("profil"); };
  }

  /* ================= Navigation ================= */
  var vueActive = "swipe";
  function afficher(v) {
    vueActive = v;
    $$(".vue").forEach(function (s) { s.hidden = s.id !== "vue-" + v; });
    $$(".tabbar button").forEach(function (b) { b.classList.toggle("actif", b.dataset.vue === v || (v === "proposer" || v === "admin") && b.dataset.vue === "profil"); });
    if (v === "swipe") rendreDeck();
    if (v === "sorties") rendreSorties();
    if (v === "carte") rendreCarte();
    if (v === "profil") rendreProfil();
    if (v === "proposer") rendreProposer();
    if (v === "admin") rendreAdmin();
  }

  function paywallDuJour() {
    var c = config(), jour = new Date().toDateString();
    if (!c.paywallActif || estPlus() || S.paywallJour === jour) return;
    S.paywallJour = jour; sauver();
    setTimeout(function () { if ($("#modal").hidden && $("#sheet").hidden) afficherPaywall("ouverture"); }, 900);
  }
  function demarrerApp(auLancement) {
    $("#onboarding").hidden = true; $("#app").hidden = false;
    appliquerPrefs(); majBadge(); majBoutonInstall();
    $$(".tabbar button").forEach(function (b) { b.onclick = function () { afficher(b.dataset.vue); }; });
    $("#btn-non").onclick = function () { swiper("non"); };
    $("#btn-oui").onclick = function () { swiper("oui"); };
    $("#btn-info").onclick = function () { var t = $("#deck .carte-evt:last-child"); if (t) ouvrirFiche(t.dataset.id); };
    $("#btn-installer").onclick = guideInstallation;
    afficher("swipe");
    var m = location.hash.match(/#e=([^&]+)/); if (m) ouvrirFiche(decodeURIComponent(m[1]));
    verifierRappels(); setInterval(verifierRappels, 60000);
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") { if (!$("#modal").hidden) fermerModal(); else if (!$("#sheet").hidden) fermerFiche(); return; }
    if ($("#app").hidden || vueActive !== "swipe" || !$("#sheet").hidden || !$("#modal").hidden) return;
    if (/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName)) return;
    if (ev.key === "ArrowRight") swiper("oui");
    if (ev.key === "ArrowLeft") swiper("non");
    if (ev.key === "Backspace" || (ev.key === "z" && (ev.metaKey || ev.ctrlKey))) annuler();
  });

  /* ================= Service worker (hors ligne + installation) ================= */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(function (reg) { reg.update(); }).catch(function () {});
    });
    // quand une nouvelle version du site est installée, on recharge une fois pour l'afficher
    var dejaRecharge = false, avaitControleur = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function () { if (avaitControleur && !dejaRecharge) { dejaRecharge = true; location.reload(); } });
  }

  /* ================= Lancement ================= */
  if (S.user) { demarrerApp(true); paywallDuJour(); } else initOnboarding();
})();
