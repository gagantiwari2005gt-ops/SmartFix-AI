"""SmartFix V4 single-worker Render demo. Keep this file beside Start.bat."""
import os
import secrets
from collections import deque
from time import monotonic
from fastapi import Request, Response
from starlette.middleware.trustedhost import TrustedHostMiddleware

host = os.environ["RENDER_EXTERNAL_HOSTNAME"].strip().lower()
password = os.environ["DEMO_PASSWORD"]
if not host.endswith(".onrender.com") or len(password) < 16 or not password.isascii():
    raise RuntimeError("Use a Render web service and generate a long DEMO_PASSWORD.")
os.environ["SMARTFIX_DATA"] = "/tmp/smartfix-render-demo"
from backend.main import app, db

for layer in app.user_middleware:
    if layer.cls is TrustedHostMiddleware:
        layer.kwargs["allowed_hosts"] = [host]
        break
else:
    raise RuntimeError("Expected V4 host middleware")

with db() as conn:
    conn.executescript("""
    UPDATE users SET admin=0;
    CREATE TRIGGER IF NOT EXISTS demo_no_admin AFTER INSERT ON users
    BEGIN UPDATE users SET admin=0 WHERE id=NEW.id; END;
    """)

import base64
expected = b"Basic " + base64.b64encode(("demo:" + password).encode())
recent = deque()

@app.middleware("http")
async def demo_access(request: Request, call_next):
    path = request.url.path
    if path == "/healthz" and request.method == "GET":
        return Response("OK")
    if not secrets.compare_digest(request.headers.get("authorization", "").encode(), expected):
        return Response("Demo login required", 401, headers={
            "WWW-Authenticate": 'Basic realm="SmartFix demo"', "Cache-Control": "no-store"})
    if request.method == "POST" and path.startswith(("/api/chat/", "/api/visual/", "/api/image")):
        now = monotonic()
        while recent and now - recent[0] >= 60:
            recent.popleft()
        if len(recent) >= 6:
            return Response('{"detail":"Demo limit. Try again in one minute."}', 429,
                            media_type="application/json")
        recent.append(now)
    result = await call_next(request)
    if path == "/api/health" and result.status_code == 200:
        import json
        from fastapi.responses import JSONResponse
        info = json.loads(b"".join([chunk async for chunk in result.body_iterator]))
        info["first"] = False
        return JSONResponse(info, headers={"Cache-Control":"no-store"})
    if "set-cookie" in result.headers:
        result.headers["set-cookie"] += "; Secure"
    return result

# The prebuilt local edition has a device-local storage notice.
from pathlib import Path
for script in (Path(__file__).resolve().parent / "frontend/dist/assets").glob("*.js"):
    original = script.read_bytes()
    revised = original.replace(b"Your history stays on this computer.",
        b"Temporary cloud demo. Use a test email and unique password. Accounts and history can reset.")
    if revised != original:
        script.write_bytes(revised)
