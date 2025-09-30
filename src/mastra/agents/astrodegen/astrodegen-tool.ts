import { z } from 'zod';
import { getLunarTradingSignal, getLunarTradingSummary } from '../../../lunar';

export const astrodegenToolSchema = z.object({
  symbol: z.string().describe('Cryptocurrency symbol (e.g., BTC, ETH, SOL)'),
  format: z.enum(['full', 'summary']).default('full').describe('Response format: full signal or quick summary'),
});

export type AstrodegenToolInput = z.infer<typeof astrodegenToolSchema>;

/**
 * AstroDegen Lunar Trading Tool
 * Gets lunar-based trading signals for cryptocurrencies
 */
export const astrodegenTool = async (context: any) => {
  console.log('AstroDegen tool called with context:', JSON.stringify(context, null, 2));
  
  try {
    const { symbol, format = 'full' } = context.context || context.args || context;
    
    console.log('Extracted params:', { symbol, format });
    
    if (!symbol) {
      console.error('No symbol provided');
      return {
        success: false,
        error: 'Please provide a cryptocurrency symbol (e.g., BTC, ETH, SOL)',
      };
    }
    
    const upperSymbol = String(symbol).toUpperCase();
    console.log('Fetching lunar signal for:', upperSymbol);
    
    if (format === 'summary') {
      // Get quick summary
      const summary = await getLunarTradingSummary(upperSymbol);
      return {
        success: true,
        symbol: upperSymbol,
        format: 'summary',
        message: summary,
      };
    } else {
      // Get full trading signal
      const result = await getLunarTradingSignal(upperSymbol);
      
      return {
        success: true,
        symbol: upperSymbol,
        format: 'full',
        signal: result.signal.signal,
        confidence: result.signal.confidence,
        riskLevel: result.signal.riskLevel,
        moonPhase: result.moonPhase.phase,
        moonEmoji: result.moonPhase.emoji,
        daysUntilFullMoon: result.moonPhase.daysUntilFullMoon,
        isFullMoon: result.moonPhase.isFullMoon,
        trend: result.trend.direction,
        trendStrength: result.trend.strength,
        currentPrice: result.tokenInfo.quote.USD.price,
        priceChange24h: result.tokenInfo.quote.USD.percent_change_24h,
        priceChange7d: result.tokenInfo.quote.USD.percent_change_7d,
        recommendation: result.signal.recommendation,
        reason: result.signal.reason,
        stopLoss: result.signal.stopLoss,
        takeProfit: result.signal.takeProfit,
      };
    }
  } catch (error: any) {
    console.error('AstroDegen tool error:', error);
    console.error('Error stack:', error.stack);
    return {
      success: false,
      error: error.message || 'Failed to get lunar trading signal. Please check your CoinMarketCap API key is set in .env file.',
      details: 'Make sure COINMARKETCAP_API is configured in your .env file.',
      errorType: error.constructor.name,
      stack: error.stack,
    };
  }
};
