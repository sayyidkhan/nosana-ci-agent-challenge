/**
 * Lunar Trading Signal Generator
 * Implements the AstroDegen trading strategy
 */

import { MoonPhaseInfo } from './moonPhase';
import { TrendAnalysis, TrendDirection } from './trendAnalysis';

export enum SignalType {
  BUY = 'BUY',
  SELL = 'SELL',
  HOLD = 'HOLD',
  NO_SIGNAL = 'NO_SIGNAL',
}

export interface TradingSignal {
  signal: SignalType;
  confidence: number; // 0-100
  reason: string;
  moonPhase: string;
  trend: string;
  recommendation: string;
  emoji: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  stopLoss?: number; // Percentage
  takeProfit?: number; // Percentage
}

/**
 * Generate trading signal based on moon phase and trend analysis
 * 
 * AstroDegen Strategy:
 * - Full Moon + Uptrend = SELL (take profits at peak)
 * - Full Moon + Downtrend = BUY (buy the dip at reversal)
 * - Not Full Moon = HOLD (wait for next signal)
 */
export function generateTradingSignal(
  moonInfo: MoonPhaseInfo,
  trend: TrendAnalysis,
  currentPrice: number
): TradingSignal {
  // Check if it's Full Moon (signal day)
  if (moonInfo.isFullMoon) {
    // UPTREND + FULL MOON = SELL
    if (trend.direction === TrendDirection.UPTREND) {
      return {
        signal: SignalType.SELL,
        confidence: Math.min(95, trend.confidence + 10),
        reason: `Full Moon detected with ${trend.direction}. Market reversal expected - time to take profits!`,
        moonPhase: `${moonInfo.emoji} ${moonInfo.phase}`,
        trend: `📈 ${trend.direction} (${trend.strength}% strength)`,
        recommendation: `SELL ${trend.strength > 70 ? 'AGGRESSIVELY' : 'GRADUALLY'} - Strong uptrend likely to reverse at Full Moon`,
        emoji: '🌕📉',
        riskLevel: trend.strength > 70 ? 'LOW' : 'MEDIUM',
        stopLoss: 5, // 5% stop-loss if price continues up
        takeProfit: undefined, // Already at peak
      };
    }
    
    // DOWNTREND + FULL MOON = BUY
    else if (trend.direction === TrendDirection.DOWNTREND) {
      return {
        signal: SignalType.BUY,
        confidence: Math.min(95, trend.confidence + 10),
        reason: `Full Moon detected with ${trend.direction}. Market reversal expected - time to buy the dip!`,
        moonPhase: `${moonInfo.emoji} ${moonInfo.phase}`,
        trend: `📉 ${trend.direction} (${trend.strength}% strength)`,
        recommendation: `BUY ${trend.strength > 70 ? 'AGGRESSIVELY' : 'GRADUALLY'} - Strong downtrend likely to reverse at Full Moon`,
        emoji: '🌕📈',
        riskLevel: trend.strength > 70 ? 'LOW' : 'MEDIUM',
        stopLoss: 10, // 10% stop-loss if price continues down
        takeProfit: 20, // 20% take-profit target
      };
    }
    
    // SIDEWAYS + FULL MOON = NO CLEAR SIGNAL
    else {
      return {
        signal: SignalType.NO_SIGNAL,
        confidence: 40,
        reason: `Full Moon detected but market is ${trend.direction}. No clear trend to reverse.`,
        moonPhase: `${moonInfo.emoji} ${moonInfo.phase}`,
        trend: `➡️ ${trend.direction}`,
        recommendation: `WAIT for clearer trend signals. Market is consolidating.`,
        emoji: '🌕❓',
        riskLevel: 'HIGH',
      };
    }
  }
  
  // NOT FULL MOON = HOLD
  else {
    const daysText = moonInfo.daysUntilFullMoon < 1 
      ? 'less than a day' 
      : `${moonInfo.daysUntilFullMoon.toFixed(1)} days`;
    
    return {
      signal: SignalType.HOLD,
      confidence: 80,
      reason: `${moonInfo.phase} phase - waiting for Full Moon signal in ${daysText}.`,
      moonPhase: `${moonInfo.emoji} ${moonInfo.phase}`,
      trend: `${trend.direction === TrendDirection.UPTREND ? '📈' : trend.direction === TrendDirection.DOWNTREND ? '📉' : '➡️'} ${trend.direction}`,
      recommendation: `💎 HOLD your position. Next Full Moon signal in ${daysText}. Current trend: ${trend.direction}`,
      emoji: '💎🙌',
      riskLevel: 'LOW',
    };
  }
}

/**
 * Calculate suggested position size based on risk level and confidence
 */
export function calculatePositionSize(
  signal: TradingSignal,
  portfolioValue: number,
  riskPercentage: number = 2 // Default 2% risk per trade
): number {
  if (signal.signal === SignalType.HOLD || signal.signal === SignalType.NO_SIGNAL) {
    return 0;
  }
  
  // Adjust position size based on confidence and risk level
  let positionMultiplier = 1;
  
  if (signal.confidence > 80 && signal.riskLevel === 'LOW') {
    positionMultiplier = 1.5; // Increase position for high confidence, low risk
  } else if (signal.confidence < 60 || signal.riskLevel === 'HIGH') {
    positionMultiplier = 0.5; // Decrease position for low confidence, high risk
  }
  
  const basePosition = portfolioValue * (riskPercentage / 100);
  return Math.round(basePosition * positionMultiplier * 100) / 100;
}

/**
 * Format trading signal into a human-readable message
 */
export function formatTradingSignal(signal: TradingSignal, symbol: string, price: number): string {
  const lines = [
    `🚀 ═══════════════════════════════════════`,
    `   ASTRODEGEN LUNAR TRADING SIGNAL`,
    `═══════════════════════════════════════ 🌙`,
    ``,
    `Asset: ${symbol}`,
    `Price: $${price.toLocaleString()}`,
    ``,
    `${signal.emoji} SIGNAL: ${signal.signal}`,
    `Confidence: ${signal.confidence}%`,
    `Risk Level: ${signal.riskLevel}`,
    ``,
    `Moon Phase: ${signal.moonPhase}`,
    `Market Trend: ${signal.trend}`,
    ``,
    `📊 Analysis:`,
    `${signal.reason}`,
    ``,
    `💡 Recommendation:`,
    `${signal.recommendation}`,
  ];
  
  if (signal.stopLoss) {
    lines.push(``, `🛡️ Stop-Loss: ${signal.stopLoss}%`);
  }
  
  if (signal.takeProfit) {
    lines.push(`🎯 Take-Profit: ${signal.takeProfit}%`);
  }
  
  lines.push(
    ``,
    `═══════════════════════════════════════`,
    `⚠️  Not financial advice. DYOR. Trade responsibly.`,
    `═══════════════════════════════════════`
  );
  
  return lines.join('\n');
}
