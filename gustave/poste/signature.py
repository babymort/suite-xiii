# GUSTAVE — vérification d'une signature Ed25519 (RFC 8032), en Python pur : rien à installer, la même sur Windows, macOS et Linux.
# Vérifie seulement. La clé qui signe n'est jamais ici : elle est dans les secrets du dépôt GitHub, posée par Matthieu Lamotte.
# Application développée par Matthieu Lamotte.
import base64, hashlib
P = 2 ** 255 - 19; L = 2 ** 252 + 27742317777372353535851937790883648493
D = -121665 * pow(121666, -1, P) % P; RACINE = pow(2, (P - 1) // 4, P)

def _plus(a, b):
    A, B = (a[1] - a[0]) * (b[1] - b[0]) % P, (a[1] + a[0]) * (b[1] + b[0]) % P
    C, E = 2 * a[3] * b[3] * D % P, 2 * a[2] * b[2] % P; e, f, g, h = B - A, E - C, E + C, B + A
    return e * f % P, g * h % P, f * g % P, e * h % P

def _fois(n, a):
    r = (0, 1, 1, 0)
    while n:
        if n & 1: r = _plus(r, a)
        a = _plus(a, a); n >>= 1
    return r

def _point(b):
    y = int.from_bytes(b, "little"); s = y >> 255; y &= (1 << 255) - 1
    if y >= P: return None
    x2 = (y * y - 1) * pow(D * y * y + 1, -1, P) % P
    if not x2: return None if s else (0, y, 1, 0)
    x = pow(x2, (P + 3) // 8, P)
    if (x * x - x2) % P: x = x * RACINE % P
    if (x * x - x2) % P: return None
    if x & 1 != s: x = P - x
    return x, y, 1, x * y % P

_g = _point((4 * pow(5, -1, P) % P).to_bytes(32, "little"))

def valide(cle, message, signature):
    """Vrai si « signature » (64 octets) est celle de « message » par le propriétaire de « cle » (32 octets)."""
    if len(cle) != 32 or len(signature) != 64: return False
    A, R = _point(cle), _point(signature[:32]); s = int.from_bytes(signature[32:], "little")
    if not A or not R or s >= L: return False
    if _fois(8, A)[0] == 0: return False                               # clé sans valeur : n'importe quelle signature passerait
    h = int.from_bytes(hashlib.sha512(signature[:32] + cle + message).digest(), "little") % L
    a, b = _fois(s, _g), _plus(R, _fois(h, A))
    return (a[0] * b[2] - b[0] * a[2]) % P == 0 and (a[1] * b[2] - b[1] * a[2]) % P == 0

def lire_cle(texte):
    """La clé publique telle qu'on la colle (base64, avec ou sans lignes PEM). None si ce n'en est pas une."""
    t = "".join("".join(l.split()) for l in texte.splitlines() if not l.lstrip().startswith("#")) if "-----" not in texte else "".join(texte.split("-----")[2].split())
    try: b = base64.b64decode(t, validate=True)
    except ValueError: return None
    if len(b) == 44 and b[:12] == bytes.fromhex("302a300506032b6570032100"): b = b[12:]
    return b if len(b) == 32 else None
