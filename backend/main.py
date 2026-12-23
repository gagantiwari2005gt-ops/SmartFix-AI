import sqlite3, os, secrets, hashlib, json, re, time, threading, webbrowser
from pathlib import Path
from contextlib import contextmanager
from fastapi import FastAPI, Request, Response, HTTPException, Depends, UploadFile, Form
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware
from . import rag
from .guides import guides

ROOT = Path(__file__).resolve().parents[1]
DATA = Path(os.getenv("SMARTFIX_DATA", str(Path.home() / ".smartfix-ai")))
DATA.mkdir(parents=True, exist_ok=True)
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(
    TrustedHostMiddleware, allowed_hosts=["127.0.0.1", "localhost", "testserver"]
)


@contextmanager
def db():
    c = sqlite3.connect(DATA / "local.sqlite", timeout=12)
    c.row_factory = sqlite3.Row
    try:
        with c:
            yield c
    finally:
        c.close()


def many(c, s, *args):
    return [dict(x) for x in c.execute(s, args)]


def fail(msg, status=400):
    raise HTTPException(status, msg)


def field(d, k, size=100):
    x = d.get(k)
    if not isinstance(x, str) or not 0 < len(x.strip()) <= size:
        fail("Check " + k)
    return x.strip()


with db() as c:
    c.executescript("""
    CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY,email TEXT UNIQUE,pw BLOB,salt BLOB,admin INT);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,uid INT,expiry INT);
    CREATE TABLE IF NOT EXISTS devices(id INTEGER PRIMARY KEY,brand TEXT,kind TEXT,model TEXT,starter INT, UNIQUE(brand,kind,model));
    CREATE TABLE IF NOT EXISTS docs(id INTEGER PRIMARY KEY,dev INT,title TEXT,url TEXT,digest TEXT, UNIQUE(dev,digest));
    CREATE TABLE IF NOT EXISTS chunks(doc INT,page INT,body TEXT,steps TEXT);
    CREATE TABLE IF NOT EXISTS saved(uid INT,dev INT,PRIMARY KEY(uid,dev));
    CREATE TABLE IF NOT EXISTS messages(id INTEGER PRIMARY KEY AUTOINCREMENT,uid INT,dev INT,q TEXT,ans TEXT,feedback INT,done TEXT DEFAULT '[]',created TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE INDEX IF NOT EXISTS hist ON messages(uid,dev);
    """)
    for brand, kind, model, title, url, *steps in guides:
        c.execute(
            "INSERT OR IGNORE INTO devices VALUES(NULL,?,?,?,1)", (brand, kind, model)
        )
        dev = c.execute(
            "SELECT id FROM devices WHERE brand=? AND kind=? AND model=?",
            (brand, kind, model),
        ).fetchone()[0]
        cur = c.execute(
            "INSERT OR IGNORE INTO docs VALUES(NULL,?,?,?,?)", (dev, title, url, url)
        )
        if cur.rowcount:
            c.execute(
                "INSERT INTO chunks VALUES(?,NULL,?,?)",
                (cur.lastrowid, title + ". " + " ".join(steps[0]), json.dumps(steps)),
            )
    c.execute(
        "INSERT OR IGNORE INTO devices VALUES(NULL,'realme','Phone','Narzo 30 Pro',0)"
    )
attempts = []


@app.middleware("http")
async def guard(req: Request, call_next):
    if req.method != "GET" and req.headers.get("x-smartfix") != "local":
        return Response(status_code=403)
    if int(req.headers.get("content-length", "0")) > 13000000:
        return Response(status_code=413)
    r = await call_next(req)
    r.headers["X-Content-Type-Options"] = "nosniff"
    r.headers["Content-Security-Policy"] = (
        "default-src 'self'; connect-src 'self' https://overpass-api.de; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'"
    )
    r.headers["Cache-Control"] = "no-store"
    return r


def user(req: Request):
    with db() as c:
        u = c.execute(
            "SELECT id,email,admin FROM users JOIN sessions ON users.id=sessions.uid WHERE token=? AND expiry>?",
            (req.cookies.get("sf"), time.time()),
        ).fetchone()
    if not u:
        fail("Please sign in.", 401)
    return dict(u)


def admin(u=Depends(user)):
    if not u["admin"]:
        fail("Admin required", 403)
    return u


@app.get("/api/health")
def health():
    with db() as c:
        return dict(
            ok=True,
            first=not c.execute("SELECT 1 FROM users").fetchone(),
            ai=bool(rag.KEY),
            ocr=bool(rag.shutil.which("tesseract")),
        )


