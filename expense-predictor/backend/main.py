"""Run: pip install fastapi uvicorn scikit-learn pandas && uvicorn main:app --reload"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
from sklearn.linear_model import Ridge
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
class Item(BaseModel):
    name: str; amount: float; category: str; date: str
class Req(BaseModel):
    expenses: list[Item]
@app.post("/predict")
def predict(r: Req):
    df = pd.DataFrame([e.model_dump() for e in r.expenses])
    df["month"] = pd.to_datetime(df["date"]).dt.to_period("M")
    df = df[df["month"] < pd.Timestamp.today().to_period("M")]  # completed months only
    by = {}
    for cat, g in df.groupby("category"):
        s = g.groupby("month")["amount"].sum().sort_index()
        # Replace with your trained model; Ridge on a month index is the baseline
        by[cat] = float(max(0, Ridge(alpha=1.0).fit([[i] for i in range(len(s))], s.values).predict([[len(s)]])[0])) if len(s) > 1 else float(s.mean())
    return {"total": round(sum(by.values()), 2), "by_category": {k: round(v, 2) for k, v in by.items()}}
