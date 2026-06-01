def generate_recommendation(stock_data):

    score = 0
    reasons = []

    current_price = stock_data.get("currentPrice")
    high_52 = stock_data.get("fiftyTwoWeekHigh")
    low_52 = stock_data.get("fiftyTwoWeekLow")
    pe_ratio = stock_data.get("trailingPE")
    open_price = stock_data.get("open")
    market_cap = stock_data.get("marketCap")
    volume = stock_data.get("volume")

    # Safety check
    if not current_price:
        return {
            "recommendation": "HOLD",
            "confidence": 50,
            "reasons": ["Insufficient market data"]
        }

    # -------------------------------
    # RULE 1 — Near 52-week low
    # -------------------------------
    if low_52 and current_price < low_52 * 1.15:
        score += 2
        reasons.append("Trading near 52-week low")

    # -------------------------------
    # RULE 2 — Near 52-week high
    # -------------------------------
    if high_52 and current_price > high_52 * 0.95:
        score -= 2
        reasons.append("Trading near 52-week high")

    # -------------------------------
    # RULE 3 — Healthy PE ratio
    # -------------------------------
    if pe_ratio:

        if pe_ratio < 25:
            score += 2
            reasons.append("Strong valuation (low PE ratio)")

        elif pe_ratio < 40:
            score += 1
            reasons.append("Healthy PE ratio")

        elif pe_ratio > 80:
            score -= 2
            reasons.append("Overvalued PE ratio")

    # -------------------------------
    # RULE 4 — Positive daily momentum
    # -------------------------------
    if open_price and current_price > open_price:
        score += 1
        reasons.append("Positive intraday momentum")

    elif open_price and current_price < open_price:
        score -= 1
        reasons.append("Weak intraday momentum")

    # -------------------------------
    # RULE 5 — Strong market cap
    # -------------------------------
    if market_cap and market_cap > 100000000000:
        score += 1
        reasons.append("Large-cap stability")

    # -------------------------------
    # RULE 6 — High trading volume
    # -------------------------------
    if volume and volume > 50000000:
        score += 1
        reasons.append("Strong trading activity")

    # -------------------------------
    # FINAL RECOMMENDATION
    # -------------------------------
    if score >= 3:
        recommendation = "BUY"

    elif score <= -0:
        recommendation = "SELL"

    else:
        recommendation = "HOLD"

    # -------------------------------
    # CONFIDENCE SCORE
    # -------------------------------
    confidence = max(55, min(60 + abs(score) * 8, 95))

    return {
        "recommendation": recommendation,
        "confidence": confidence,
        "reasons": reasons
    }