@app.post("/api/auth")
def auth(d: dict, r: Response):
    now = time.time()
    attempts[:] = [t for t in attempts if t > now - 60]
    if len(attempts) >= 18:
        fail("Try again in one minute.", 429)
    attempts.append(now)
    email = field(d, "email", 200).lower()
    pw = d.get("password", "")
    if (
        not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email)
        or not isinstance(pw, str)
        or not 10 <= len(pw) <= 200
    ):
        fail("Use an email and 10–200 character password.")
    with db() as c:
        c.execute("BEGIN IMMEDIATE")
        u = c.execute("SELECT * FROM users WHERE email=?", (email,)).fetchone()
        salt = u["salt"] if u else secrets.token_bytes(16)
        digest = hashlib.scrypt(
            pw.encode(), salt=salt, n=2**15, r=8, p=2, maxmem=100000000
        )
        if d.get("register"):
            if u:
                fail("Email already registered.")
            uid = c.execute(
                "INSERT INTO users VALUES(NULL,?,?,?,(SELECT COUNT(*)=0 FROM users))",
                (email, digest, salt),
            ).lastrowid
        else:
            if not u or not secrets.compare_digest(u["pw"], digest):
                fail("Check email and password.")
            uid = u["id"]
        tok = secrets.token_urlsafe(36)
        c.execute("DELETE FROM sessions WHERE expiry<?", (now,))
        c.execute("INSERT INTO sessions VALUES(?,?,?)", (tok, uid, now + 86400))
        r.set_cookie("sf", tok, httponly=True, samesite="strict", max_age=86400)
    return True


@app.post("/api/logout")
def logout(req: Request, r: Response):
    with db() as c:
        c.execute("DELETE FROM sessions WHERE token=?", (req.cookies.get("sf"),))
    r.delete_cookie("sf")
    return True


@app.get("/api/me")
def me(u=Depends(user)):
    with db() as c:
        return dict(
            **u,
            devices=many(
                c,
                "SELECT devices.*,min(docs.title) AS topic,count(docs.id) AS count FROM devices LEFT JOIN docs ON docs.dev=devices.id GROUP BY devices.id ORDER BY starter DESC,devices.id",
            ),
            saved=[
                x[0] for x in c.execute("SELECT dev FROM saved WHERE uid=?", (u["id"],))
            ]
        )


@app.post("/api/save/{dev}")
def save(dev: int, u=Depends(user)):
    with db() as c:
        if not c.execute(
            "DELETE FROM saved WHERE uid=? AND dev=?", (u["id"], dev)
        ).rowcount:
            c.execute(
                "INSERT INTO saved SELECT ?,id FROM devices WHERE id=?", (u["id"], dev)
            )
    return True


@app.get("/api/history")
def history(u=Depends(user)):
    with db() as c:
        h = many(
            c, "SELECT * FROM messages WHERE uid=? ORDER BY id DESC LIMIT 100", u["id"]
        )
        for x in h:
            x.update(ans=json.loads(x["ans"]), done=json.loads(x["done"]))
        return h


@app.post("/api/chat/{dev}")
def chat(dev: int, d: dict, u=Depends(user)):
    q = field(d, "q", 700)
    lang = d.get("lang", "English")
    if lang not in rag.LANG:
        fail("Unsupported language")
    with db() as c:
        device = c.execute(
            "SELECT brand,kind,model FROM devices WHERE id=?", (dev,)
        ).fetchone()
        if not device:
            fail("Select device")
        rows = many(
            c,
            "SELECT title,url,page,body,steps FROM docs JOIN chunks ON doc=docs.id WHERE dev=?",
            dev,
        )
        prev = c.execute(
            "SELECT q FROM messages WHERE uid=? AND dev=? ORDER BY id DESC LIMIT 1",
            (u["id"], dev),
        ).fetchone()
    ans = rag.response(
        q,
        lang,
        rows,
        d.get("cloud") is True,
        prev[0] if prev else "",
        device=dict(device),
    )
    with db() as c:
        return c.execute(
            "INSERT INTO messages(uid,dev,q,ans) VALUES(?,?,?,?)",
            (u["id"], dev, q, json.dumps(ans)),
        ).lastrowid


@app.post("/api/message/{mid}")
def update(mid: int, d: dict, u=Depends(user)):
    with db() as c:
        args = (mid, u["id"])
        if d.get("delete"):
            c.execute("DELETE FROM messages WHERE id=? AND uid=?", args)
        if d.get("feedback") in (1, -1):
            c.execute(
                "UPDATE messages SET feedback=? WHERE id=? AND uid=?",
                (d["feedback"], *args),
            )
        if isinstance(d.get("done"), list):
            c.execute(
                "UPDATE messages SET done=? WHERE id=? AND uid=?",
                (json.dumps([v for v in range(6) if v in d["done"]]), *args),
            )
    return True


