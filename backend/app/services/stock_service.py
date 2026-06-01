import yfinance as yf

from ta.momentum import RSIIndicator
from ta.trend import SMAIndicator, MACD

from fastapi import HTTPException


def calculate_score(
    rsi,
    sma_50,
    sma_200,
    macd,
    macd_signal
):

    score = 0
    reasons = []

    # RSI
    if rsi < 30:
        score += 2
        reasons.append("RSI oversold")

    elif rsi > 70:
        score -= 2
        reasons.append("RSI overbought")

    # Trend
    if sma_50 > sma_200:
        score += 2
        reasons.append("Bullish trend")

    else:
        score -= 2
        reasons.append("Bearish trend")

    # MACD
    if macd > macd_signal:
        score += 2
        reasons.append("MACD bullish crossover")

    else:
        score -= 2
        reasons.append("MACD bearish crossover")

    return score, reasons


def get_recommendation(score):

    if score >= 5:
        return "STRONG BUY"

    elif score >= 2:
        return "BUY"

    elif score <= -5:
        return "STRONG SELL"

    elif score <= -2:
        return "SELL"

    return "HOLD"


def get_stock_data(symbol: str):

    try:

        stock = yf.Ticker(symbol)

        info = stock.info

        current_price = info.get("currentPrice")

        if current_price is None:
            raise HTTPException(
                status_code=404,
                detail="Invalid stock symbol"
            )

        # =========================
        # Historical Data
        # =========================

        hist = stock.history(period="1y")

        if hist.empty:
            raise HTTPException(
                status_code=404,
                detail="No historical data found"
            )

        close_prices = hist["Close"]

        # =========================
        # Technical Indicators
        # =========================

        rsi = RSIIndicator(
            close_prices
        ).rsi().iloc[-1]

        sma_50 = SMAIndicator(
            close_prices,
            window=50
        ).sma_indicator().iloc[-1]

        sma_200 = SMAIndicator(
            close_prices,
            window=200
        ).sma_indicator().iloc[-1]

        macd_indicator = MACD(close_prices)

        macd = macd_indicator.macd().iloc[-1]

        macd_signal = (
            macd_indicator
            .macd_signal()
            .iloc[-1]
        )

        # =========================
        # Recommendation Logic
        # =========================

        score, reasons = calculate_score(
            rsi,
            sma_50,
            sma_200,
            macd,
            macd_signal
        )

        recommendation = get_recommendation(score)

        # =========================
        # Final Response
        # =========================

        return {

            "symbol":
                symbol.upper(),

            "company_name":
                info.get("longName"),

            "price":
                current_price,

            "currency":
                info.get("currency"),

            "market_cap":
                info.get("marketCap"),

            "open_price":
                info.get("open")
                or info.get("regularMarketOpen"),

            "previous_close":
                info.get("previousClose"),

            "day_high":
                info.get("dayHigh"),

            "day_low":
                info.get("dayLow"),

            "volume":
                info.get("volume")
                or info.get("regularMarketVolume"),

            "pe_ratio":
                info.get("trailingPE")
                or info.get("forwardPE"),

            "fifty_two_week_high":
                info.get("fiftyTwoWeekHigh"),

            "fifty_two_week_low":
                info.get("fiftyTwoWeekLow"),

            "sector":
                info.get("sector"),

            "industry":
                info.get("industry"),

            "recommendation":
                recommendation,

            "reasons":
                reasons
        }

    except Exception as e:

        print("STOCK ERROR:", str(e))

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )