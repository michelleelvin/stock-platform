import requests
from fastapi import APIRouter, HTTPException

router = APIRouter()

FINNHUB_KEY = "d8aj771r01qna6nhjvfgd8aj771r01qna6nhjvg0"


@router.get("/stock-news/{symbol}")
def get_stock_news(symbol: str):

    url = "https://finnhub.io/api/v1/company-news"

    params = {
        "symbol": symbol.upper(),
        "from": "2025-01-01",
        "to": "2026-12-31",
        "token": FINNHUB_KEY
    }

    res = requests.get(url, params=params)

    if res.status_code != 200:
        raise HTTPException(
            status_code=500,
            detail="Failed to fetch news"
        )

    data = res.json()

    # Limit + clean response
    cleaned = []

    for item in data[:10]:
        cleaned.append({
            "headline": item.get("headline"),
            "summary": item.get("summary"),
            "source": item.get("source"),
            "url": item.get("url"),
            "image": item.get("image"),
            "datetime": item.get("datetime")
        })

    return cleaned