#!/usr/bin/env python3
# GUSTAVE — l'application Android sur un vrai Android (émulateur) : elle vise le code d'un vrai GUSTAVE, à travers le vrai relais, lui parle, et se verrouille. Les écrans partent dans le journal.
#   python3 gustave/outils/essai_apk.py GUSTAVE.apk gustave/poste gustave/poste/compat
# Application développée par Matthieu Lamotte.
import os, subprocess, sys, tempfile, time
APK = sys.argv[1]; H = os.path.realpath(tempfile.mkdtemp()); VRAI = os.environ["HOME"]; os.environ["HOME"] = H; sys.path[:0] = sys.argv[2:]; sys.dont_write_bytecode = True
def adb(*a, brut=False): r = subprocess.run(["adb", *a], capture_output=True, env=dict(os.environ, HOME=VRAI)); return r.stdout if brut else (r.stdout + r.stderr).decode("utf-8", "replace").strip()
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + "Application : " + t + ("" if ok else " %r" % (d,)), flush=True); ok or rates.append(t)
def ecran(n): os.makedirs("ecrans", exist_ok=True); open("ecrans/%s.png" % n, "wb").write(adb("exec-out", "screencap", "-p", brut=True))
def attendre(f, s):
    fin = time.time() + s
    while time.time() < fin:
        x = f()
        if x: return x
        time.sleep(1)
