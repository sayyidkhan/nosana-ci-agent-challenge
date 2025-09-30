import { z } from 'zod';
import { getTokenInfo } from '../../../coinmarketcap';

export const astrodegenToolSchema = z.object({
  symbol: z.string().describe('Cryptocurrency symbol (e.g., BTC, ETH, SOL)'),
  format: z.enum(['full', 'summary']).default('full').describe('Response format: full signal or quick summary'),
});

export type AstrodegenToolInput = z.infer<typeof astrodegenToolSchema>;

// Inline moon phase calculation
function calculateMoonPhase(date: Date = new Date()) {
  const knownNewMoon = new Date('2000-01-06T18:14:00Z');
  const lunarCycle = 29.53058867;
  const daysSinceKnownNewMoon = (date.getTime() - knownNewMoon.getTime()) / (1000 * 60 * 60 * 24);
  const age = daysSinceKnownNewMoon % lunarCycle;
  
  let phase: string;
  let emoji: string;
  
  if (age < 1.84566) {
    phase = 'New Moon';
    emoji = '🌑';
  } else if (age < 5.53699) {
    phase = 'Waxing Crescent';
    emoji = '🌒';
  } else if (age < 9.22831) {
    phase = 'First Quarter';
    emoji = '🌓';
  } else if (age < 12.91963) {
    phase = 'Waxing Gibbous';
    emoji = '🌔';
  } else if (age < 16.61096) {
    phase = 'Full Moon';
    emoji = '🌕';
  } else if (age < 20.30228) {
    phase = 'Waning Gibbous';
    emoji = '🌖';
  } else if (age < 23.99361) {
    phase = 'Last Quarter';
    emoji = '🌗';
  } else {
    phase = 'Waning Crescent';
    emoji = '🌘';
  }
  
  const isFullMoon = phase === 'Full Moon';
  const fullMoonAge = 14.765;
  let daysUntilFullMoon: number;
  
  if (age < fullMoonAge) {
    daysUntilFullMoon = fullMoonAge - age;
  } else {
    daysUntilFullMoon = (lunarCycle - age) + fullMoonAge;
  }
  
  return {
    phase,
    emoji,
    age: Math.round(age * 100) / 100,
    isFullMoon,
    daysUntilFullMoon: Math.round(daysUntilFullMoon * 10) / 10,
  };
}

// Inline trend analysis
function analyzeTrend(currentPrice: number, priceChange7d: number, priceChange30d: number) {
  const estimatedSMA14 = currentPrice / (1 + (priceChange7d / 100 / 2));
  
  let direction: string;
  let strength: number;
  
  if (currentPrice > estimatedSMA14 && priceChange7d > 0 && priceChange30d > 0) {
    direction = 'Uptrend';
    strength = Math.min(100, (priceChange7d + priceChange30d / 2) * 2);
  } else if (currentPrice < estimatedSMA14 && priceChange7d < 0 && priceChange30d < 0) {
    direction = 'Downtrend';
    strength = Math.min(100, Math.abs(priceChange7d + priceChange30d / 2) * 2);
  } else if (priceChange7d > 5) {
    direction = 'Uptrend';
    strength = Math.min(100, priceChange7d * 3);
  } else if (priceChange7d < -5) {
    direction = 'Downtrend';
    strength = Math.min(100, Math.abs(priceChange7d) * 3);
  } else {
    direction = 'Sideways';
    strength = 30;
  }
  
  return {
    direction,
    strength: Math.round(strength),
  };
}

// Inline signal generation
function generateSignal(moonInfo: any, trend: any) {
  if (moonInfo.isFullMoon) {
    if (trend.direction === 'Uptrend') {
      return {
        signal: 'SELL',
        confidence: 90,
        reason: `Full Moon detected with ${trend.direction}. Market reversal expected - time to take profits!`,
        recommendation: `SELL ${trend.strength > 70 ? 'AGGRESSIVELY' : 'GRADUALLY'} - Strong uptrend likely to reverse at Full Moon`,
        emoji: '🌕📉',
        riskLevel: 'LOW',
        stopLoss: 5,
      };
    } else if (trend.direction === 'Downtrend') {
      return {
        signal: 'BUY',
        confidence: 90,
        reason: `Full Moon detected with ${trend.direction}. Market reversal expected - time to buy the dip!`,
        recommendation: `BUY ${trend.strength > 70 ? 'AGGRESSIVELY' : 'GRADUALLY'} - Strong downtrend likely to reverse at Full Moon`,
        emoji: '🌕📈',
        riskLevel: 'LOW',
        stopLoss: 10,
        takeProfit: 20,
      };
    } else {
      return {
        signal: 'NO_SIGNAL',
        confidence: 40,
        reason: `Full Moon detected but market is ${trend.direction}. No clear trend to reverse.`,
        recommendation: `WAIT for clearer trend signals. Market is consolidating.`,
        emoji: '🌕❓',
        riskLevel: 'HIGH',
      };
    }
  } else {
    const daysText = moonInfo.daysUntilFullMoon < 1 ? 'less than a day' : `${moonInfo.daysUntilFullMoon.toFixed(1)} days`;
    return {
      signal: 'HOLD',
      confidence: 80,
      reason: `${moonInfo.phase} phase - waiting for Full Moon signal in ${daysText}.`,
      recommendation: `💎 HOLD your position. Next Full Moon signal in ${daysText}. Current trend: ${trend.direction}`,
      emoji: '💎🙌',
      riskLevel: 'LOW',
    };
  }
}

export const astrodegenToolInline = async (context: any) => {
  console.log('AstroDegen INLINE tool called');
  
  try {
    const { symbol, format = 'full' } = context.context || context.args || context;
    
    if (!symbol) {
      return {
        success: false,
        error: 'Please provide a cryptocurrency symbol (e.g., BTC, ETH, SOL)',
      };
    }
    
    const upperSymbol = String(symbol).toUpperCase();
    console.log('Fetching data for:', upperSymbol);
    
    // Get token info
    const tokenInfo = await getTokenInfo(upperSymbol);
    if (!tokenInfo) {
      return {
        success: false,
        error: `Token ${upperSymbol} not found`,
      };
    }
    
    const quote = tokenInfo.quote.USD;
    
    // Calculate moon phase
    const moonPhase = calculateMoonPhase();
    
    // Analyze trend
    const trend = analyzeTrend(quote.price, quote.percent_change_7d, quote.percent_change_30d);
    
    // Generate signal
    const signal = generateSignal(moonPhase, trend);
    
    console.log('Signal generated:', signal.signal);
    
    return {
      success: true,
      symbol: upperSymbol,
      format: 'full',
      signal: signal.signal,
      confidence: signal.confidence,
      riskLevel: signal.riskLevel,
      moonPhase: moonPhase.phase,
      moonEmoji: moonPhase.emoji,
      daysUntilFullMoon: moonPhase.daysUntilFullMoon,
      isFullMoon: moonPhase.isFullMoon,
      trend: trend.direction,
      trendStrength: trend.strength,
      currentPrice: quote.price,
      priceChange24h: quote.percent_change_24h,
      priceChange7d: quote.percent_change_7d,
      recommendation: signal.recommendation,
      reason: signal.reason,
      stopLoss: signal.stopLoss,
      takeProfit: signal.takeProfit,
    };
  } catch (error: any) {
    console.error('AstroDegen tool error:', error);
    return {
      success: false,
      error: error.message || 'Failed to get lunar trading signal',
    };
  }
};
