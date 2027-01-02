// GUSTAVE au téléphone : ouvre une notification chiffrée par le PC (RFC 8291). Google la transporte sans pouvoir la lire. Rien d'Android ici : le même fichier s'essaie sur un PC (tests/telephone_java.py).
package fr.xiii.gustave;

import java.math.BigInteger;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.interfaces.*;
import java.security.spec.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;

final class Pli {
    static String b64(byte[] b) { return Base64.getUrlEncoder().withoutPadding().encodeToString(b); }
    static byte[] un64(String t) { return Base64.getUrlDecoder().decode(t); }

    /** Une paire de clés neuve et un secret : { privée, publique, secret }, à garder dans l'application. */
    static String[] neuf() throws GeneralSecurityException {
        KeyPairGenerator g = KeyPairGenerator.getInstance("EC"); g.initialize(new ECGenParameterSpec("secp256r1")); KeyPair k = g.generateKeyPair(); byte[] s = new byte[16]; new SecureRandom().nextBytes(s);
        ECPoint p = ((ECPublicKey) k.getPublic()).getW(); byte[] u = new byte[65]; u[0] = 4; poser(p.getAffineX(), u, 1); poser(p.getAffineY(), u, 33); return new String[]{b64(k.getPrivate().getEncoded()), b64(u), b64(s)};
    }
    private static void poser(BigInteger n, byte[] o, int ou) { byte[] b = n.toByteArray(); int l = Math.min(32, b.length); System.arraycopy(b, b.length - l, o, ou + 32 - l, l); }

    private static byte[] hmac(byte[] k, byte[]... m) throws GeneralSecurityException { Mac h = Mac.getInstance("HmacSHA256"); h.init(new SecretKeySpec(k, "HmacSHA256")); for (byte[] x : m) h.update(x); return h.doFinal(); }
    private static byte[] hkdf(byte[] sel, byte[] ikm, byte[] info, int n) throws GeneralSecurityException { return Arrays.copyOf(hmac(hmac(sel, ikm), info, new byte[]{1}), n); }
    private static byte[] coller(byte[]... m) { int n = 0; for (byte[] x : m) n += x.length; byte[] r = new byte[n]; n = 0; for (byte[] x : m) { System.arraycopy(x, 0, r, n, x.length); n += x.length; } return r; }
    private static byte[] ascii(String t) { return t.getBytes(StandardCharsets.US_ASCII); }

    static String ouvrir(byte[] c, String privee, String publique, String secret) throws GeneralSecurityException {
        if (c == null || c.length < 104 || c[20] != 65) throw new GeneralSecurityException("Message illisible");
        KeyFactory f = KeyFactory.getInstance("EC"); ECPrivateKey k = (ECPrivateKey) f.generatePrivate(new PKCS8EncodedKeySpec(un64(privee))); byte[] sel = Arrays.copyOf(c, 16), eux = Arrays.copyOfRange(c, 21, 86), nous = un64(publique);
        ECPoint p = new ECPoint(new BigInteger(1, Arrays.copyOfRange(eux, 1, 33)), new BigInteger(1, Arrays.copyOfRange(eux, 33, 65)));
        KeyAgreement a = KeyAgreement.getInstance("ECDH"); a.init(k); a.doPhase(f.generatePublic(new ECPublicKeySpec(p, ((ECPublicKey) f.generatePublic(new ECPublicKeySpec(point(nous), k.getParams()))).getParams())), true);
        byte[] ikm = hkdf(un64(secret), a.generateSecret(), coller(ascii("WebPush: info\0"), nous, eux), 32);
        Cipher x = Cipher.getInstance("AES/GCM/NoPadding"); x.init(Cipher.DECRYPT_MODE, new SecretKeySpec(hkdf(sel, ikm, ascii("Content-Encoding: aes128gcm\0"), 16), "AES"), new GCMParameterSpec(128, hkdf(sel, ikm, ascii("Content-Encoding: nonce\0"), 12)));
        byte[] r = x.doFinal(c, 86, c.length - 86); int n = r.length; while (n > 0 && r[n - 1] == 0) n--; return new String(r, 0, Math.max(0, n - 1), StandardCharsets.UTF_8);
    }
    private static ECPoint point(byte[] u) { return new ECPoint(new BigInteger(1, Arrays.copyOfRange(u, 1, 33)), new BigInteger(1, Arrays.copyOfRange(u, 33, 65))); }
}
