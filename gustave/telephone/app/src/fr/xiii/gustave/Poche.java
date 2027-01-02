// GUSTAVE au téléphone : un petit modèle dans le téléphone, pour les questions simples quand le PC est éteint ou qu'il n'y a pas de réseau (NV7).
// Le moteur est llama-server, de llama.cpp (licence MIT), construit en un seul fichier par poche.yml ; lui et le modèle se téléchargent une fois, à la demande, et leur empreinte est vérifiée avant de servir. Adresses et empreintes : assets/poche.json.
// Il n'écoute que ce téléphone, avec une clé neuve à chaque lancement, et s'arrête quand on ne s'en sert plus. Application développée par Matthieu Lamotte.
package fr.xiii.gustave;

import android.app.ActivityManager;
import android.content.*;
import android.net.*;
import android.os.*;
import java.io.*;
import java.math.BigInteger;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import org.json.*;

final class Poche {
    static final long REPOS = 4 * 60_000L;
    private static Poche une; static synchronized Poche de(Context c) { return une == null ? une = new Poche(c.getApplicationContext()) : une; }
    final Context c; final File ou; private java.lang.Process moteur; private String cle = ""; private int port; private volatile long servi; private volatile boolean arret, tire, stop; private volatile double part; private volatile String erreur = "";
    private Poche(Context c) { this.c = c; ou = new File(c.getNoBackupFilesDir(), "poche"); ou.mkdirs(); }

