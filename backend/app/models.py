from sqlalchemy import Column, Integer, String
from app.database import Base


class Watchlist(Base):
    __tablename__ = "watchlist"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String, unique=True, nullable=False)
    company_name = Column(String)

from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime


class Portfolio(Base):
    __tablename__ = "portfolio"

    id = Column(
        Integer,
        primary_key=True,
        index=True
    )

    symbol = Column(
        String,
        nullable=False
    )

    buy_price = Column(
        Float,
        nullable=False
    )

    quantity = Column(
        Integer,
        nullable=False
    )

    purchase_date = Column(
        DateTime,
        default=datetime.utcnow
    )    