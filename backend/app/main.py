from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.stocks import router as stock_router
from app.database import engine
from app.models import Base

import requests  # ✅ needed for external API calls

# Create tables automatically
Base.metadata.create_all(bind=engine)

app = FastAPI()
from app.routes.news import router as news_router

app.include_router(news_router)

@app.get("/news/{symbol}")
def get_news(symbol: str):

    return [
        {
            "title": f"{symbol.upper()} market update",
            "description": "Stock is showing active movement in today's session."
        },
        {
            "title": f"{symbol.upper()} investor sentiment",
            "description": "Analysts are monitoring price volatility and trend direction."
        },
        {
            "title": f"{symbol.upper()} trading insight",
            "description": "No major breaking news, but technical indicators are active."
        }
    ]
# ---------------- CORS ----------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- ROOT ----------------
@app.get("/")
def home():
    return {
        "message": "Stock API running successfully"
    }

# ---------------- ROUTES ----------------
app.include_router(stock_router)


# ==============================
# STOCK CHART API (ADD HERE)
# ==============================

ALPHA_KEY = "YOUR_ALPHA_VANTAGE_API_KEY"


@app.get("/stock/history/{symbol}")
def stock_history(symbol: str, range: str = "1M"):

    url = "https://www.alphavantage.co/query"

    params = {
        "function": "TIME_SERIES_DAILY",
        "symbol": symbol,
        "apikey": ALPHA_KEY
    }

    response = requests.get(url, params=params)
    data = response.json()

    time_series = data.get("Time Series (Daily)", {})

    chart_data = []

    for date, values in list(time_series.items())[:30]:
        all_data = list(time_series.items())

        if range == "1D":
            selected = all_data[:1]

        elif range == "1W":
            selected = all_data[:7]

        elif range == "1M":
            selected = all_data[:30]

        elif range == "6M":
            selected = all_data[:180]

        elif range == "1Y":
            selected = all_data[:365]

        else:
            selected = all_data[:30]

        chart_data = []

        for date, values in selected:
            chart_data.append({
                "time": date,
                "price": float(values["4. close"])
            })


    chart_data.reverse()

    return chart_data