from test_app import register, client, rag
from unittest.mock import patch
from PIL import Image
import unittest, io


class Visual(unittest.TestCase):
    def test_consent(self):
        c = client()
        register(c, "phototest@example.org")
        b = io.BytesIO()
        Image.new("RGB", (80, 80)).save(b, "PNG")

        def ask(cloud=True, raw=b.getvalue()):
            return c.post(
                "/api/visual/1",
                files={"file": ("test.png", raw)},
                data={"lang": "Hinglish", "cloud": str(cloud)},
            )

        with patch.object(rag, "KEY", "test"), patch.object(rag, "generate") as g:
            self.assertEqual(ask(False).status_code, 400)
            self.assertEqual(ask(True, b"bad").status_code, 400)
            g.assert_not_called()
            for label, want in [
                ("crack", "crack"),
                ("hazard", "hazard"),
                ("untrusted output", "unclear"),
            ]:
                g.return_value = label
                self.assertTrue(ask().is_success)
                result = c.get("/api/history").json()[0]["ans"]
                self.assertEqual(result["visual"], want)
                self.assertEqual(result["mode"] == "Safety", want == "hazard")
