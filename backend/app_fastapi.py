import asyncio
import time
from fastapi import FastAPI, Query
import yfinance as yf
import numpy as np

app = FastAPI(title="Crypto Price Predictor")

def load_model():
    print("Model loaded")
    return None

model = load_model()

def predict_price(data):
    start = time.time()
    # Simulasi prediksi
    prediction = float(np.mean(data['Close'][-5:]))
    inference_time = time.time() - start
    return prediction, inference_time

async def fetch_data(ticker: str, period: str):
    loop = asyncio.get_running_loop()
    df = await loop.run_in_executor(None, lambda: yf.download(ticker, period=period))
    return df

@app.get("/predict")
async def predict(ticker: str = Query("BTC-USD"), period: str = Query("30d")):
    start_time = time.time()  # Hitung total response time

    df = await fetch_data(ticker, period)
    if df.empty:
        return {"error": "No data found"}
    
    prediction, inference_time = predict_price(df)
    response_time = time.time() - start_time

    return {
        "ticker": ticker,
        "prediction": prediction,
        "inference_time_sec": round(inference_time, 4),
        "response_time_sec": round(response_time, 4)
    }
