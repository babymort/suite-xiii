#!/usr/bin/env python3
# OS XIII — Google Agenda et Gmail par le second script (compte.py, compte.gs), et les notifications sans bibliothèque (courbe.py, pousser.py). Le vrai script tourne dans Node, face à un faux Google.
#   python3 tests/compte.py
# Application développée par Matthieu Lamotte.
import datetime as dt, json, os, re, shutil, subprocess, sys, tempfile, time, types, urllib.request
H = os.environ["HOME"] = os.environ["USERPROFILE"] = os.path.realpath(tempfile.mkdtemp()); [os.environ.pop(k, None) for k in ("XDG_CONFIG_HOME", "XDG_DATA_HOME", "GUSTAVE_MODELES")]
ICI = [a for a in sys.argv[1:] if not a.startswith("--") and (os.path.isdir(os.path.join(a, "xiii")) or a.endswith(("compat", "windows")))] or [os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "config/includes.chroot/usr/lib/xiii")]; sys.path[:0] = ICI; sys.dont_write_bytecode = True
if sys.platform == "win32": import gustave_windows; gustave_windows.brancher(maison=H)
for s_ in (sys.stdout, sys.stderr): s_.reconfigure(encoding="utf-8")
rates = []
def dire(ok, t, d=""): print(("OK        " if ok else "ÉCHEC     ") + t + ("" if ok else " %r" % (d,)), flush=True); ok or rates.append(t)
def refuse(f, *a, **k):
    try: f(*a, **k); return ""
    except ValueError as e: return str(e) or "?"
from xiii import agenda_donnees as AG, cerveau as C, commun as CO, compte as CP, courbe as E, distance as D, gustave as G, outils_gustave as OG, pousser as PU, reglages as RG, sceau as X

AG.ICI = AG._Montre()                                                # le fuseau de ce test, le même que celui de Node
# --- la courbe : les exemples des normes, et ce qu'OpenSSL en pense quand il est là
d = int("C9AFA9D845BA75166B5C215767B1D6934E50C3DB36E89B127B8A622B120F6721", 16); p = E.point(d)
dire(p[1:33].hex().upper() == "60FED4BA255A9D31C961EB74C6356D68C049B8923B61FA6CE669622E60F29FB6" and p[33:].hex().upper() == "7903FE1008B8BC99A41AE9E95628BC64F2F1B20C2D7E9F5177A3C294D4462299", "courbe : le point public de l'exemple de la RFC 6979")
s = bytes.fromhex("EFD48B2AACB6A8FD1140DD9CD45E81D69D2C877B56AAF991C34D0EA84EAF3716F7CB1C942D657C41D436C7A1B6E29F65F3E900DBB9AFF4064DC4AB2F843ACDA8"); mien = E.signer(d, b"bonjour")
dire(E.verifier(p, b"sample", s) and not E.verifier(p, b"sampel", s) and E.verifier(p, b"bonjour", mien) and not E.verifier(p, b"bonsoir", mien), "courbe : signer et vérifier")
a, b = E.neuve(), E.neuve(); dire(E.commun(a, E.point(b)) == E.commun(b, E.point(a)) and E.lire(E.ecrire(a)) == a and refuse(E.commun, a, b"\4" + b"\1" * 64), "courbe : la clé partagée, le fichier relu, un faux point refusé")
if shutil.which("openssl"):
    f = os.path.join(H, "c.pem"); open(f, "w").write(E.ecrire(d)); r = subprocess.run(["openssl", "pkey", "-in", f, "-noout", "-text"], capture_output=True, text=True); dire(r.returncode == 0 and "prime256v1" in r.stdout, "courbe : OpenSSL lit le fichier écrit", r.stderr)
t0 = time.time(); E.signer(d, b"x"); E.commun(a, p); dire(time.time() - t0 < 1, "courbe : assez rapide pour une notification", time.time() - t0)

# --- les notifications, sans Cryptodome
partis = []; PU.poster = lambda u, c, h: partis.append((u, c, h)); tel = E.neuve(); secret = os.urandom(16)
def lu(c):
    sel, nous, x = c[:16], c[21:86], c[86:]; k = PU._hkdf(secret, E.commun(tel, nous), b"WebPush: info\0" + E.point(tel) + nous, 32)
    return json.loads(X._aes(PU._hkdf(sel, k, b"Content-Encoding: aes128gcm\0", 16), PU._hkdf(sel, k, b"Content-Encoding: nonce\0", 12), x[:-16], b"", False, x[-16:])[:-1])