@app.get("/api/admin")
def stats(u=Depends(admin)):
    with db() as c:
        return dict(
            docs=many(c, "SELECT id,title,dev,url FROM docs"),
            counts=[
                c.execute("SELECT count(*) FROM " + s).fetchone()[0]
                for s in [
                    "users",
                    "messages",
                    "messages WHERE feedback=1",
                    "messages WHERE feedback=-1",
                ]
            ],
        )


@app.post("/api/device")
def add(d: dict, u=Depends(admin)):
    try:
        with db() as c:
            return c.execute(
                "INSERT INTO devices VALUES(NULL,?,?,?,0)",
                tuple(field(d, k, 60) for k in ["brand", "kind", "model"]),
            ).lastrowid
    except sqlite3.IntegrityError:
        fail("Device already exists")


@app.delete("/api/device/{dev}")
def remove(dev: int, u=Depends(admin)):
    with db() as c:
        if (
            c.execute("SELECT 1 FROM docs WHERE dev=?", (dev,)).fetchone()
            or c.execute("SELECT 1 FROM messages WHERE dev=?", (dev,)).fetchone()
        ):
            fail("Device has guides or history.")
        c.execute("DELETE FROM devices WHERE starter=0 AND id=?", (dev,))
        c.execute("DELETE FROM saved WHERE dev=?", (dev,))
    return True


@app.post("/api/upload/{dev}")
def upload(dev: int, file: UploadFile, u=Depends(admin)):
    with db() as c:
        if not c.execute(
            "SELECT 1 FROM devices WHERE id=? AND starter=0", (dev,)
        ).fetchone():
            fail("Add the exact model first.")
    raw = file.file.read(12000001)
    if len(raw) > 12000000:
        fail("Maximum 12 MB")
    try:
        parts = rag.chunks(raw)
    except Exception:
        fail("Use an unlocked text PDF, up to 500 pages. Scans need OCR first.")
    try:
        with db() as c:
            doc = c.execute(
                "INSERT INTO docs VALUES(NULL,?,?,'',?)",
                (
                    dev,
                    Path(file.filename or "Manual.pdf").name[:120],
                    hashlib.sha256(raw).hexdigest(),
                ),
            ).lastrowid
            c.executemany(
                "INSERT INTO chunks VALUES(?,?,?,NULL)", [(doc, *p) for p in parts]
            )
    except sqlite3.IntegrityError:
        fail("Already indexed")
    return len(parts)


@app.delete("/api/docs/{doc}")
def delete(doc: int, u=Depends(admin)):
    with db() as c:
        if c.execute("DELETE FROM docs WHERE id=? AND url=''", (doc,)).rowcount:
            c.execute("DELETE FROM chunks WHERE doc=?", (doc,))
    return True


@app.post("/api/image")
def image(file: UploadFile, cloud: bool = Form(False), u=Depends(user)):
    raw = file.file.read(5000001)
    if len(raw) > 5000000:
        fail("Maximum 5 MB")
    try:
        return rag.read_image(raw, cloud)
    except Exception:
        fail("Image reading failed. Check OCR or Gemini settings, or type the code.")


@app.post("/api/visual/{dev}")
def visual_check(
    dev: int,
    file: UploadFile,
    lang: str = Form("English"),
    cloud: bool = Form(False),
    u=Depends(user),
):
    from .visual import inspect

    if not cloud or not rag.KEY:
        fail("Enable Gemini and approve the photo first.")
    if lang not in rag.LANG:
        fail("Select a supported language.")
    with db() as c:
        device = c.execute(
            "SELECT brand,kind,model FROM devices WHERE id=?", (dev,)
        ).fetchone()
    if not device:
        fail("Select a device.")
    raw = file.file.read(5000001)
    if len(raw) > 5000000:
        fail("Maximum 5 MB.")
    try:
        ans = inspect(raw, dict(device), lang)
    except rag.GeminiIssue as e:
        fail("Photo check unavailable · " + str(e), 502)
    except Exception:
        fail("Check the image (JPG, PNG or WebP, up to 16 MP) and try again.")
    with db() as c:
        return c.execute(
            "INSERT INTO messages(uid,dev,q,ans) VALUES(?,?,?,?)",
            (u["id"], dev, "Visual check · " + device["model"], json.dumps(ans)),
        ).lastrowid


app.mount(
    "/", StaticFiles(directory=ROOT / "frontend/dist", html=True, check_dir=False)
)
if __name__ == "__main__":
    import uvicorn

    if os.getenv("OPEN_BROWSER"):
        threading.Timer(2, lambda: webbrowser.open("http://127.0.0.1:8765")).start()
    uvicorn.run(app, host="127.0.0.1", port=8765)
