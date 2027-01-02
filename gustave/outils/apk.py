#!/usr/bin/env python3
# GUSTAVE — construit l'application Android avec les outils d'Android seuls (aapt2, javac, d8, apksigner) : ni Gradle, ni bibliothèque.
#   python3 gustave/outils/apk.py sortie.apk                      à essayer : signé d'une clé jetable, page ouverte aux outils de mise au point
#   python3 gustave/outils/apk.py sortie.apk --cle clef.pem       à donner : signé de la clé de GUSTAVE
#   python3 gustave/outils/apk.py --change                        code 0 si l'application a changé depuis le dernier APK donné
# La clé Android se déduit de celle qui signe déjà GUSTAVE (secret GUSTAVE_CLE) : un seul secret à garder. Le certificat, public, est dans gustave/telephone/certificat.pem : Android n'accepte une mise à jour que s'il ne change jamais.
# Application développée par Matthieu Lamotte.
import glob, hashlib, json, os, re, shutil, subprocess, sys, tempfile, zipfile
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); TEL = os.path.join(ICI, "telephone"); APP, PAGE, CERT, FICHE = (os.path.join(TEL, x) for x in ("app", "page", "certificat.pem", "version.json"))

def empreinte():
    h = hashlib.sha256()
    for b in (APP, PAGE):
        for d, ds, fs in os.walk(b):
            ds.sort()
            for f in sorted(fs): p = os.path.join(d, f); h.update(os.path.relpath(p, TEL).replace(os.sep, "/").encode() + b"\0" + hashlib.sha256(open(p, "rb").read()).digest())
    return h.hexdigest()
def fiche():
    try: return json.load(open(FICHE, encoding="utf-8"))
    except (OSError, ValueError): return {}

def cle_android(pem, ou):
    """Clé P-256 tirée de la clé Ed25519 de GUSTAVE, et son certificat."""
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization as S
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.hazmat.primitives.kdf.hkdf import HKDF
    import datetime
    g = S.load_pem_private_key(open(pem, "rb").read(), None).private_bytes(S.Encoding.Raw, S.PrivateFormat.Raw, S.NoEncryption())
    n = 0xFFFFFFFF00000000FFFFFFFFFFFFFFFFBCE6FAADA7179E84F3B9CAC2FC632551; k = ec.derive_private_key(int.from_bytes(HKDF(hashes.SHA256(), 48, b"GUSTAVE", b"application Android").derive(g), "big") % (n - 1) + 1, ec.SECP256R1())
    if not os.path.exists(CERT):
        nom = x509.Name([x509.NameAttribute(x509.NameOID.COMMON_NAME, "GUSTAVE"), x509.NameAttribute(x509.NameOID.ORGANIZATION_NAME, "XIII")]); d = datetime.datetime(2026, 12, 1)
        c = x509.CertificateBuilder().subject_name(nom).issuer_name(nom).public_key(k.public_key()).serial_number(13).not_valid_before(d).not_valid_after(d.replace(year=2066)).sign(k, hashes.SHA256()); open(CERT, "wb").write(c.public_bytes(S.Encoding.PEM))
    if x509.load_pem_x509_certificate(open(CERT, "rb").read()).public_key() != k.public_key(): sys.exit("ÉCHEC : la clé ne correspond plus à gustave/telephone/certificat.pem ; les téléphones refuseraient cette mise à jour")
    p = os.path.join(ou, "cle.pk8")
    with open(os.open(p, os.O_WRONLY | os.O_CREAT, 0o600), "wb") as f: f.write(k.private_bytes(S.Encoding.DER, S.PrivateFormat.PKCS8, S.NoEncryption()))
    return ["--key", p, "--cert", CERT]

