"""Service local d'inférence EduPredict. Aucun accès aux bases scolaires."""
import json
import os
from contextlib import asynccontextmanager
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field, model_validator

ROOT = Path(__file__).resolve().parent
VARIABLES = ["Previous Grades", "Attendance Rate"]


class Indicateurs(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, allow_inf_nan=False)
    moyenne: float | None = Field(default=None, ge=0, le=20)
    presence: float | None = Field(default=None, ge=0, le=100)

    @model_validator(mode="after")
    def verifier_entrees(self):
        if self.moyenne is None and self.presence is None:
            raise ValueError("Une moyenne ou une présence est nécessaire.")
        return self


class Prediction(BaseModel):
    modele: str
    signal_confirme: bool
    probabilite_reussite: float = Field(ge=0, le=1)
    probabilite_echec: float = Field(ge=0, le=1)


@asynccontextmanager
async def demarrage(app: FastAPI):
    # Charger uniquement le fichier local de confiance produit par le notebook.
    selection = json.loads((ROOT / "resultats/selection.json").read_text(encoding="utf-8"))
    if selection["sklearn"] != sklearn.__version__ or selection["variables"] != VARIABLES:
        raise RuntimeError("Version ou variables incompatibles avec le modèle d’EduPredict.")
    modele = joblib.load(ROOT / "modeles/candidat.joblib")
    if list(modele.feature_names_in_) != VARIABLES or list(modele.classes_) != [0, 1]:
        raise RuntimeError("Colonnes ou classes inattendues.")
    app.state.modele = modele
    app.state.info = {cle: selection[cle] for cle in ("modele", "signal_confirme")}
    yield


app = FastAPI(title="EduPredict IA", lifespan=demarrage)
origines = [f"http://{h}:{p}" for h in ("localhost", "127.0.0.1") for p in (8081, 8082)]
app.add_middleware(
    CORSMiddleware,
    allow_origins=[s.strip() for s in os.getenv("EDUPREDICT_ORIGINS", ",".join(origines)).split(",")],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/health")
def sante(request: Request):
    return {"status": "ok", **request.app.state.info}


@app.post("/predict")
def predire(indicateurs: Indicateurs, request: Request) -> Prediction:
    # Même échelle que predire.ipynb. Le pipeline impute les valeurs manquantes.
    note = np.nan if indicateurs.moyenne is None else 5 * indicateurs.moyenne
    taux = np.nan if indicateurs.presence is None else indicateurs.presence
    entrees = pd.DataFrame([[note, taux]], columns=VARIABLES)
    echec, reussite = request.app.state.modele.predict_proba(entrees)[0]
    if not np.isfinite([echec, reussite]).all():
        raise HTTPException(status_code=503, detail="Score indisponible")
    return Prediction(**request.app.state.info, probabilite_reussite=reussite, probabilite_echec=echec)
