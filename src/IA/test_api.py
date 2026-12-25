"""Contrôles locaux du contrat HTTP et de la parité avec le notebook."""
import unittest

from fastapi.testclient import TestClient

from src.IA.api import app


class PredictionTest(unittest.TestCase):
    def test_prediction(self):
        with TestClient(app) as client:
            self.assertEqual(client.get("/health").json()["status"], "ok")
            rep = client.post("/predict", json={"moyenne": 14, "presence": 75},
                              headers={"Origin": "http://localhost:8081"})
            self.assertEqual(rep.status_code, 200)
            self.assertEqual(rep.headers["access-control-allow-origin"], "http://localhost:8081")
            data = rep.json()
            self.assertAlmostEqual(data["probabilite_reussite"], 0.483868, places=6)
            self.assertAlmostEqual(data["probabilite_reussite"] + data["probabilite_echec"], 1)
            self.assertFalse(data["signal_confirme"])
            for cas in ({"presence": 0}, {"moyenne": 0}, {"moyenne": 20, "presence": 100}):
                self.assertEqual(client.post("/predict", json=cas).status_code, 200)
            for cas in ({}, {"moyenne": -1}, {"presence": 101}, {"moyenne": 21},
                        {"moyenne": 15, "nom": "Test"}, {"presence": False}):
                self.assertEqual(client.post("/predict", json=cas).status_code, 422)
