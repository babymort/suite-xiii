/**
 * GUSTAVE · Agenda et mails, dans ton propre compte Google (script Google Apps Script)
 * À coller dans un projet neuf : script.google.com › Nouveau projet. GUSTAVE te guide pas à pas.
 * Ce script est à part du relais : lui voit ton agenda et tes mails, le relais non. Il n'obéit qu'à tes PC, qui ont sa clé.
 * Il lit l'agenda et y ajoute un rendez-vous, lit les mails récents, t'écrit à toi-même, et envoie un mail seulement quand tu l'as accepté dans GUSTAVE. Il n'efface rien.
 * Pour tout couper : Déployer › Gérer les déploiements › Archiver.
 * Application développée par Matthieu Lamotte.
 */
var VERSION = 1, PORTE = '@PORTE@';          // l'empreinte de la clé : la clé elle-même n'est jamais écrite ici

/** ▶️ À exécuter une fois, pour que Google demande ton autorisation. */
function installer() { CalendarApp.getDefaultCalendar().getName(); GmailApp.getInboxUnreadCount(); MailApp.getRemainingDailyQuota(); return 'C\'est bon. Reviens dans GUSTAVE.'; }

function doGet() { return ContentService.createTextOutput('GUSTAVE : ce script marche. Colle son adresse dans GUSTAVE.'); }
function doPost(e) { return ContentService.createTextOutput(demande(e && e.postData ? e.postData.contents : '')).setMimeType(ContentService.MimeType.JSON); }
function demande(t) { try { return JSON.stringify(traiter_(JSON.parse(t))); } catch (x) { return JSON.stringify({ ok: false, err: 'script', msg: String(x && x.message || x).slice(0, 200) }); } }

function bonne_(jeton) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(jeton || ''), Utilities.Charset.UTF_8).map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('') === PORTE; }
function moi_() { return Session.getEffectiveUser().getEmail(); }
function jour_(d) { return Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd'); }          // une journée entière est une date, pas une heure : le PC peut être dans un autre fuseau
function court_(t, n) { return String(t || '').slice(0, n); }

function traiter_(p) {
  if (!bonne_(p.j)) return { ok: false, err: 'cle' };
  if (p.a === 'bonjour') return { ok: true, v: VERSION, compte: moi_() };
  if (p.a === 'agenda') {
    var L = [], de = new Date(Number(p.de)), a = new Date(Math.min(Number(p.fin), Number(p.de) + 400 * 864e5));
    CalendarApp.getAllCalendars().filter(function (c) { return c.isSelected(); }).slice(0, 20).forEach(function (c) {
      c.getEvents(de, a).slice(0, 300).forEach(function (e) {
        if (String(e.getMyStatus()) === 'NO') return; var j = e.isAllDayEvent();
        L.push({ id: e.getId(), titre: court_(e.getTitle(), 200), debut: j ? jour_(e.getAllDayStartDate()) : e.getStartTime().getTime(), fin: j ? jour_(e.getAllDayEndDate()) : e.getEndTime().getTime(), journee: j, lieu: court_(e.getLocation(), 200), agenda: court_(c.getName(), 80), couleur: c.getColor() });
      });
    });
    return { ok: true, L: L.slice(0, 1500) };
  }
  if (p.a === 'ajouter') {
    var d = new Date(Number(p.debut)), f = new Date(Number(p.fin)); if (!(f > d) || !p.titre) return { ok: false, err: 'droit' };
    return { ok: true, id: CalendarApp.getDefaultCalendar().createEvent(court_(p.titre, 200), d, f, { location: court_(p.lieu, 200), description: court_(p.notes, 2000) }).getId() };
  }
  if (p.a === 'mails') { // seulement la boîte de réception, le dernier message de chaque conversation
    var q = 'in:inbox newer_than:' + Math.min(30, Math.max(1, Number(p.jours) || 7)) + 'd' + (p.tous ? '' : ' is:unread') + (p.mots ? ' ' + court_(p.mots, 100).replace(/[{}()"]/g, ' ') : '');
    return { ok: true, n: GmailApp.getInboxUnreadCount(), L: GmailApp.search(q, 0, Math.min(20, Number(p.n) || 10)).map(function (t) { var M = t.getMessages(), m = M[M.length - 1]; return { id: t.getId(), de: court_(m.getFrom(), 120), sujet: court_(t.getFirstMessageSubject(), 200), quand: m.getDate().getTime(), lu: !t.isUnread(), texte: court_(m.getPlainBody().split(/\n(?:>|Le .{5,80} a écrit|On .{5,80} wrote)/)[0].replace(/\s+/g, ' ').trim(), 1500) }; }) };
  }
  if (p.a === 'envoyer' || p.a === 'brouillon') {
    if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(String(p.vers || '')) || !p.texte) return { ok: false, err: 'droit' };          // une seule personne à la fois
    var s = court_(p.sujet, 200) || '(sans objet)', x = court_(p.texte, 20000); if (p.a === 'envoyer') GmailApp.sendEmail(p.vers, s, x); else GmailApp.createDraft(p.vers, s, x); return { ok: true };
  }
  if (p.a === 'prevenir') { MailApp.sendEmail(moi_(), court_(p.titre, 120), court_(p.texte, 2000)); return { ok: true, reste: MailApp.getRemainingDailyQuota() }; }          // à soi-même, à personne d'autre
  return { ok: false, err: 'demande' };
}
