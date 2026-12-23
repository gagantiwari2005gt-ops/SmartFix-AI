from test_app import rag, client, register
import unittest, httpx
from unittest.mock import patch


class Charge(unittest.TestCase):
    def test_retry(self):
        c = client()
        register(c, "charge@example.org")

        def ask(q, cloud=True, dev=5):
            assert c.post(
                f"/api/chat/{dev}", json=dict(q=q, lang="Hinglish", cloud=cloud)
            ).is_success
            return c.get("/api/history").json()[0]["ans"]

        with patch.object(rag, "KEY", "test"), patch.object(
            rag.time, "sleep"
        ), patch.object(rag.httpx, "post") as p:
            q = "My Realme phone is charging very slowly."
            busy = httpx.Response(503, json={})
            p.return_value = busy
            a = ask(q)
            print(a)
            assert (
                p.call_count == 3 and "503" in a["mode"] and "charger" in a["steps"][0]
            )
            assert (
                "Slow charging"
                in ask("Mera phone slow charge hota hai", False, 14)["refs"][0]["title"]
            )
            assert (
                "Slow charging"
                in ask("चार्जिंग बहुत धीमी है", False)["refs"][0]["title"]
            )
            assert (
                ask("Battery drains too fast", False)["refs"][0]["title"]
                == "Battery drain"
            )
            assert not ask(q, False, 1)["refs"]
            assert p.call_count == 3
            p.side_effect = [
                busy,
                httpx.Response(
                    200,
                    json=dict(
                        candidates=[
                            dict(
                                content=dict(
                                    parts=[
                                        dict(text='{"steps":["Use original charger"]}')
                                    ]
                                )
                            )
                        ]
                    ),
                ),
            ]
            assert ask(q)["mode"] == "Gemini" and p.call_count == 5
