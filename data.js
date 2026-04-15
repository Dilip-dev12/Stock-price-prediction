/**
 * DATA.JS - Mock Stock Data & Ticker Feed
 * StockOracle - AI Stock Price Prediction
 * Author: Dilip.R | Reg: 711524BCS039
 */

const STOCKS = {
  AAPL: { name: "Apple Inc.", price: 189.25, change: +1.8, sector: "Technology" },
  TSLA: { name: "Tesla Inc.", price: 248.70, change: -2.3, sector: "EV/Auto" },
  GOOGL: { name: "Alphabet Inc.", price: 175.40, change: +0.9, sector: "Technology" },
  AMZN: { name: "Amazon.com Inc.", price: 203.15, change: +1.2, sector: "E-Commerce" },
  MSFT: { name: "Microsoft Corp.", price: 425.80, change: +0.5, sector: "Technology" },
  NVDA: { name: "NVIDIA Corp.", price: 892.30, change: +3.4, sector: "Semiconductors" },
  META: { name: "Meta Platforms", price: 510.60, change: +2.1, sector: "Social Media" },
  NFLX: { name: "Netflix Inc.", price: 640.20, change: -0.7, sector: "Streaming" },
  AMD:  { name: "Advanced Micro Devices", price: 168.45, change: +1.5, sector: "Semiconductors" },
  INTC: { name: "Intel Corp.", price: 42.80, change: -1.1, sector: "Semiconductors" },
  JPM:  { name: "JPMorgan Chase", price: 198.75, change: +0.6, sector: "Finance" },
  BABA: { name: "Alibaba Group", price: 82.30, change: -0.8, sector: "E-Commerce" },
};

const TICKER_DATA = [
  ...Object.entries(STOCKS).map(([sym, d]) => ({ sym, ...d })),
  { sym: "BTC-USD", name: "Bitcoin", price: 67450, change: +4.2, sector: "Crypto" },
  { sym: "ETH-USD", name: "Ethereum", price: 3820, change: +2.8, sector: "Crypto" },
  { sym: "SPY",  name: "S&P 500 ETF", price: 524.80, change: +0.4, sector: "ETF" },
  { sym: "QQQ",  name: "NASDAQ ETF",  price: 445.20, change: +0.7, sector: "ETF" },
];

/**
 * Generates simulated historical + predicted price data
 * In a real app, this would call an actual ML API
 */
function generatePriceData(basePrice, days = 30, futureDays = 7) {
  const history = [];
  let price = basePrice * 0.88;
  for (let i = 0; i < days; i++) {
    price += (Math.random() - 0.48) * price * 0.025;
    price = Math.max(price, basePrice * 0.6);
    history.push(parseFloat(price.toFixed(2)));
  }
  // Ensure last history point is close to current price
  history[history.length - 1] = basePrice;

  const predicted = [];
  let futurePx = basePrice;
  // Bias slightly upward (bull trend simulation)
  const trend = (Math.random() > 0.4) ? 0.008 : -0.005;
  for (let i = 0; i < futureDays; i++) {
    futurePx += (trend + (Math.random() - 0.47) * 0.02) * futurePx;
    predicted.push(parseFloat(futurePx.toFixed(2)));
  }

  return { history, predicted };
}

/**
 * Returns prediction metadata for the result panel
 */
function getPredictionMeta(predicted, currentPrice) {
  const finalPrice = predicted[predicted.length - 1];
  const pctChange = ((finalPrice - currentPrice) / currentPrice * 100).toFixed(2);
  const direction = finalPrice > currentPrice ? "BULLISH 📈" : "BEARISH 📉";
  const high = Math.max(...predicted).toFixed(2);
  const low = Math.min(...predicted).toFixed(2);
  const confidence = Math.floor(Math.random() * 15) + 78; // 78–93%
  return { finalPrice, pctChange, direction, high, low, confidence };
}
