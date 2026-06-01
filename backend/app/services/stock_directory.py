POPULAR_STOCKS = {

    # ==============================
    # US TECH STOCKS
    # ==============================
    "apple": "AAPL",
    "tesla": "TSLA",
    "amazon": "AMZN",
    "nvidia": "NVDA",
    "microsoft": "MSFT",
    "google": "GOOGL",
    "alphabet": "GOOGL",
    "meta": "META",
    "facebook": "META",
    "netflix": "NFLX",
    "amd": "AMD",
    "intel": "INTC",
    "oracle": "ORCL",
    "salesforce": "CRM",
    "adobe": "ADBE",

    # ==============================
    # US FINANCE / BANKING
    # ==============================
    "jpmorgan": "JPM",
    "goldman sachs": "GS",
    "bank of america": "BAC",
    "wells fargo": "WFC",
    "visa": "V",
    "mastercard": "MA",

    # ==============================
    # US EV / AUTOMOTIVE
    # ==============================
    "ford": "F",
    "gm": "GM",
    "general motors": "GM",
    "rivian": "RIVN",
    "lucid": "LCID",

    # ==============================
    # US CONSUMER / RETAIL
    # ==============================
    "walmart": "WMT",
    "costco": "COST",
    "coca cola": "KO",
    "pepsi": "PEP",
    "nike": "NKE",
    "starbucks": "SBUX",
    "mcdonalds": "MCD",

    # ==============================
    # US INDEX ETFs
    # ==============================
    "spy": "SPY",
    "qqq": "QQQ",
    "dia": "DIA",

    # ==============================
    # INDIAN LARGE CAP STOCKS
    # ==============================
    "reliance": "RELIANCE.NS",
    "tcs": "TCS.NS",
    "infosys": "INFY.NS",
    "wipro": "WIPRO.NS",
    "hcl": "HCLTECH.NS",
    "hcl tech": "HCLTECH.NS",
    "tech mahindra": "TECHM.NS",

    # ==============================
    # INDIAN BANKING
    # ==============================
    "hdfc bank": "HDFCBANK.NS",
    "icici bank": "ICICIBANK.NS",
    "sbi": "SBIN.NS",
    "state bank of india": "SBIN.NS",
    "axis bank": "AXISBANK.NS",
    "kotak bank": "KOTAKBANK.NS",

    # ==============================
    # INDIAN INDUSTRIAL / ENERGY
    # ==============================
    "adani enterprises": "ADANIENT.NS",
    "adani ports": "ADANIPORTS.NS",
    "ongc": "ONGC.NS",
    "ntpc": "NTPC.NS",
    "coal india": "COALINDIA.NS",

    # ==============================
    # INDIAN AUTO
    # ==============================
    "maruti": "MARUTI.NS",
    "tata motors": "TATAMOTORS.NS",
    "mahindra": "M&M.NS",
    "bajaj auto": "BAJAJ-AUTO.NS",

    # ==============================
    # INDIAN FINANCE
    # ==============================
    "bajaj finance": "BAJFINANCE.NS",
    "bajaj finserv": "BAJAJFINSV.NS",

    # ==============================
    # INDIAN FMCG
    # ==============================
    "itc": "ITC.NS",
    "hindustan unilever": "HINDUNILVR.NS",
    "nestle india": "NESTLEIND.NS",

    # ==============================
    # CRYPTO (Future Support)
    # ==============================
    "bitcoin": "BTC-USD",
    "ethereum": "ETH-USD"
}


def normalize_symbol(symbol: str):

    query = symbol.lower().strip()

    if query in POPULAR_STOCKS:
        return POPULAR_STOCKS[query]

    return symbol.upper()