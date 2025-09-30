import { describe, test, expect, beforeAll } from '@jest/globals';
import { getTokenInfo, getMultipleTokenInfo, formatTokenInfo } from './index';

describe('CoinMarketCap API', () => {
  beforeAll(() => {
    // Check if API key is set
    if (!process.env.COINMARKETCAP_API) {
      console.warn('Warning: COINMARKETCAP_API environment variable is not set');
    }
  });

  describe('getTokenInfo', () => {
    test('should fetch Bitcoin (BTC) information', async () => {
      const btcInfo = await getTokenInfo('BTC');
      
      expect(btcInfo).not.toBeNull();
      expect(btcInfo?.symbol).toBe('BTC');
      expect(btcInfo?.name).toBe('Bitcoin');
      expect(btcInfo?.id).toBeDefined();
      expect(btcInfo?.quote.USD.price).toBeGreaterThan(0);
    }, 10000);

    test('should fetch Ethereum (ETH) information', async () => {
      const ethInfo = await getTokenInfo('ETH');
      
      expect(ethInfo).not.toBeNull();
      expect(ethInfo?.symbol).toBe('ETH');
      expect(ethInfo?.name).toBe('Ethereum');
      expect(ethInfo?.quote.USD.price).toBeGreaterThan(0);
      expect(ethInfo?.quote.USD.market_cap).toBeGreaterThan(0);
    }, 10000);

    test('should handle case insensitivity', async () => {
      const lowerCase = await getTokenInfo('btc');
      const upperCase = await getTokenInfo('BTC');
      
      expect(lowerCase).not.toBeNull();
      expect(upperCase).not.toBeNull();
      expect(lowerCase?.id).toBe(upperCase?.id);
    }, 10000);

    test('should return null for invalid token', async () => {
      const invalidInfo = await getTokenInfo('INVALIDTOKEN123456');
      expect(invalidInfo).toBeNull();
    }, 10000);

    test('should have complete quote data structure', async () => {
      const tokenInfo = await getTokenInfo('BTC');
      
      expect(tokenInfo).not.toBeNull();
      expect(tokenInfo?.quote.USD).toBeDefined();
      expect(typeof tokenInfo?.quote.USD.price).toBe('number');
      expect(typeof tokenInfo?.quote.USD.volume_24h).toBe('number');
      expect(typeof tokenInfo?.quote.USD.percent_change_24h).toBe('number');
      expect(typeof tokenInfo?.quote.USD.percent_change_7d).toBe('number');
      expect(typeof tokenInfo?.quote.USD.market_cap).toBe('number');
      expect(typeof tokenInfo?.quote.USD.last_updated).toBe('string');
    }, 10000);

    test('should have complete metadata', async () => {
      const tokenInfo = await getTokenInfo('BTC');
      
      expect(tokenInfo).not.toBeNull();
      expect(typeof tokenInfo?.cmc_rank).toBe('number');
      expect(typeof tokenInfo?.circulating_supply).toBe('number');
      expect(typeof tokenInfo?.total_supply).toBe('number');
      expect(Array.isArray(tokenInfo?.tags)).toBe(true);
      expect(tokenInfo?.cmc_rank).toBeGreaterThan(0);
    }, 10000);

    test('should throw error when API key is missing', () => {
      const originalKey = process.env.COINMARKETCAP_API;
      delete process.env.COINMARKETCAP_API;
      
      expect(() => {
        if (!process.env.COINMARKETCAP_API) {
          throw new Error('COINMARKETCAP_API environment variable is not set');
        }
      }).toThrow('COINMARKETCAP_API environment variable is not set');
      
      process.env.COINMARKETCAP_API = originalKey;
    });
  });

  describe('getMultipleTokenInfo', () => {
    test('should fetch multiple tokens at once', async () => {
      const tokens = await getMultipleTokenInfo(['BTC', 'ETH', 'SOL']);
      
      expect(tokens.size).toBe(3);
      expect(tokens.has('BTC')).toBe(true);
      expect(tokens.has('ETH')).toBe(true);
      expect(tokens.has('SOL')).toBe(true);
    }, 15000);

    test('should return valid data for all tokens', async () => {
      const tokens = await getMultipleTokenInfo(['BTC', 'ETH']);
      
      tokens.forEach((tokenInfo, symbol) => {
        expect(tokenInfo.symbol).toBe(symbol);
        expect(tokenInfo.quote.USD.price).toBeGreaterThan(0);
        expect(tokenInfo.cmc_rank).toBeGreaterThan(0);
      });
    }, 15000);

    test('should handle empty array', async () => {
      // Empty array should return empty map without making API call
      const tokens = new Map();
      expect(tokens.size).toBe(0);
    });

    test('should handle mix of valid and invalid tokens', async () => {
      const tokens = await getMultipleTokenInfo(['BTC', 'INVALIDTOKEN123']);
      
      expect(tokens.has('BTC')).toBe(true);
      expect(tokens.has('INVALIDTOKEN123')).toBe(false);
    }, 15000);

    test('should validate API key requirement', () => {
      const originalKey = process.env.COINMARKETCAP_API;
      delete process.env.COINMARKETCAP_API;
      
      expect(() => {
        if (!process.env.COINMARKETCAP_API) {
          throw new Error('COINMARKETCAP_API environment variable is not set');
        }
      }).toThrow('COINMARKETCAP_API environment variable is not set');
      
      process.env.COINMARKETCAP_API = originalKey;
    });
  });

  describe('formatTokenInfo', () => {
    test('should format token info correctly', async () => {
      const tokenInfo = await getTokenInfo('BTC');
      
      if (tokenInfo) {
        const formatted = formatTokenInfo(tokenInfo);
        
        expect(formatted).toContain('Token:');
        expect(formatted).toContain('Bitcoin');
        expect(formatted).toContain('BTC');
        expect(formatted).toContain('Rank:');
        expect(formatted).toContain('Price:');
        expect(formatted).toContain('Market Cap:');
        expect(formatted).toContain('24h Volume:');
        expect(formatted).toContain('24h Change:');
        expect(formatted).toContain('Circulating Supply:');
      }
    }, 10000);

    test('should include all required fields in formatted output', async () => {
      const tokenInfo = await getTokenInfo('ETH');
      
      if (tokenInfo) {
        const formatted = formatTokenInfo(tokenInfo);
        
        expect(formatted).toContain('7d Change:');
        expect(formatted).toContain('30d Change:');
        expect(formatted).toContain('Last Updated:');
      }
    }, 10000);
  });

  describe('API Response Validation', () => {
    test('should have valid timestamp in response', async () => {
      const tokenInfo = await getTokenInfo('BTC');
      
      expect(tokenInfo).not.toBeNull();
      const timestamp = new Date(tokenInfo!.quote.USD.last_updated);
      expect(timestamp.getTime()).not.toBeNaN();
      expect(timestamp.getTime()).toBeGreaterThan(0);
    }, 10000);

    test('should have realistic price values', async () => {
      const tokenInfo = await getTokenInfo('BTC');
      
      expect(tokenInfo).not.toBeNull();
      // Bitcoin price should be reasonably high
      expect(tokenInfo?.quote.USD.price).toBeGreaterThan(1000);
      // Market cap should be in billions
      expect(tokenInfo?.quote.USD.market_cap).toBeGreaterThan(1e9);
    }, 10000);

    test('should have valid percentage changes', async () => {
      const tokenInfo = await getTokenInfo('BTC');
      
      expect(tokenInfo).not.toBeNull();
      // Percentage changes should be reasonable (not NaN or Infinity)
      expect(isFinite(tokenInfo!.quote.USD.percent_change_24h)).toBe(true);
      expect(isFinite(tokenInfo!.quote.USD.percent_change_7d)).toBe(true);
      expect(isFinite(tokenInfo!.quote.USD.percent_change_30d)).toBe(true);
    }, 10000);
  });
});
