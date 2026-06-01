from pydantic import BaseModel


class PortfolioCreate(BaseModel):
    symbol: str
    buy_price: float
    quantity: int