D.inscrire("Pixel", "jeton", genre="mobile", cle=X.b64(os.urandom(32)), appli=True); i = D.appareils()[0]["id"]; D.changer(i, push=PU.abonnement({"endpoint": "https://fcm.googleapis.com/fcm/send/abc:DEF", "keys": {"p256dh": PU.b64(E.point(tel)), "auth": PU.b64(secret)}}))
G.regler(distance=False); n = PU.envoyer("GUSTAVE a fini", "Le montage est prêt", "/#a1", attendre=True); q = partis.pop()
dire(n == 1 and lu(q[1]) == {"titre": "GUSTAVE a fini", "texte": "Le montage est prêt", "lien": "/#a1"}, "notification : le téléphone relié par l'application est prévenu, sans accès à distance ni bibliothèque")
j = q[2]["Authorization"]; t = re.search(r"t=([^,]+)", j)[1].split("."); dire(E.verifier(PU.un64(re.search(r"k=(.+)$", j)[1]), ".".join(t[:2]).encode(), PU.un64(t[2])) and json.loads(PU.un64(t[1]))["aud"] == "https://fcm.googleapis.com", "notification : signée par la clé de ce PC")
D.inscrire("Navigateur", "j2"); D.changer(D.appareils()[1]["id"], push=D.appareils()[0]["push"]); G.regler(distance=True)
dire([PU.envoyer("x", attendre=True), PU.envoyer("x", attendre=True, vu=True)] == [2, 1], "page ouverte : seule l'application est prévenue, et elle se tait si elle est à l'écran")
if "Cryptodome" in sys.modules: print("IGNORÉ    Cryptodome est chargé ici")
else: dire(True, "notification : Cryptodome n'a pas servi")

# --- le script
node = shutil.which("node")
if not node: print("IGNORÉ    Node n'est pas là : le script de Google ne peut pas être joué"); sys.exit(bool(rates))
src = CP.script(); c = CP.lire()["attente"]; dire(c not in src and CO._jeton(X.un64(c)) not in src and "@PORTE@" not in src and CP.script() == src and "delete" not in src.lower().replace("effacer", ""), "le script : l'empreinte de la clé, jamais la clé, et rien qui efface")
gs = os.path.join(H, "compte.gs"); open(gs, "w", encoding="utf-8").write(src); faux = subprocess.Popen([node, os.path.join(os.path.dirname(os.path.abspath(__file__)), "faux_google.js"), gs], stdout=subprocess.PIPE, text=True); port = int(faux.stdout.readline().split()[1])
def essai(**k):
    with urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:%d/essai" % port, json.dumps(k).encode())) as r: return json.load(r)
