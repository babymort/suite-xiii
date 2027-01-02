# OS XIII — la courbe P-256 en Python seul : ce que demandent les notifications des téléphones et des navigateurs (RFC 8291, RFC 8292), sans rien installer, sous Windows, macOS et Linux.
#   neuve() → clé secrète (un nombre)      point(d) → 65 octets publics      commun(d, leur_point) → 32 octets partagés      signer(d, message) → 64 octets (ES256)
#   lire(pem) et ecrire(d) : le même fichier qu'OpenSSL (PKCS8). Lent, quelques millisecondes : une notification n'en demande pas plus. Application développée par Matthieu Lamotte.
import base64, hashlib, re, secrets
P = 0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff; N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551; B = 0x5ac635d8aa3a93e7b3ebbd55769886bc651d06b0cc53b0f63bce3c3e27d2604b
G = (0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296, 0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5)

def _double(a):
    x, y, z = a
    if not z or not y: return (1, 1, 0)
    d = z * z % P; g = y * y % P; b = x * g % P; m = 3 * (x - d) * (x + d) % P; u = (m * m - 8 * b) % P
    return u, (m * (4 * b - u) - 8 * g * g) % P, ((y + z) ** 2 - g - d) % P
def _somme(a, b):
    if not a[2]: return b
    if not b[2]: return a
    z, w = a[2] * a[2] % P, b[2] * b[2] % P; u, v = a[0] * w % P, b[0] * z % P; s, t = a[1] * b[2] * w % P, b[1] * a[2] * z % P
    if u == v: return _double(a) if s == t else (1, 1, 0)
    h = (v - u) % P; r = (t - s) % P; k = h * h % P; l = k * h % P; q = u * k % P; x = (r * r - l - 2 * q) % P
    return x, (r * (q - x) - s * l) % P, h * a[2] * b[2] % P
def _fois(k, q):
    """Autant de pas quelle que soit la clé : le temps mis n'en dit rien."""
    a, b = (1, 1, 0), (q[0], q[1], 1)
    for i in range(255, -1, -1):
        if k >> i & 1: a, b = _somme(a, b), _double(b)
        else: a, b = _double(a), _somme(a, b)
    if not a[2]: raise ValueError("Clé incorrecte")
    z = pow(a[2], -1, P); return a[0] * z * z % P, a[1] * z * z * z % P

def neuve(): return secrets.randbelow(N - 1) + 1
def point(d): x, y = _fois(d, G); return b"\4" + x.to_bytes(32, "big") + y.to_bytes(32, "big")
def _ouvrir(b):
    x, y = int.from_bytes(b[1:33], "big"), int.from_bytes(b[33:65], "big")
    if len(b) != 65 or b[0] != 4 or x >= P or y >= P or (y * y - x * x * x + 3 * x - B) % P: raise ValueError("Point hors de la courbe")
    return x, y
def commun(d, leur): return _fois(d, _ouvrir(leur))[0].to_bytes(32, "big")
def signer(d, m):
    e = int.from_bytes(hashlib.sha256(m).digest(), "big")
    while True:
        k = neuve(); r = _fois(k, G)[0] % N; s = pow(k, -1, N) * (e + r * d) % N
        if r and s: return r.to_bytes(32, "big") + s.to_bytes(32, "big")
def verifier(pub, m, sig):
    r, s = int.from_bytes(sig[:32], "big"), int.from_bytes(sig[32:], "big")
    if len(sig) != 64 or not 0 < r < N or not 0 < s < N: return False
    w = pow(s, -1, N); e = int.from_bytes(hashlib.sha256(m).digest(), "big"); a = _fois(e * w % N, G); b = _fois(r * w % N, _ouvrir(pub)); x, _y, z = _somme((*a, 1), (*b, 1))
    return bool(z) and x * pow(z * z, -1, P) % P % N == r

_TETE, _MILIEU = bytes.fromhex("308187020100301306072a8648ce3d020106082a8648ce3d030107046d306b0201010420"), bytes.fromhex("a144034200")
def ecrire(d): t = base64.b64encode(_TETE + d.to_bytes(32, "big") + _MILIEU + point(d)).decode(); return "-----BEGIN PRIVATE KEY-----\n%s\n-----END PRIVATE KEY-----" % "\n".join(t[i:i + 64] for i in range(0, len(t), 64))
def lire(pem):
    b = base64.b64decode(re.sub(r"-----[^-]+-----|\s", "", pem)); i = b.find(b"\x02\x01\x01\x04\x20"); d = int.from_bytes(b[i + 5:i + 37], "big")
    if i < 0 or not 0 < d < N: raise ValueError("Clé illisible")
    return d