from xiii import cerveau as C, distance as D, gustave as G, majordome as MJ, tunnel as TU, vitesse as V
G.ecrire_etat(actif="leger", ctx=8192, nom="Équilibré", etape="pret", places=1); G.notifier = lambda *a, **k: print("PC :", *a[:1]); G.pret = G.repond = lambda: True; G.guide = lambda k: True; C.moteur = lambda usage="chat": (G.API, "gustave", ""); V.conseil = lambda: False; G.regler(puissance_vue=1); os.makedirs(H + "/Documents", exist_ok=True)
REP = "Bonjour depuis le PC.\n\n- **Un** : le tunnel marche\n- **Deux** : rien ne se lit en route"
def modele(s, c, m, flux=True, **k):
    if c is MJ.CLASSER: return '{"action": "discuter"}'
    if flux:
        for i in range(10): s.d.ecran.flux(REP[:(i + 1) * len(REP) // 10]); time.sleep(.3)
    return REP
MJ.Majordome.modele = modele; TU.veiller()
print(adb("install", "-r", "-g", APK)); print(adb("shell", "dumpsys package fr.xiii.gustave | grep -m3 -E 'versionName|versionCode|targetSdk'")); adb("shell", "am", "start", "-W", "-n", "fr.xiii.gustave/.Fenetre"); time.sleep(12); ecran("1-accueil"); dire("fr.xiii.gustave" in adb("shell", "dumpsys activity activities | grep -m1 -iE 'topResumedActivity|mResumedActivity'"), "elle s'ouvre")
code = TU.relier().split("#")[1]; time.sleep(4); print("Relais :", TU.etat()); adb("shell", "am start -W -a android.intent.action.VIEW -d 'gustave://relier#%s'" % code)
T = attendre(TU.telephones, 60); dire(T and T[0].get("appli"), "le code relie le téléphone au PC, par le vrai relais", (T, TU.etat())); time.sleep(10); ecran("2-reliee")
pid = adb("shell", "pidof", "fr.xiii.gustave"); adb("forward", "tcp:9333", "localabstract:webview_devtools_remote_" + pid)
import json, urllib.request, websocket                               # la WebView d'Android ne parle que la partie « page » du protocole de mise au point
class Page:
    def __init__(s): s.w = websocket.create_connection(next(x for x in json.load(urllib.request.urlopen("http://127.0.0.1:9333/json")) if "gustave.invalid" in x["url"])["webSocketDebuggerUrl"], timeout=30, suppress_origin=True); s.n = 0
    def evaluate(s, js):
        s.n += 1; s.w.send(json.dumps({"id": s.n, "method": "Runtime.evaluate", "params": {"expression": js, "returnByValue": True, "awaitPromise": True}}))
        while (m := json.loads(s.w.recv())).get("id") != s.n: pass
        r = m["result"]
        if "exceptionDetails" in r: raise RuntimeError(str(r["exceptionDetails"])[:500])
        return r["result"].get("value")
p = Page(); dire(p.evaluate("[location.origin, isSecureContext, !!window.LOIN, $('tout').hidden]") == ["https://gustave.invalid", True, True, False], "la page est celle de l'application, reliée", p.evaluate("[location.href, $('tout').hidden, document.getElementById('loin')?.innerText]"))
if True:
    p.evaluate("$('texte').value = 'Bonjour, dis-moi deux choses'; $('texte').dispatchEvent(new Event('input')); $('ecrire').requestSubmit()"); r = attendre(lambda: p.evaluate("document.querySelectorAll('.rep li').length") == 2, 60); dire(r, "GUSTAVE répond dans l'application", p.evaluate("$('fil').innerText")); time.sleep(1); ecran("3-reponse")
    p.evaluate("window.vuOral = 0; { const o = ouvrirOral; ouvrirOral = (...a) => { vuOral++; return o(...a); }; } 1")          # l'émulateur n'a pas de micro : l'écran s'ouvre, puis le dit
    adb("shell", "am", "start", "-a", "android.intent.action.ASSIST", "-n", "fr.xiii.gustave/.Fenetre"); dire(attendre(lambda: p.evaluate("vuOral > 0"), 20), "le bouton de l'assistant ouvre l'écran de la voix"); time.sleep(2); ecran("3-assistant"); p.evaluate("oral && document.getElementById('ofinir').click(); 1"); time.sleep(2)
    T_ = adb("shell", "cmd package query-services --brief -a android.service.quicksettings.action.QS_TILE"); dire("fr.xiii.gustave/" in T_ and "Tuile" in T_, "la tuile est proposée dans les réglages rapides", T_); print("Tuile posée :", adb("shell", "cmd statusbar add-tile fr.xiii.gustave/fr.xiii.gustave.Tuile; sleep 4; settings get secure sysui_qs_tiles")[-400:])
    p.evaluate("ouvrirHub('metiers')"); time.sleep(4); ecran("4-arbre"); [(adb("shell", "input", "keyevent", "BACK"), time.sleep(1.2)) for _ in range(4) if p.evaluate("$('hub').open")]; dire(not p.evaluate("$('hub').open") and "fr.xiii.gustave" in adb("shell", "dumpsys activity activities | grep -m1 -iE 'topResumedActivity|mResumedActivity'"), "« Retour » ferme les réglages, pas l'application")
    p.evaluate("$('texte').value = 'Et maintenant, dis-moi deux autres choses'; $('texte').dispatchEvent(new Event('input')); $('ecrire').requestSubmit()"); time.sleep(.8); adb("shell", "input", "keyevent", "HOME"); x = attendre(lambda: any(x in adb("shell", "dumpsys notification --noredact | grep -A40 fr.xiii.gustave") for x in ("text=String (Bonjour depuis le PC", "text=String (Je t'ai déjà tout dit", "text=String (Là, je tournerais", "text=String (Je n'ai rien de neuf")), 40); dire(x, "rangée dans la poche, elle prévient quand la réponse est là", adb("shell", "dumpsys notification --noredact | grep -A40 fr.xiii.gustave | grep -E 'android.(title|text)='")); adb("shell", "cmd statusbar expand-notifications"); time.sleep(2); ecran("5-notification"); adb("shell", "cmd statusbar collapse")
    adb("shell", "am start -W -a android.intent.action.SEND -t text/plain --es android.intent.extra.TEXT 'Un texte partagé' -n fr.xiii.gustave/.Fenetre"); x = attendre(lambda: "Un texte partagé" in p.evaluate("$('texte').value"), 15); dire(x, "un texte partagé depuis une autre application arrive dans la demande", p.evaluate("$('texte').value")); ecran("6-partage")
    p.evaluate("LOIN.recevoir({fichiers: [{nom: 'note.txt', type: 'text/plain', d: 'Ym9uam91cg'}]})"); x = attendre(lambda: "note.txt" in p.evaluate("document.body.innerText"), 20); dire(x, "un fichier partagé se joint et arrive sur le PC")
# le petit modèle du téléphone : le vrai téléchargement, la vraie empreinte, une vraie réponse, sans passer par le PC
p = Page(); e = json.loads(p.evaluate("GUSTAVE_APPLI.poche('etat')")); print("Petit modèle :", e)
if e.get("possible"):
    p.evaluate("GUSTAVE_APPLI.poche('telecharger'); 1"); e = attendre(lambda: (lambda x: x if x["la"] and not x["tire"] or x["erreur"] else None)(json.loads(p.evaluate("GUSTAVE_APPLI.poche('etat')"))), 400); dire(e and e["la"], "le petit modèle se télécharge et son empreinte est bonne", e)
    if e and e["la"]:
        p.evaluate("window.ditPoche = null; { const o = LOIN.poche; LOIN.poche = (t, f, e) => { if (f) ditPoche = [t, e]; o(t, f, e); }; } GUSTAVE_APPLI.demander(JSON.stringify([{role: 'user', content: 'Quelle est la capitale de la France ? Réponds en une phrase.'}])); 1"); t0 = time.time(); r = attendre(lambda: p.evaluate("ditPoche"), 300)
        dire(r and "Paris" in r[0] and not r[1], "sans le PC, le téléphone répond tout seul", (r, adb("shell", "logcat -d | grep -iE 'GUSTAVE|avc.*linker|linker' | tail -15"))); print("Réponse en %d s : %s" % (time.time() - t0, r)); p.evaluate("LOIN.etat(); 1")
# la vraie notification : l'application est tuée, le PC écrit à Google, Android la réveille juste le temps de la montrer
from xiii import pousser as PU
abo = attendre(lambda: any(x.get("push") for x in TU.telephones()), 60)
if not abo: print("::warning::Google n'a pas donné d'adresse de notification à cet émulateur", adb("shell", "logcat -d | grep -iE 'GUSTAVE|TOKEN_REQUEST|c2dm|FirebaseInstanceId|GCM' | tail -20"))
else:
    adb("shell", "input", "keyevent", "HOME"); time.sleep(3); adb("shell", "am", "kill", "fr.xiii.gustave"); time.sleep(2); mort = not adb("shell", "pidof", "fr.xiii.gustave"); recu = []; vrai = PU.poster; PU.poster = lambda *a: recu.append(vrai(*a)) or recu[-1]
    PU.envoyer("GUSTAVE a fini", "Le montage est prêt", "/#abc", attendre=True); vu = attendre(lambda: "Le montage est pr" in adb("shell", "dumpsys notification --noredact"), 60); dire(recu and recu[0] in (200, 201), "Google prend le message du PC", recu)
    dire(vu, "application fermée, la notification arrive quand même (tuée avant : %s)" % mort, adb("shell", "logcat -d | grep -iE 'GUSTAVE|c2dm' | tail -15")); adb("shell", "cmd", "statusbar", "expand-notifications"); time.sleep(2); ecran("9-notification")
print("Journal d'Android :", adb("shell", "logcat -d -s AndroidRuntime:E chromium:E | tail -20")); print("%d raté(s)" % len(rates)); sys.stdout.flush(); os._exit(min(len(rates), 9))