def main():
    if "--change" in sys.argv: ok = fiche().get("empreinte") != empreinte() or not os.path.exists(os.path.join(TEL, "GUSTAVE.apk")); print("oui" if ok else "non"); return sys.exit(0 if ok else 1)
    sortie = os.path.abspath(sys.argv[1]); pem = sys.argv[sys.argv.index("--cle") + 1] if "--cle" in sys.argv else ""; SDK = os.environ.get("ANDROID_HOME") or os.environ["ANDROID_SDK_ROOT"]; num = lambda p: [int(x) for x in re.findall(r"\d+", os.path.basename(p))]
    outils = max((d for d in glob.glob(SDK + "/build-tools/*") if re.fullmatch(r"[\d.]+", os.path.basename(d))), key=num); jar = max((p for p in glob.glob(SDK + "/platforms/android-*/android.jar") if re.fullmatch(r"android-\d+", os.path.basename(os.path.dirname(p)))), key=lambda p: num(os.path.dirname(p))); v = json.load(open(os.path.join(ICI, "manifeste.json"), encoding="utf-8"))
    print("Outils %s, %s" % (os.path.basename(outils), os.path.basename(os.path.dirname(jar))), flush=True)
    def lancer(*a): r = subprocess.run([str(x) for x in a], capture_output=True, text=True); (r.stdout + r.stderr).strip() and print((r.stdout + r.stderr).strip()[:6000], flush=True); r.returncode and sys.exit("ÉCHEC : " + os.path.basename(str(a[0])))
    with tempfile.TemporaryDirectory() as t:
        j = lambda *x: os.path.join(t, *x); shutil.copytree(os.path.join(APP, "res"), j("res")); shutil.copytree(PAGE, j("assets", "page"), ignore=shutil.ignore_patterns("_headers")); shutil.copy(os.path.join(APP, "poche.json"), j("assets")); L = [l.split(": ", 1)[1] for l in open(os.path.join(PAGE, "_headers"), encoding="utf-8").read().split("\n") if "Content-Security-Policy: " in l]
        open(j("res", "values", "regles.xml"), "w", encoding="utf-8").write("<?xml version=\"1.0\" encoding=\"utf-8\"?><resources><string name=\"regles\" translatable=\"false\">%s</string><string name=\"regles_cadre\" translatable=\"false\">%s</string></resources>" % tuple(x.replace("&", "&amp;").replace("'", "\\'") for x in L[:2]))
        lancer(outils + "/aapt2", "compile", "--dir", j("res"), "-o", j("res.zip")); lancer(outils + "/aapt2", "link", "-o", j("base.apk"), "-I", jar, "--manifest", os.path.join(APP, "AndroidManifest.xml"), "-A", j("assets"), "--java", j("gen"), "--version-code", v["numero"], "--version-name", v["version"], *([] if pem else ["--debug-mode"]), j("res.zip"))
        S = glob.glob(os.path.join(APP, "src", "**", "*.java"), recursive=True) + glob.glob(j("gen", "**", "*.java"), recursive=True); lancer("javac", "-encoding", "utf-8", "--release", "11", "-Xlint:-options", "-Xlint:-deprecation", "-cp", jar, "-d", j("classes"), *S); os.makedirs(j("dex"))
        lancer(outils + "/d8", "--release", "--min-api", "29", "--lib", jar, "--output", j("dex"), *glob.glob(j("classes", "**", "*.class"), recursive=True))
        with zipfile.ZipFile(j("base.apk"), "a", zipfile.ZIP_DEFLATED) as z: z.write(j("dex", "classes.dex"), "classes.dex")
        lancer(outils + "/zipalign", "-p", "-f", "4", j("base.apk"), j("aligne.apk"))
        if pem: cle = cle_android(pem, t)
        else: lancer("keytool", "-genkeypair", "-keystore", j("essai.jks"), "-storepass", "essaiessai", "-alias", "e", "-keyalg", "EC", "-groupname", "secp256r1", "-dname", "CN=essai", "-validity", "30"); cle = ["--ks", j("essai.jks"), "--ks-pass", "pass:essaiessai"]
        lancer(outils + "/apksigner", "sign", *cle, "--v1-signing-enabled", "false", "--out", sortie, j("aligne.apk")); lancer(outils + "/apksigner", "verify", "--min-sdk-version", "29", sortie)
    if pem:
        with open(FICHE, "w", encoding="utf-8", newline="\n") as o: json.dump({"version": v["version"], "code": v["numero"], "empreinte": empreinte(), "sha256": hashlib.sha256(open(sortie, "rb").read()).hexdigest()}, o, indent=1); o.write("\n")
    print("APK de %d Ko" % (os.path.getsize(sortie) >> 10))
if __name__ == "__main__": main()
