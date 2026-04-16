from __future__ import annotations

import os
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

try:
    from .predict import load_artifacts, predict_fare
except ImportError:
    from predict import load_artifacts, predict_fare


THEME_COLORS = {
    "mint_light": "#DDF4E7",
    "mint": "#67C090",
    "teal_blue": "#26667F",
    "navy": "#124170",
}


class PredictRequest(BaseModel):
    Trip_Distance_km: float = Field(..., ge=0)
    Time_of_Day: str
    Day_of_Week: str
    Passenger_Count: int = Field(..., ge=1)
    Traffic_Conditions: str
    Weather: str
    Trip_Duration_Minutes: float = Field(..., gt=0)
    pickup_lat: Optional[float] = None
    pickup_lon: Optional[float] = None
    drop_lat: Optional[float] = None
    drop_lon: Optional[float] = None


class PredictResponse(BaseModel):
    predicted_fare: float


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model.pkl"
ENCODERS_PATH = BASE_DIR / "encoders.pkl"

model = None
encoders = None

app = FastAPI(
    title="Taxi Fare Prediction API",
    description="Production-ready fare prediction service for real-time ride apps.",
    version="1.0.0",
)

frontend_origin = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
allowed_origins = [origin.strip() for origin in frontend_origin.split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event() -> None:
    global model, encoders
    if not MODEL_PATH.exists() or not ENCODERS_PATH.exists():
        model = None
        encoders = None
        return
    model, encoders = load_artifacts(MODEL_PATH, ENCODERS_PATH)


@app.get("/health")
def health() -> dict:
    ready = model is not None and encoders is not None
    return {"status": "ok", "model_ready": ready, "theme_colors": THEME_COLORS}


@app.post("/predict", response_model=PredictResponse)
def predict(request: PredictRequest) -> PredictResponse:
    if model is None or encoders is None:
        raise HTTPException(status_code=503, detail="Model artifacts missing. Place model.pkl and encoders.pkl in backend.")

    payload = request.model_dump()
    payload.pop("pickup_lat", None)
    payload.pop("pickup_lon", None)
    payload.pop("drop_lat", None)
    payload.pop("drop_lon", None)

    try:
        fare = predict_fare(payload, model=model, encoders=encoders)
        return PredictResponse(predicted_fare=fare)
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
