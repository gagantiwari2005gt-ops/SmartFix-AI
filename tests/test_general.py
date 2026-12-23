import unittest, json, httpx
from unittest.mock import patch
from test_app import client, register, rag


class General(unittest.TestCase):
    def test_chat(self):
        c = client()
        self.assertTrue(register(c, "fallback@example.org").is_success)

        def ask(dev, q, cloud=True, lang="Hinglish"):
            r = c.post(f"/api/chat/{dev}", json=dict(q=q, lang=lang, cloud=cloud))
            self.assertTrue(r.is_success)
            return c.get("/api/history").json()[0]["ans"]

        q = "mera samsung phone ki flash light ni chl ri hai"
        with patch.object(rag, "KEY", "dummy"), patch.object(rag.httpx, "post") as post:
            self.assertEqual(ask(1, q, False)["mode"], "No match")
            self.assertEqual(ask(1, "battery se dhua aa raha hai")["mode"], "Safety")
            self.assertEqual(ask(1, "phir kya karu")["mode"], "Safety")
            w = ask(3, "Washer error UE")
            self.assertIn("unlock", w["steps"][0])
            post.assert_not_called()

            def reply(steps):
                post.return_value = httpx.Response(
                    200,
                    json={
                        "candidates": [
                            {
                                "content": {
                                    "parts": [{"text": json.dumps(dict(steps=steps))}]
                                }
                            }
                        ]
                    },
                )

            reply(["Camera app band karo"])
            for dev, brand, lang in [
                (1, "Samsung", "Hinglish"),
                (4, "Apple", "English"),
                (14, "realme", "Hindi"),
            ]:
                a = ask(dev, q if dev == 1 else "torch", True, lang)
                self.assertTrue(a["mode"].startswith("Gemini ·"), a)
                self.assertFalse(a["refs"])
                self.assertEqual(a["steps"], ["Camera app band karo"])
                prompt = post.call_args.kwargs["json"]["contents"][0]["parts"][0][
                    "text"
                ]
                self.assertIn(brand, prompt)
                self.assertIn(lang, prompt)
                self.assertNotIn("fallback@example.org", prompt)
            reply(["Use power saving mode"])
            a = ask(1, "Battery drain")
            self.assertTrue(a["refs"])
            self.assertEqual(a["steps"], ["Use power saving mode [1]"])
            reply(["Open the rear cover"])
            self.assertEqual(ask(1, q)["mode"], "Check with support")
            post.return_value = httpx.Response(503, json={})
            self.assertIn("HTTP 503", ask(1, q)["mode"])
            with patch.object(rag, "KEY", ""):
                self.assertEqual(ask(1, q)["mode"], "No match")
