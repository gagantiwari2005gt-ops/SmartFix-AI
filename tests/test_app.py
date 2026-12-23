import os, tempfile, unittest, io
from pathlib import Path

scratch = tempfile.TemporaryDirectory()
os.environ.update(SMARTFIX_DATA=scratch.name, GEMINI_API_KEY="")
from fastapi.testclient import TestClient
from backend.main import app, ROOT, rag


def client():
    return TestClient(app, headers={"X-SmartFix": "local"})


def register(c, email):
    return c.post(
        "/api/auth", json=dict(email=email, password="example-123456", register=True)
    )


class TestLocal(unittest.TestCase):
    def test_flow(self):
        a, b = client(), client()
        self.assertEqual(a.get("/api/admin").status_code, 401)
        self.assertTrue(register(a, "admin@example.org").is_success)
        self.assertTrue(register(b, "user@example.org").is_success)
        self.assertEqual(b.get("/api/admin").status_code, 403)
        self.assertEqual(b.post("/api/device", json={}).status_code, 403)
        dev = a.post(
            "/api/device",
            json=dict(brand="DemoLab", kind="Audio", model="Practice One"),
        ).json()
        data = (ROOT / "product_manuals/Practice-Speaker.pdf").read_bytes()

        def upload():
            return a.post(
                "/api/upload/" + str(dev), files={"file": ("Practice.pdf", data)}
            )

        self.assertEqual(upload().json(), 2)
        self.assertEqual(upload().status_code, 400)

        def ask(i, q, lang="English"):
            r = a.post("/api/chat/" + str(i), json=dict(q=q, lang=lang))
            self.assertTrue(r.is_success)
            return a.get("/api/history").json()[0]["ans"]

        self.assertEqual(ask(dev, "E17")["refs"][0]["page"], 2)
        self.assertEqual(ask(dev, "Bluetooth pairing")["refs"][0]["page"], 1)
        self.assertFalse(ask(1, "E17")["refs"])
        self.assertFalse(ask(dev, "E18")["refs"])
        self.assertEqual(ask(1, "swollen battery")["mode"], "Safety")
        self.assertEqual(
            ask(4, "battery")["refs"][0]["url"].split("/")[2], "support.apple.com"
        )
        self.assertFalse(b.get("/api/history").json())
        m = a.get("/api/history").json()[0]["id"]
        b.post("/api/message/" + str(m), json={"delete": True})
        self.assertEqual(a.get("/api/history").json()[0]["id"], m)
        doc = a.get("/api/admin").json()["docs"][-1]["id"]
        a.delete("/api/docs/" + str(doc))
        self.assertFalse(ask(dev, "E17")["refs"])
        a.post("/api/logout")
        self.assertEqual(a.get("/api/history").status_code, 401)

    def test_topics(self):
        from backend.guides import guides

        for g, qs in zip(
            guides,
            [
                [
                    "battery",
                    "battery draining",
                    "power saving",
                    "बैटरी",
                    "charge",
                    "battery jaldi khatam",
                ],
                ["sound", "No audio", "TV volume", "awaaz", "आवाज़", "mute"],
                ["UB", "UE", "spin", "unbalanced", "uneven", "स्पिन"],
                ["battery", "बैटरी", "power", "charge", "drain", "brightness"],
                [
                    "battery",
                    "charge",
                    "drain",
                    "बैटरी",
                    "power saving",
                    "battery backup",
                ],
            ],
        ):
            for q in qs:
                self.assertTrue(
                    rag.rank(q, [dict(body=g[3] + " " + " ".join(g[5]))]), q
                )

    def test_ai_response_contract(self):
        from unittest.mock import patch

        rows = [
            dict(
                body="Battery drain instructions",
                steps=None,
                page=2,
                title="Guide",
                url="",
            )
        ]
        with patch.object(rag, "KEY", "test"), patch.object(
            rag, "generate", return_value='[{"text":"Example","source":1}]'
        ):
            self.assertEqual(
                rag.response("battery", "English", rows, True)["steps"], ["Example [1]"]
            )
        with patch.object(rag, "KEY", "test"), patch.object(
            rag, "generate", return_value='[{"text":"Example","source":6}]'
        ):
            self.assertIn(
                "unavailable", rag.response("battery", "English", rows, True)["mode"]
            )

    def test_local_ocr(self):
        if not rag.shutil.which("tesseract"):
            self.skipTest("Tesseract unavailable")
        from PIL import Image, ImageDraw, ImageFont

        im = Image.new("RGB", (600, 150), "white")
        ImageDraw.Draw(im).text(
            (30, 25), "ERROR E17", font=ImageFont.load_default(size=72), fill="black"
        )
        b = io.BytesIO()
        im.save(b, "PNG")
        self.assertIn("E17", rag.read_image(b.getvalue(), False))
