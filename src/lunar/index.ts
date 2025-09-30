/**
 * AstroDegen Lunar Trading Bot
 * Main entry point for lunar-based crypto trading signals
 */

import { getTokenInfo, TokenInfo } from '../coinmarketcap';
import { calculateMoonPhase, getMoonPhaseDescription, MoonPhaseInfo } from './moonPhase';
import { analyzeTrend, getTrendDescription, TrendAnalysis } from './trendAnalysis';
import { generateTradingSignal, formatTradingSignal, TradingSignal, calculatePositionSize } from './tradingSignal';

export interface LunarTradingResult {
  symbol: string;
  tokenInfo: TokenInfo;
  moonPhase: MoonPhaseInfo;
  trend: TrendAnalysis;
  signal: TradingSignal;
  formattedSignal: string;
}

/**
 * Get lunar trading signal for a cryptocurrency
 * @param symbol - Crypto symbol (e.g., 'BTC', 'ETH', 'SOL')
 * @returns Complete trading analysis with signal
 */
export async function getLunarTradingSignal(symbol: string): Promise<LunarTradingResult> {
  // 1. Get current token data from CoinMarketCap
  const tokenInfo = await getTokenInfo(symbol);
  
  if (!tokenInfo) {
    throw new Error(`Token ${symbol} not found`);
  }
  
  const quote = tokenInfo.quote.USD;
  
  // 2. Calculate current moon phase
  const moonPhase = calculateMoonPhase();
  
  // 3. Analyze market trend
  const trend = analyzeTrend(
    quote.price,
    quote.percent_change_7d,
    quote.percent_change_30d,
    quote.percent_change_24h
  );
  
  // 4. Generate trading signal
  const signal = generateTradingSignal(moonPhase, trend, quote.price);
  
  // 5. Format the signal
  const formattedSignal = formatTradingSignal(signal, symbol, quote.price);
  
  return {
    symbol: symbol.toUpperCase(),
    tokenInfo,
    moonPhase,
    trend,
    signal,
    formattedSignal,
  };
}

/**
 * Get lunar trading signals for multiple cryptocurrencies
 */
export async function getMultipleLunarSignals(symbols: string[]): Promise<LunarTradingResult[]> {
  const results: LunarTradingResult[] = [];
  
  for (const symbol of symbols) {
    try {
      const result = await getLunarTradingSignal(symbol);
      results.push(result);
    } catch (error) {
      console.error(`Error getting signal for ${symbol}:`, error);
    }
  }
  
  return results;
}

/**
 * Get a quick summary of the current lunar trading status
 */
export async function getLunarTradingSummary(symbol: string): Promise<string> {
  const result = await getLunarTradingSignal(symbol);
  
  const lines = [
    `🌙 AstroDegen Quick Summary - ${result.symbol}`,
    ``,
    `Price: $${result.tokenInfo.quote.USD.price.toLocaleString()}`,
    `24h: ${result.tokenInfo.quote.USD.percent_change_24h.toFixed(2)}%`,
    ``,
    getMoonPhaseDescription(result.moonPhase),
    getTrendDescription(result.trend),
    ``,
    `${result.signal.emoji} ${result.signal.signal}: ${result.signal.recommendation}`,
  ];
  
  return lines.join('\n');
}

// Re-export types and utilities
export * from './moonPhase';
export * from './trendAnalysis';
export * from './tradingSignal';
