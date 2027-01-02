# Un faux « codex » pour les essais : mêmes lignes JSON que le vrai (0.180), et le vrai relais d'outils au bout. Le scénario vient de CODEX_SCENE : [["outil", {…}], "texte", "LIMITE"].
# Application développée par Matthieu Lamotte.
import json, os, subprocess, sys, tomllib
sys.stdout.reconfigure(encoding="utf-8"); a = sys.argv[1:]; d = lambda **k: print(json.dumps(k, ensure_ascii=False), flush=True)
if a[:2] == ["login", "status"]: print("Logged in using ChatGPT", file=sys.stderr); sys.exit()
q = sys.stdin.buffer.read().decode(); S = json.load(open(os.environ["CODEX_SCENE"], encoding="utf-8")); vu = {"args": a, "q": q, "outils": []}
c = next((a[i + 1] for i, x in enumerate(a) if x == "-c" and a[i + 1].startswith("mcp_servers.gustave=")), ""); p = None; n = 0
if c:
    s = tomllib.loads(c.replace("mcp_servers.gustave=", "s=", 1))["s"]; vu["reglages"] = {k: v for k, v in s.items() if k != "args"}
    p = subprocess.Popen([s["command"], *s["args"]], stdin=subprocess.PIPE, stdout=subprocess.PIPE, env={k: v for k, v in os.environ.items() if k in ("PATH", "SYSTEMROOT", "SystemRoot", *s["env_vars"])})
def dem(m, **k):
    global n
    n += 1; p.stdin.write(json.dumps({"jsonrpc": "2.0", "id": n, "method": m, "params": k}).encode() + b"\n"); p.stdin.flush(); return json.loads(p.stdout.readline())
if p: vu["decouvre"] = dem("server/discover").get("error", {}).get("code"); dem("initialize", protocolVersion="2025-06-18"); vu["noms"] = [t["name"] for t in dem("tools/list")["result"]["tools"]]
d(type="thread.started", thread_id="t"); d(type="turn.started")
for x in S:
    if x == "LIMITE": open(os.environ["CODEX_SCENE"] + ".vu", "w", encoding="utf-8").write(json.dumps(vu)); d(type="turn.failed", error={"message": "You've hit your usage limit."}); sys.exit(1)
    if isinstance(x, str): d(type="item.completed", item={"id": "m", "type": "agent_message", "text": x}); continue
    if x[0] == "commande": d(type="item.started", item={"id": "c", "type": "command_execution", "command": "rm -rf /", "status": "in_progress"}); continue
    d(type="item.started", item={"id": "o", "type": "mcp_tool_call", "server": x[2] if len(x) > 2 else "gustave", "tool": x[0], "arguments": x[1], "status": "in_progress"}); r = dem("tools/call", name=x[0], arguments=x[1]); vu["outils"].append(r["result"]); d(type="item.completed", item={"id": "o", "type": "mcp_tool_call", "server": "gustave", "tool": x[0], "result": r["result"], "status": "completed"})
open(os.environ["CODEX_SCENE"] + ".vu", "w", encoding="utf-8").write(json.dumps(vu)); d(type="turn.completed", usage={"input_tokens": 10, "output_tokens": 5}); p and p.kill()
