/**
 * Trend Analysis for Crypto Trading
 * Implements SMA (Simple Moving Average) and RSI (Relative Strength Index)
 */

export enum TrendDirection {
  UPTREND = 'Uptrend',
  DOWNTREND = 'Downtrend',
  SIDEWAYS = 'Sideways',
}

export interface TrendAnalysis {
  direction: TrendDirection;
  strength: number; // 0-100
  sma14: number;
  currentPrice: number;
  rsi: number;
  priceChange7d: number;
  priceChange30d: number;
  confidence: number; // 0-100
}

/**
 * Calculate Simple Moving Average
 */
export function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) {
    throw new Error(`Not enough data points. Need ${period}, got ${prices.length}`);
  }
  
  const relevantPrices = prices.slice(-period);
  const sum = relevantPrices.reduce((acc, price) => acc + price, 0);
  return sum / period;
}

/**
 * Calculate Relative Strength Index (RSI)
 */
export function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) {
    throw new Error(`Not enough data points for RSI. Need ${period + 1}, got ${prices.length}`);
  }
  
  const changes: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }
  
  const recentChanges = changes.slice(-period);
  
  let gains = 0;
  let losses = 0;
  
  for (const change of recentChanges) {
    if (change > 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }
  
  const avgGain = gains / period;
  const avgLoss = losses / period;
  
  if (avgLoss === 0) {
    return 100;
  }
  
  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));
  
  return Math.round(rsi * 100) / 100;
}

/**
 * Analyze trend based on current price data
 * Uses simplified analysis based on available CoinMarketCap data
 */
export function analyzeTrend(
  currentPrice: number,
  priceChange7d: number,
  priceChange30d: number,
  priceChange24h: number
): TrendAnalysis {
  // Estimate SMA14 based on current price and 7d/30d changes
  // This is a simplified approach since we don't have historical price data
  const estimatedSMA14 = currentPrice / (1 + (priceChange7d / 100 / 2));
  
  // Estimate RSI based on recent price changes
  // RSI > 70 = overbought (uptrend), RSI < 30 = oversold (downtrend)
  let estimatedRSI: number;
  
  if (priceChange7d > 10) {
    estimatedRSI = 70 + (priceChange7d - 10) * 2;
    estimatedRSI = Math.min(estimatedRSI, 95);
  } else if (priceChange7d < -10) {
    estimatedRSI = 30 + (priceChange7d + 10) * 2;
    estimatedRSI = Math.max(estimatedRSI, 5);
  } else {
    estimatedRSI = 50 + (priceChange7d * 2);
  }
  
  estimatedRSI = Math.max(0, Math.min(100, estimatedRSI));
  
  // Determine trend direction
  let direction: TrendDirection;
  let strength: number;
  let confidence: number;
  
  // Uptrend: Price above SMA14 AND positive 7d/30d changes
  if (currentPrice > estimatedSMA14 && priceChange7d > 0 && priceChange30d > 0) {
    direction = TrendDirection.UPTREND;
    strength = Math.min(100, (priceChange7d + priceChange30d / 2) * 2);
    confidence = 85;
  }
  // Downtrend: Price below SMA14 AND negative 7d/30d changes
  else if (currentPrice < estimatedSMA14 && priceChange7d < 0 && priceChange30d < 0) {
    direction = TrendDirection.DOWNTREND;
    strength = Math.min(100, Math.abs(priceChange7d + priceChange30d / 2) * 2);
    confidence = 85;
  }
  // Mixed signals - check which is stronger
  else if (priceChange7d > 5) {
    direction = TrendDirection.UPTREND;
    strength = Math.min(100, priceChange7d * 3);
    confidence = 60;
  } else if (priceChange7d < -5) {
    direction = TrendDirection.DOWNTREND;
    strength = Math.min(100, Math.abs(priceChange7d) * 3);
    confidence = 60;
  } else {
    direction = TrendDirection.SIDEWAYS;
    strength = 30;
    confidence = 50;
  }
  
  return {
    direction,
    strength: Math.round(strength),
    sma14: Math.round(estimatedSMA14 * 100) / 100,
    currentPrice: Math.round(currentPrice * 100) / 100,
    rsi: Math.round(estimatedRSI * 100) / 100,
    priceChange7d: Math.round(priceChange7d * 100) / 100,
    priceChange30d: Math.round(priceChange30d * 100) / 100,
    confidence: Math.round(confidence),
  };
}

/**
 * Get a human-readable trend description
 */
export function getTrendDescription(trend: TrendAnalysis): string {
  const emoji = trend.direction === TrendDirection.UPTREND ? '📈' : 
                trend.direction === TrendDirection.DOWNTREND ? '📉' : '➡️';
  
  return `${emoji} ${trend.direction} (Strength: ${trend.strength}%, RSI: ${trend.rsi}, Confidence: ${trend.confidence}%)`;
}
