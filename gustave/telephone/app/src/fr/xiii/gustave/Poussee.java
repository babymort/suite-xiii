// GUSTAVE au téléphone : être prévenu quand l'application est fermée. Google garde la liaison ouverte pour tout le téléphone ; le PC lui remet un message chiffré, signé de sa clé, que seul ce téléphone sait ouvrir.
// Sans bibliothèque ni compte Firebase : la demande est celle des navigateurs (VAPID). La façon de la faire depuis une application a été apprise du projet UnifiedPush. Application développée par Matthieu Lamotte.
package fr.xiii.gustave;

import android.app.*;
import android.content.*;
import java.security.GeneralSecurityException;
import org.json.*;

public class Poussee extends BroadcastReceiver {
    static final String GOOGLE = "com.google.android.gms", ENVOI = "https://fcm.googleapis.com/fcm/send/";
    static SharedPreferences memoire(Context c) { return c.getSharedPreferences("gustave", Context.MODE_PRIVATE); }

    /** Demande une adresse pour ce PC. La réponse arrive plus bas ; sans services Google sur ce téléphone, elle n'arrive jamais. */
    static void demander(Context c, String pc, String cle) {
        SharedPreferences m = memoire(c);
        try { if (!m.contains("pli:" + pc)) m.edit().putString("pli:" + pc, String.join(" ", Pli.neuf())).apply(); } catch (GeneralSecurityException x) { return; }
        Intent i = new Intent("com.google.iid.TOKEN_REQUEST").setPackage(GOOGLE).putExtra("scope", "GCM").putExtra("sender", cle).putExtra("subscription", cle).putExtra("X-subscription", cle).putExtra("subtype", "wp:" + pc).putExtra("X-subtype", "wp:" + pc).putExtra("kid", "0:" + pc);
        c.sendBroadcast(i.putExtra("app", PendingIntent.getBroadcast(c, 0, new Intent().setPackage(c.getPackageName()), PendingIntent.FLAG_IMMUTABLE)));
    }
    /** Ce que le PC doit connaître pour écrire ici, ou « » si Google n'a pas encore répondu. */
    static String abonnement(Context c, String pc) {
        SharedPreferences m = memoire(c); String jeton = m.getString("jeton:" + pc, ""), pli = m.getString("pli:" + pc, ""); if (jeton.isEmpty() || pli.isEmpty()) return ""; String[] k = pli.split(" ");
        try { return new JSONObject().put("endpoint", ENVOI + jeton).put("keys", new JSONObject().put("p256dh", k[1]).put("auth", k[2])).toString(); } catch (JSONException x) { return ""; }
    }

    @Override public void onReceive(Context c, Intent i) {
        String a = i.getAction(); SharedPreferences m = memoire(c);
        if ("com.google.android.c2dm.intent.REGISTRATION".equals(a)) {
            String r = i.getStringExtra("registration_id"); if (r == null) return; String[] x = r.split(":", 3); if (x.length != 3 || !m.contains("pli:" + x[1])) return;
            m.edit().putString("jeton:" + x[1], x[2]).apply(); Fenetre f = Fenetre.ouverte; if (f != null) f.js("LOIN.abonne(" + JSONObject.quote(x[1]) + ")");
        } else if ("com.google.android.c2dm.intent.RECEIVE".equals(a)) {
            String s = i.getStringExtra("subtype"); byte[] b = i.getByteArrayExtra("rawData"); if (s == null || !s.startsWith("wp:") || b == null || Fenetre.visible) return; String pc = s.substring(3), pli = m.getString("pli:" + pc, ""); if (pli.isEmpty()) return;
            try { String[] k = pli.split(" "); JSONObject d = new JSONObject(Pli.ouvrir(b, k[0], k[1], k[2])); String l = d.optString("lien"); Veille.montrer(c, d.optString("titre", "GUSTAVE"), d.optString("texte"), l.startsWith("/#") ? l.substring(2) : "", pc); }
            catch (GeneralSecurityException | JSONException | RuntimeException x) { android.util.Log.w("GUSTAVE", "notification illisible"); }
        }
    }
}
