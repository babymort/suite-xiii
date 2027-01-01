# Un modèle du catalogue, pour de vrai : il se télécharge, démarre avec ses fichiers compagnons, et répond en français.   python3 sonde_modele.py CLÉ
# Application développée par Matthieu Lamotte.
import json, os, subprocess, sys, tempfile, time, urllib.request
H = os.environ["HOME"] = tempfile.mkdtemp(); R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path[:0] = [R + "/poste", R + "/poste/compat"]
from xiii import config
config.partage = lambda n: os.path.join(R, "poste/partage", n)
from xiii import gustave as G, moteurs as M
k = sys.argv[1]; p = G.PAR_CLE[k]; t = time.time(); G.installer_moteur(); print("moteur", "%.0f s" % (time.time() - t), G.serveur_llama()); t = time.time(); M._telecharger(k, p, True); print("modèle %.0f s" % (time.time() - t), [(os.path.basename(f), os.path.getsize(f)) for _u, f, _o, _s in G.parties(p)], M.present(k, "voir"), M.etat().get("erreurs"))
c, env = M.commande(p, G.serveur_llama(k), True); print(" ".join(os.path.basename(x) for x in c)); s = subprocess.Popen(c, env=env, stdout=open("/tmp/l.log", "w"), stderr=subprocess.STDOUT); t = time.time()
while s.poll() is None and time.time() - t < 300 and not M._repond(): time.sleep(1)
print("démarré en %.0f s" % (time.time() - t), s.poll()); os.system("grep -i 'lora\\|adapter\\|error' /tmp/l.log | head -20")
def demander(q, outils=None):
    t = time.time(); d = {"messages": [{"role": "system", "content": "Tu es GUSTAVE. Tu réponds en français, court, en tutoyant."}, {"role": "user", "content": q}], "max_tokens": 300, "chat_template_kwargs": {"enable_thinking": False}, **({"tools": outils} if outils else {})}
    r = json.load(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:%d/v1/chat/completions" % M.PORT, json.dumps(d).encode(), G.entetes()), timeout=900)); m = r["choices"][0]["message"]; print("\nMOI     ", q, "\nAJAX    ", m.get("content"), m.get("tool_calls") or "", "(%.0f s, %.1f jetons/s)" % (time.time() - t, r.get("timings", {}).get("predicted_per_second", 0)), flush=True)
W = [{"type": "function", "function": {"name": "chercher_web", "description": "Cherche sur Internet", "parameters": {"type": "object", "properties": {"question": {"type": "string"}}, "required": ["question"]}}}]
demander("C'est quoi un bokeh ?"); demander("Je tourne une interview demain, trois conseils de lumière."); demander("Quel temps fait-il à Lille en ce moment ?", W); demander("Combien font 17 fois 23 ?"); demander("Écris un mail court pour annuler une location de caméra.")
s.kill()
