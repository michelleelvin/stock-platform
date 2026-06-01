import yfinance as yf
from fastapi import WebSocket
from app.services.websocket_service import stream_stock_data
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.models import Portfolio
from app.schemas import PortfolioCreate
from app.services.recommendation_service import generate_recommendation
from app.services.stock_directory import (
    POPULAR_STOCKS,
    normalize_symbol
)

from app.services.stock_service import get_stock_data
from app.database import get_db
from app.models import Watchlist

router = APIRouter()


@router.get("/stock/{symbol}")
def get_stock(symbol: str):

    symbol = normalize_symbol(symbol)

    stock_data = get_stock_data(symbol)

    return stock_data


@router.post("/watchlist/{symbol}")
def add_stock_to_watchlist(
    symbol: str,
    db: Session = Depends(get_db)
):
    symbol = normalize_symbol(symbol)
    stock = get_stock_data(symbol)

    existing_stock = db.query(Watchlist).filter(
        Watchlist.symbol == symbol.upper()
    ).first()

    if existing_stock:
        raise HTTPException(
            status_code=400,
            detail="Stock already exists in watchlist"
        )

    new_stock = Watchlist(
        symbol=symbol.upper(),
        company_name=stock["company_name"]
    )

    db.add(new_stock)
    db.commit()
    db.refresh(new_stock)

    return {
        "message": f"{symbol.upper()} added to watchlist"
    }


@router.get("/watchlist")
def get_watchlist(db: Session = Depends(get_db)):

    watchlist = db.query(Watchlist).all()

    enriched_watchlist = []

    for stock in watchlist:

        ticker = yf.Ticker(stock.symbol)
        info = ticker.info

        recommendation_data = generate_recommendation(info)

        enriched_stock = {
            "symbol": stock.symbol,
            "company_name": stock.company_name,
            "current_price": info.get("currentPrice"),
            "day_high": info.get("dayHigh"),
            "day_low": info.get("dayLow"),
            "recommendation": recommendation_data["recommendation"],
            "confidence": recommendation_data["confidence"],
            "reasons": recommendation_data["reasons"]
        }

        enriched_watchlist.append(enriched_stock)

    return enriched_watchlist


@router.delete("/watchlist/{symbol}")
def delete_stock(
    symbol: str,
    db: Session = Depends(get_db)
):
    stock = db.query(Watchlist).filter(
        Watchlist.symbol == symbol.upper()
    ).first()

    if not stock:
        raise HTTPException(
            status_code=404,
            detail="Stock not found"
        )

    db.delete(stock)
    db.commit()

    return {
        "message": f"{symbol.upper()} removed"
    }
@router.get("/stock-history/{symbol}")
def get_stock_history(
    symbol: str,
    period: str = "1mo"
):
    symbol = normalize_symbol(symbol)

    stock = yf.Ticker(symbol)

    history = stock.history(period=period)

    if history.empty:
        raise HTTPException(
            status_code=404,
            detail="No stock history found"
        )

    result = []

    for index, row in history.iterrows():
        result.append({
            "date": index.strftime("%Y-%m-%d"),
            "open": round(row["Open"], 2),
            "high": round(row["High"], 2),
            "low": round(row["Low"], 2),
            "close": round(row["Close"], 2),
            "volume": int(row["Volume"])
        })

    return result
@router.websocket("/ws/{symbol}")
async def websocket_stock(
    websocket: WebSocket,
    symbol: str
):
    symbol = normalize_symbol(symbol)

    await websocket.accept()

    await stream_stock_data(
        websocket,
        symbol
    )
@router.post("/portfolio")
def add_to_portfolio(
    data: PortfolioCreate,
    db: Session = Depends(get_db)
):
    data.symbol = normalize_symbol(data.symbol)

    stock = get_stock_data(data.symbol)

    new_stock = Portfolio(
        symbol=data.symbol.upper(),
        buy_price=data.buy_price,
        quantity=data.quantity
    )

    db.add(new_stock)
    db.commit()
    db.refresh(new_stock)

    return {
        "message": (
            f"{data.symbol.upper()} "
            "added to portfolio"
        )
    }


@router.get("/portfolio")
def get_portfolio(
    db: Session = Depends(get_db)
):

    portfolio = db.query(Portfolio).all()

    result = []

    for stock in portfolio:

        live_data = get_stock_data(
            stock.symbol
        )

        current_price = live_data["price"]

        investment = (
            stock.buy_price *
            stock.quantity
        )

        current_value = (
            current_price *
            stock.quantity
        )

        profit_loss = (
            current_value -
            investment
        )

        profit_percent = (
            (profit_loss / investment)
            * 100
        )

        result.append({
            "id": stock.id,
            "symbol": stock.symbol,
            "buy_price": stock.buy_price,
            "current_price": current_price,
            "quantity": stock.quantity,
            "investment": round(investment, 2),
            "current_value": round(current_value, 2),
            "profit_loss": round(profit_loss, 2),
            "profit_loss_percent":
                round(profit_percent, 2),
            "recommendation":
                live_data["recommendation"]
        })

    return result


@router.delete("/portfolio/{portfolio_id}")
def delete_portfolio_stock(
    portfolio_id: int,
    db: Session = Depends(get_db)
):

    stock = db.query(Portfolio).filter(
        Portfolio.id == portfolio_id
    ).first()

    if not stock:
        raise HTTPException(
            status_code=404,
            detail="Investment not found"
        )

    db.delete(stock)
    db.commit()

    return {
        "message":
        "Investment removed"
    }
@router.get("/portfolio/analytics")
def portfolio_analytics(
    db: Session = Depends(get_db)
):

    portfolio = db.query(
        Portfolio
    ).all()

    if not portfolio:
        return {
            "message":
            "Portfolio is empty"
        }

    total_investment = 0
    current_value = 0

    stock_performance = []

    for stock in portfolio:

        live_data = get_stock_data(
            stock.symbol
        )

        current_price = (
            live_data["price"]
        )

        investment = (
            stock.buy_price *
            stock.quantity
        )

        current_stock_value = (
            current_price *
            stock.quantity
        )

        profit_loss = (
            current_stock_value
            - investment
        )

        total_investment += investment
        current_value += (
            current_stock_value
        )

        stock_performance.append({
            "symbol":
            stock.symbol,
            "profit":
            profit_loss
        })

    total_profit = (
        current_value
        - total_investment
    )

    profit_percent = (
        total_profit
        / total_investment
    ) * 100

    best_stock = max(
        stock_performance,
        key=lambda x: x["profit"]
    )

    worst_stock = min(
        stock_performance,
        key=lambda x: x["profit"]
    )

    return {
        "total_investment":
            round(
                total_investment,
                2
            ),

        "current_value":
            round(
                current_value,
                2
            ),

        "total_profit_loss":
            round(
                total_profit,
                2
            ),

        "profit_loss_percent":
            round(
                profit_percent,
                2
            ),

        "best_performer":
            best_stock["symbol"],

        "worst_performer":
            worst_stock["symbol"]
    }    