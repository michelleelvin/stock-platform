import asyncio
import json
import yfinance as yf


async def stream_stock_data(
    websocket,
    symbol: str
):

    while True:

        stock = yf.Ticker(symbol)
        info = stock.info

        data = {
            "symbol": symbol.upper(),
            "price": info.get("currentPrice"),
            "day_high": info.get("dayHigh"),
            "day_low": info.get("dayLow"),
            "volume": info.get("volume")
        }

        await websocket.send_json(data)

        await asyncio.sleep(5)