    private JSONObject fiche() throws IOException, JSONException { try (InputStream e = c.getAssets().open("poche.json")) { return new JSONObject(new String(lire(e), StandardCharsets.UTF_8)); } }
    private static byte[] lire(InputStream e) throws IOException { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] z = new byte[65536]; int n; while ((n = e.read(z)) > 0) o.write(z, 0, n); return o.toByteArray(); }
    private double memoire() { ActivityManager.MemoryInfo m = new ActivityManager.MemoryInfo(); c.getSystemService(ActivityManager.class).getMemoryInfo(m); return m.totalMem / 1e9; }
    /** Le modèle qui tient à l'aise dans ce téléphone : le grand demande 7 Go de mémoire, le petit 3. */
    private JSONObject modele() throws IOException, JSONException { JSONArray L = fiche().getJSONArray("modeles"); for (int i = 0; i < L.length(); i++) if (memoire() >= L.getJSONObject(i).getDouble("ram")) return L.getJSONObject(i); return null; }
    /** Le moteur demande un calcul (« dotprod ») que les téléphones ont depuis 2018 environ. Sans lui, rien n'est proposé. */
    private static boolean capable() { if (!Build.SUPPORTED_64_BIT_ABIS[0].startsWith("arm")) return true; try (InputStream e = new FileInputStream("/proc/cpuinfo")) { return new String(lire(e), StandardCharsets.UTF_8).contains("asimddp"); } catch (IOException x) { return false; } }
    private JSONObject moteurFiche() throws IOException, JSONException { if (Build.SUPPORTED_64_BIT_ABIS.length == 0 || !capable()) return null; JSONObject m = fiche().getJSONObject("moteurs"); for (String a : Build.SUPPORTED_64_BIT_ABIS) if (m.has(a)) return m.getJSONObject(a); return null; }
    private File fModele() throws IOException, JSONException { return new File(ou, modele().getString("fichier")); }
    private File fMoteur() throws IOException, JSONException { return new File(ou, "moteur-" + moteurFiche().getString("sha256").substring(0, 12)); }

    String etat() {
        try {
            JSONObject m = modele(), e = moteurFiche(); if (m == null || e == null) return new JSONObject().put("possible", false).toString();
            return new JSONObject().put("possible", true).put("la", fModele().exists() && fMoteur().exists()).put("nom", m.getString("nom")).put("octets", m.getLong("octets") + e.getLong("octets")).put("tire", tire).put("part", part).put("erreur", erreur).put("place", ou.getUsableSpace()).put("compte", !gratuit()).toString();
        } catch (IOException | JSONException x) { return "{\"possible\":false}"; }
    }
    /** Faux sur un forfait : on prévient avant d'y passer un gigaoctet. */
    private boolean gratuit() { ConnectivityManager r = c.getSystemService(ConnectivityManager.class); try { return !r.isActiveNetworkMetered(); } catch (SecurityException x) { return true; } }

    // --- télécharger, reprendre, vérifier
    void telecharger() {
        if (tire) return; tire = true; stop = false; erreur = ""; part = 0;
        new Thread(() -> {
            try {
                JSONObject m = modele(), e = moteurFiche(); long total = m.getLong("octets") + e.getLong("octets"); if (ou.getUsableSpace() < total + (300L << 20)) throw new IOException("Il manque de la place : il faut " + Math.round((total + (300L << 20)) / 1e8) / 10.0 + " Go libres.");
                if (!fMoteur().exists()) { File a = new File(ou, fMoteur().getName() + ".part"); prendre(e, a, 0, total); if (!a.renameTo(fMoteur())) throw new IOException("Le moteur ne se range pas."); }
                if (!fModele().exists()) { File a = new File(ou, fModele().getName() + ".part"); prendre(m, a, e.getLong("octets"), total); if (!a.renameTo(fModele())) throw new IOException("Le modèle ne se range pas."); }
                for (File f : Objects.requireNonNull(ou.listFiles())) if (!f.equals(fModele()) && !f.equals(fMoteur())) vider(f);          // l'ancienne version
                part = 1;
            } catch (IOException | JSONException | GeneralSecurityException | RuntimeException x) { erreur = stop ? "" : x instanceof UnknownHostException ? "Pas de connexion à Internet." : x.getMessage() == null ? "Le téléchargement a échoué." : x.getMessage(); }
            tire = false;
        }, "poche").start();
    }
    void arreterTelechargement() { stop = true; }
    void oublier() { stop = true; eteindre(); for (File f : Objects.requireNonNull(ou.listFiles())) vider(f); }
    private static void vider(File f) { File[] L = f.listFiles(); if (L != null) for (File x : L) vider(x); f.delete(); }
    private void prendre(JSONObject d, File f, long avant, long total) throws IOException, JSONException, GeneralSecurityException {
        for (int essai = 0; ; essai++) {
            long deja = f.length(); HttpURLConnection h = (HttpURLConnection) new URL(d.getString("url")).openConnection(); h.setConnectTimeout(20000); h.setReadTimeout(30000); h.setRequestProperty("User-Agent", "GUSTAVE"); if (deja > 0) h.setRequestProperty("Range", "bytes=" + deja + "-");
            try {
                int s = h.getResponseCode(); if (s != 200 && s != 206 && s != 416) throw new IOException("Le serveur répond " + s + ".");
                if (s != 416) try (InputStream e = h.getInputStream(); OutputStream o = new FileOutputStream(f, s == 206)) { long n = s == 206 ? deja : 0; byte[] z = new byte[1 << 16]; int k; while ((k = e.read(z)) > 0) { if (stop) throw new InterruptedIOException(); o.write(z, 0, k); n += k; part = Math.min(.995, (double) (avant + n) / total); } }
                break;
            } catch (IOException x) { if (stop || essai >= 4) throw x; SystemClock.sleep(3000L << essai); } finally { h.disconnect(); }
        }
        MessageDigest h = MessageDigest.getInstance("SHA-256"); try (InputStream e = new FileInputStream(f)) { byte[] z = new byte[1 << 16]; int k; while ((k = e.read(z)) > 0) h.update(z, 0, k); }
        if (!String.format("%064x", new BigInteger(1, h.digest())).equals(d.getString("sha256"))) { f.delete(); throw new IOException("Le fichier reçu n'est pas le bon. Recommence."); }
    }
    // --- répondre
    private synchronized void allumer() throws IOException, JSONException {
        servi = SystemClock.elapsedRealtime(); if (moteur != null && moteur.isAlive()) return; File s = fMoteur(); if (!s.exists() || !fModele().exists()) throw new IOException("Le modèle n'est pas encore là.");
        try (ServerSocket p = new ServerSocket(0, 1, InetAddress.getByName("127.0.0.1"))) { port = p.getLocalPort(); } byte[] k = new byte[24]; new SecureRandom().nextBytes(k); cle = Pli.b64(k); int coeurs = Runtime.getRuntime().availableProcessors();
        ProcessBuilder b = new ProcessBuilder("/system/bin/linker64", s.getPath(), "-m", fModele().getPath(), "--host", "127.0.0.1", "--port", "" + port, "-c", "4096", "-np", "1", "-t", "" + Math.max(2, Math.min(4, coeurs / 2)), "--jinja", "--reasoning-budget", "0");          // un programme téléchargé ne se lance pas lui-même sur Android : c'est le chargeur du système qui l'ouvre
        b.environment().put("LLAMA_API_KEY", cle); b.environment().put("HOME", ou.getPath()); b.directory(s.getParentFile()); b.redirectErrorStream(true); final java.lang.Process m = moteur = b.start(); final StringBuilder dit = new StringBuilder();
        new Thread(() -> { try (BufferedReader r = new BufferedReader(new InputStreamReader(m.getInputStream()))) { String l; while ((l = r.readLine()) != null) { synchronized (dit) { dit.append(l).append('\n'); if (dit.length() > 4000) dit.delete(0, 2000); } } } catch (IOException x) { } }).start();
        for (int i = 0; i < 240; i++) { if (!m.isAlive()) { synchronized (dit) { android.util.Log.e("GUSTAVE", "moteur : " + dit); } throw new IOException("Le modèle ne démarre pas sur ce téléphone."); } try { HttpURLConnection h = ouvrir("/health", 800); int c = h.getResponseCode(); h.disconnect(); if (c == 200) break; } catch (IOException x) { } SystemClock.sleep(250); if (i == 239) { eteindre(); throw new IOException("Le modèle met trop longtemps à démarrer."); } }
        new Thread(() -> { while (m.isAlive()) { SystemClock.sleep(15000); if (SystemClock.elapsedRealtime() - servi > REPOS) m.destroy(); } }).start();          // il ne garde pas la mémoire du téléphone pour rien
    }
    private HttpURLConnection ouvrir(String u, int delai) throws IOException { HttpURLConnection h = (HttpURLConnection) new URL("http://127.0.0.1:" + port + u).openConnection(java.net.Proxy.NO_PROXY); h.setConnectTimeout(delai); h.setReadTimeout(Math.max(delai, 60000)); h.setRequestProperty("Authorization", "Bearer " + cle); return h; }
    synchronized void eteindre() { if (moteur != null) moteur.destroy(); moteur = null; }
    interface Suite { void dire(String texte, boolean fini, String erreur); }
    void arreter() { arret = true; }
    /** messages : la liste du protocole OpenAI. Le texte arrive au fil de l'eau. */
    void demander(String messages, Suite f) {
        arret = false;
        new Thread(() -> {
            StringBuilder t = new StringBuilder();
            try {
                allumer(); HttpURLConnection h = ouvrir("/v1/chat/completions", 5000); h.setReadTimeout(180000); h.setDoOutput(true); h.setRequestProperty("Content-Type", "application/json");
                h.getOutputStream().write(new JSONObject().put("messages", new JSONArray(messages)).put("stream", true).put("max_tokens", 500).put("temperature", .6).put("repeat_penalty", 1.08).put("chat_template_kwargs", new JSONObject().put("enable_thinking", false)).toString().getBytes(StandardCharsets.UTF_8));
                if (h.getResponseCode() != 200) throw new IOException("Le modèle a refusé cette demande."); long der = 0;
                try (BufferedReader r = new BufferedReader(new InputStreamReader(h.getInputStream(), StandardCharsets.UTF_8))) {
                    String l; while (!arret && (l = r.readLine()) != null) {
                        servi = SystemClock.elapsedRealtime(); if (!l.startsWith("data: {")) continue; JSONArray C = new JSONObject(l.substring(6)).optJSONArray("choices"); if (C == null || C.length() == 0) continue; JSONObject d = C.getJSONObject(0).optJSONObject("delta"); String x = d == null || d.isNull("content") ? "" : d.optString("content"); if (x.isEmpty()) continue;
                        t.append(x); if (servi - der > 120) { der = servi; f.dire(t.toString(), false, ""); }
                    }
                } h.disconnect(); f.dire(t.toString(), true, t.length() == 0 && !arret ? "Il n'a rien trouvé à répondre. Reformule ta question." : "");
            } catch (IOException | JSONException | RuntimeException x) { f.dire(t.toString(), true, arret ? "" : x.getMessage() == null ? "Le modèle s'est arrêté." : x.getMessage()); }
        }, "poche-dit").start();
    }
}
