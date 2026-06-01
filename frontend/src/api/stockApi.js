import axios from "axios";

const API_URL = "http://127.0.0.1:8000";

// stock
export const getStock = (symbol) =>
  axios.get(`${API_URL}/stock/${symbol}`).then((r) => r.data);

// history
export const getHistory = (symbol, period = "1mo") =>
  axios
    .get(`${API_URL}/stock-history/${symbol}?period=${period}`)
    .then((r) => r.data);

// watchlist
export const getWatchlist = () =>
  axios.get(`${API_URL}/watchlist`).then((r) => r.data);

export const addToWatchlist = (symbol) =>
  axios.post(`${API_URL}/watchlist/${symbol}`);

// portfolio
export const getPortfolioAnalytics = () =>
  axios.get(`${API_URL}/portfolio/analytics`).then((r) => r.data);

//news
export const getStockNews = (symbol) =>
  api.get(`/stock-news/${symbol}`).then((r) => r.data);