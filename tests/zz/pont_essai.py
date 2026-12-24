# vrai pont, faux moteur : le code affiché va dans /tmp/zz/pont.code
import http.server,json,os,sys,tempfile,threading,time
os.environ["HOME"]=tempfile.mkdtemp(); R="/home/claude/suite-xiii/gustave/poste"; sys.path[:0]=[R,R+"/compat"]; sys.dont_write_bytecode=True
from xiii import gustave as G, pont as P
class M(http.server.BaseHTTPRequestHandler):
    def log_message(s,*a): pass
    def do_GET(s): s.send_response(200); s.end_headers()
    def do_POST(s):
        d=json.loads(s.rfile.read(int(s.headers["Content-Length"]))); open("/tmp/zz/pont.req","w").write(json.dumps(d)); t='{"t":["ok"]}' if d.get("response_format") else "OK depuis GUSTAVE"
        s.send_response(200); s.send_header("Content-Type","text/event-stream" if d["stream"] else "application/json"); s.end_headers()
        if d["stream"]:
            for m in t.split(" "): s.wfile.write(b"data: "+json.dumps({"choices":[{"delta":{"content":m+" "}}]}).encode()+b"\n\n"); s.wfile.flush(); time.sleep(.05)
        else: s.wfile.write(json.dumps({"choices":[{"message":{"content":t}}]}).encode())
m=http.server.ThreadingHTTPServer(("127.0.0.1",0),M); threading.Thread(target=m.serve_forever,daemon=True).start(); G.PORT=m.server_port; G.ecrire_etat(actif="leger",etape="pret")
P.montrer=lambda c,n: open("/tmp/zz/pont.code","w").write(c); assert P.ouvrir(); print("pret",flush=True); time.sleep(600)
