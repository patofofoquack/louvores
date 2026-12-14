#!/usr/bin/env python3
"""Bancada local de testes do Louvores. Apenas 127.0.0.1; não escreve em produção."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urlparse
from zipfile import ZipFile
from tempfile import TemporaryDirectory
import json, shutil, hashlib, os, threading

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / ".testing-local"
WORK = DATA / "workspace"
DATA.mkdir(exist_ok=True)
WORK.mkdir(exist_ok=True)
BRANCH = "testing"
ZIP_URL = "https://github.com/patofofoquack/louvores/archive/refs/heads/testing.zip"
API_URL = "https://api.github.com/repos/patofofoquack/louvores/commits/testing"
PORT = 8765
LOCK = threading.Lock()
# Nunca copiar configurações secretas, histórico, dados locais nem o Apps Script oficial.
ALLOWED = {"index.html", "catalogo.json", "manifest.webmanifest", "service-worker.js"}
ALLOWED_TESTING = {"revisor-correspondencias.html", "local-dashboard.html"}
LIMIT = 15 * 1024 * 1024

def fetch_bytes(url):
    with urlopen(Request(url, headers={"User-Agent": "Louvores-Testing-Updater", "Accept": "application/vnd.github+json"}), timeout=25) as r:
        b = r.read(LIMIT + 1)
    if len(b) > LIMIT:
        raise ValueError("Download excede limite de segurança")
    return b

def check_update():
    obj = json.loads(fetch_bytes(API_URL))
    sha = obj["sha"]
    info = DATA / "version.json"
    local = json.loads(info.read_text("utf-8")) if info.exists() else {}
    return {"remote": sha[:12], "current": local.get("sha", "")[:12], "available": local.get("sha") != sha, "sha": sha}

def apply_update():
    with LOCK:
        status = check_update()
        if not status["available"]:
            return {"updated": False, **status}
        blob = fetch_bytes(ZIP_URL)
        with TemporaryDirectory(prefix="louvores-testing-") as d:
            staging = Path(d)
            with ZipFile(__import__("io").BytesIO(blob)) as z:
                members = z.infolist()
                for m in members:
                    parts = Path(m.filename).parts
                    if len(parts) < 2 or m.is_dir():
                        continue
                    rel = Path(*parts[1:])
                    if rel.is_absolute() or ".." in rel.parts:
                        raise ValueError("Arquivo inseguro no pacote")
                    ok = str(rel).replace("\\", "/") in ALLOWED or (len(rel.parts)==2 and rel.parts[0]=="testing" and rel.name in ALLOWED_TESTING)
                    if not ok:
                        continue
                    if m.file_size > LIMIT:
                        raise ValueError("Arquivo excessivamente grande")
                    target = staging / rel
                    target.parent.mkdir(parents=True, exist_ok=True)
                    with z.open(m) as src, target.open("wb") as out:
                        shutil.copyfileobj(src, out)
            files = [p for p in staging.rglob("*") if p.is_file()]
            if not files or not (staging/"index.html").exists():
                raise ValueError("Pacote incompleto; instalação atual preservada")
            # Atualização em arquivos de código; nunca tocar em .testing-local/dados.
            for src in files:
                dest = WORK / src.relative_to(staging)
                dest.parent.mkdir(parents=True, exist_ok=True)
                temp = dest.with_suffix(dest.suffix + ".tmp")
                shutil.copy2(src, temp)
                os.replace(temp, dest)
        (DATA/"version.json").write_text(json.dumps({"sha":status["sha"]},indent=2),encoding="utf-8")
        return {"updated":True, "current":status["remote"], "files":len(files)}

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*a,**kw):
        super().__init__(*a, directory=str(ROOT/"testing"), **kw)
    def do_GET(self):
        route = urlparse(self.path).path
        if route == "/":
            self.path = "/local-dashboard.html"
        if route == "/api/status":
            try: self.reply(200,check_update())
            except Exception as e: self.reply(503,{"error":str(e)})
            return
        if route.startswith("/workspace/"):
            rel = route.removeprefix("/workspace/")
            file = (WORK/rel).resolve()
            if not file.is_relative_to(WORK.resolve()) or not file.is_file():
                self.send_error(404);return
            # Não servir o site Stable como uma versão funcional de Testing antes do backend isolado.
            if rel == "index.html":
                self.send_error(403,"Backend de testes ainda não configurado")
                return
            import mimetypes
            body=file.read_bytes()
            self.send_response(200);self.send_header("Content-Type",mimetypes.guess_type(str(file))[0] or "application/octet-stream");self.send_header("Content-Length",str(len(body)));self.end_headers();self.wfile.write(body);return
        super().do_GET()
    def do_POST(self):
        if urlparse(self.path).path!="/api/update":
            self.send_error(404);return
        if self.headers.get("Origin") not in (None,"http://127.0.0.1:8765","http://localhost:8765"):
            self.send_error(403);return
        if self.headers.get("Content-Length") not in ("0",None):
            self.send_error(400);return
        try:self.reply(200,apply_update())
        except Exception as e:self.reply(503,{"error":str(e)})
    def reply(self,code,value):
        b=json.dumps(value,ensure_ascii=False).encode("utf-8")
        self.send_response(code);self.send_header("Content-Type","application/json; charset=utf-8");self.send_header("Cache-Control","no-store");self.send_header("Content-Length",str(len(b)));self.end_headers();self.wfile.write(b)

if __name__=="__main__":
    print("Louvores Testing: http://127.0.0.1:%d"%PORT)
    ThreadingHTTPServer(("127.0.0.1",PORT),Handler).serve_forever()