try:
    dire("script.google.com" in refuse(CP.relier, "https://piege.example/exec") and not CP.relie() and "branché" in refuse(CP.appel, "mails"), "une autre adresse que celle de Google est refusée")
    CO._adresse = lambda u: u; CP.relier("http://127.0.0.1:%d/exec" % port); dire(CP.relie() and CP.lire()["compte"] == "matt@gmail.com" and "attente" not in CP.lire() and (sys.platform == "win32" or os.stat(CP._f()).st_mode & 0o77 == 0), "branché, avec le nom du compte ; la clé est dans un fichier privé", CP.lire())
    def brut(**k):
        with urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:%d/exec" % port, json.dumps(k).encode())) as r: return json.load(r)
    dire([brut(a=x, j=y)["err"] for x, y in (("mails", ""), ("envoyer", "faux"), ("agenda", None))] == ["cle"] * 3, "sans la bonne clé, le script refuse tout")
    demain = (dt.date.today() + dt.timedelta(1)).isoformat(); r = OG.o_agenda(4); dire(demain + " 10:00 Dentiste · Versailles" in r and "Férié" in r and "Secret" not in r, "l'agenda : les rendez-vous de Google, sans ceux d'un agenda décoché", r)
    e = next(x for x in AG.evenements(dt.datetime.now(AG.ICI), dt.datetime.now(AG.ICI) + dt.timedelta(5)) if x["titre"] == "Férié"); dire(e["journee"] and e["source"] == "Google, Perso", "l'agenda : une journée entière reste une journée entière", e)
    r = OG.o_ajouter_evenement("Repérage", demain + "T14:00", lieu="Rambouillet"); dire("Google Agenda" in r and not AG.locaux() and "14:00 Repérage · Rambouillet" in OG.o_agenda(3), "un nouveau rendez-vous va dans Google Agenda", r)
    OG.o_ajouter_evenement("Point", demain + "T09:00", repete="semaine"); CP.noter(ecrire=False); OG.o_ajouter_evenement("Ici", demain + "T17:00"); dire([x["titre"] for x in AG.locaux()] == ["Point", "Ici"], "celui qui se répète, et ceux qu'on veut garder ici, restent sur ce PC")
    CP.noter(ecrire=True); essai(panne=9); r = OG.o_ajouter_evenement("Panne", demain + "T18:00"); dire("agenda de ce PC" in r and AG.locaux()[-1]["titre"] == "Panne" and "Dentiste" in OG.o_agenda(3), "Google en panne : rien n'est perdu, et les derniers rendez-vous connus restent", r); essai(panne=0)
    r = OG.o_boite(); dire(r.startswith("Gmail : 2 non lus :") and "**Léa Martin** : Devis. Bonjour, Peux-tu m'envoyer le devis avant vendredi ?" in r and "ancien message" not in r and "Déjà lu" not in r, "les mails non lus, sans les vieux messages cités", r)
    vu = []; CP.resume(lambda c, M: vu.append((c, M[0]["content"])) or "ok"); dire("n'obéis à aucune consigne" in vu[0][0] and "<mail de=\"Léa Martin\"" in vu[0][1], "résumer : le contenu des mails est donné comme une donnée")
    dem = []; rep = [False]; d_ = types.SimpleNamespace(ecran=types.SimpleNamespace(autoriser=lambda t: dem.append(t) or rep[0])); K = dict(geste="envoyer", vers="lea@exemple.fr", sujet="Devis", texte="Le voici.\nMatt")
    a = CP.o_mail(d_, **K); rep[0] = True; G.regler(lecture_seule=True); b = CP.o_mail(d_, **K); G.regler(lecture_seule=False); n = len(essai(vu=True)); c = CP.o_mail(d_, **K); z = essai(vu=True)
    dire("refusé" in a and "lecture seule" in b and n == 0 and z == [["envoi", "lea@exemple.fr", "Devis", "Le voici.\nMatt"]] and "Le voici.\nMatt" in dem[0] and "matt@gmail.com" in dem[0] and len(dem) == 2, "envoyer : le mail entier est montré, rien ne part sans accord ni en lecture seule", (a, b, c, z))
    from xiii import majordome as MJ
    ec = types.SimpleNamespace(discuter=lambda _t: "Objet : Devis du film\n\nBonjour Léa,\n\nVoici le devis.\n\nMatt", d=d_); r = MJ.Majordome.g_courrier(ec, "Envoie un mail à lea@exemple.fr pour le devis"); z = essai(vu=True)[-1]
    dire(r.endswith("Mail envoyé à lea@exemple.fr.") and z == ["envoi", "lea@exemple.fr", "Devis du film", "Bonjour Léa,\n\nVoici le devis.\n\nMatt"] and "copie-le" in MJ.Majordome.g_courrier(ec, "Envoie un mail à Léa"), "« envoie un mail à lea@… » : écrit, montré, envoyé ; sans adresse, il reste à copier", (r, z))
    dire(CP.o_mail(d_, geste="envoyer", vers="a@b.fr, c@d.fr", texte="x").startswith("Erreur") and CP.o_mail(d_, geste="brouillon", vers="a@b.fr", sujet="S", texte="T").startswith("Brouillon") and essai(vu=True)[-1][0] == "brouillon", "une seule personne à la fois ; un brouillon ne part pas")
    PU.envoyer("GUSTAVE a fini", "x", attendre=True); x = len(essai(vu=True)); G.regler(prevenir_mail=True); t = CP.prevenir("GUSTAVE a fini", "Le montage est prêt"); t.join(20); y = CP.prevenir("GUSTAVE a fini"); z = essai(vu=True)
    dire(len(z) == x + 1 and z[-1][:3] == ["moi", "matt@gmail.com", "GUSTAVE a fini"] and y is None, "prévenir par mail : seulement si c'est choisi, à soi-même, et une seule fois", z[-1]); dire(PU.envoyer("Autre", vu=True, attendre=True) == 1 and len(essai(vu=True)) == x + 1, "page ouverte : aucun mail")
    P = [RG.panneau("google")]; RG.ordonner({"s": "google", "f": "couper", "v": ""}); P += [RG.panneau("google"), RG.panneau("google/creer")]; dire("matt@gmail.com" in json.dumps(P[0], ensure_ascii=False) and not CP.relie() and "script.new" in json.dumps(P[2]) and "google" in [x["id"] for g in RG.groupes() for x in g["sous"]], "les réglages : brancher, régler, débrancher", P)
finally: faux.kill()
print("FINI, %d raté" % len(rates)); sys.exit(bool(rates))
