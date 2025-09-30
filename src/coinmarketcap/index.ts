import dotenv from 'dotenv';

dotenv.config();

const COINMARKETCAP_API_KEY = process.env.COINMARKETCAP_API;
const BASE_URL = 'https://pro-api.coinmarketcap.com/v2';

export interface TokenQuote {
  price: number;
  volume_24h: number;
  volume_change_24h: number;
  percent_change_1h: number;
  percent_change_24h: number;
  percent_change_7d: number;
  percent_change_30d: number;
  market_cap: number;
  market_cap_dominance: number;
  fully_diluted_market_cap: number;
  last_updated: string;
}

export interface TokenPlatform {
  id: number;
  name: string;
  symbol: string;
  slug: string;
  token_address: string;
}

export interface TokenInfo {
  id: number;
  name: string;
  symbol: string;
  slug: string;
  cmc_rank: number;
  num_market_pairs: number;
  circulating_supply: number;
  total_supply: number;
  max_supply: number | null;
  last_updated: string;
  date_added: string;
  tags: string[];
  platform: TokenPlatform | null;
  quote: {
    USD: TokenQuote;
  };
}

export interface CoinMarketCapResponse {
  data: {
    [key: string]: TokenInfo[];
  };
  status: {
    timestamp: string;
    error_code: number;
    error_message: string | null;
    elapsed: number;
    credit_count: number;
  };
}

/**
 * Fetches token information from CoinMarketCap API
 * @param symbol - Token symbol (e.g., 'BTC', 'ETH', 'SOL')
 * @returns Token information including price, market cap, volume, etc.
 */
export async function getTokenInfo(symbol: string): Promise<TokenInfo | null> {
  if (!COINMARKETCAP_API_KEY) {
    throw new Error('COINMARKETCAP_API environment variable is not set');
  }

  try {
    const url = `${BASE_URL}/cryptocurrency/quotes/latest?symbol=${symbol.toUpperCase()}`;
    
    const response = await fetch(url, {
      headers: {
        'X-CMC_PRO_API_KEY': COINMARKETCAP_API_KEY,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`CoinMarketCap API error: ${response.status} ${response.statusText}`);
    }

    const data: CoinMarketCapResponse = await response.json();

    if (data.status.error_code !== 0) {
      throw new Error(`CoinMarketCap API error: ${data.status.error_message}`);
    }

    // Get the first token from the response
    const tokenData = data.data[symbol.toUpperCase()];
    if (!tokenData || tokenData.length === 0) {
      return null;
    }

    return tokenData[0];
  } catch (error) {
    console.error('Error fetching token info:', error);
    throw error;
  }
}

/**
 * Fetches information for multiple tokens at once
 * @param symbols - Array of token symbols (e.g., ['BTC', 'ETH', 'SOL'])
 * @returns Map of symbol to token information
 */
export async function getMultipleTokenInfo(
  symbols: string[]
): Promise<Map<string, TokenInfo>> {
  if (!COINMARKETCAP_API_KEY) {
    throw new Error('COINMARKETCAP_API environment variable is not set');
  }

  try {
    const symbolsParam = symbols.map(s => s.toUpperCase()).join(',');
    const url = `${BASE_URL}/cryptocurrency/quotes/latest?symbol=${symbolsParam}`;
    
    const response = await fetch(url, {
      headers: {
        'X-CMC_PRO_API_KEY': COINMARKETCAP_API_KEY,
        'Accept': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`CoinMarketCap API error: ${response.status} ${response.statusText}`);
    }

    const data: CoinMarketCapResponse = await response.json();

    if (data.status.error_code !== 0) {
      throw new Error(`CoinMarketCap API error: ${data.status.error_message}`);
    }

    const result = new Map<string, TokenInfo>();
    
    for (const symbol of symbols) {
      const tokenData = data.data[symbol.toUpperCase()];
      if (tokenData && tokenData.length > 0) {
        result.set(symbol.toUpperCase(), tokenData[0]);
      }
    }

    return result;
  } catch (error) {
    console.error('Error fetching multiple token info:', error);
    throw error;
  }
}

/**
 * Formats token information into a human-readable string
 * @param tokenInfo - Token information from CoinMarketCap
 * @returns Formatted string with key token metrics
 */
export function formatTokenInfo(tokenInfo: TokenInfo): string {
  const quote = tokenInfo.quote.USD;
  
  return `
Token: ${tokenInfo.name} (${tokenInfo.symbol})
Rank: #${tokenInfo.cmc_rank}
Price: $${quote.price.toFixed(2)}
Market Cap: $${(quote.market_cap / 1e9).toFixed(2)}B
24h Volume: $${(quote.volume_24h / 1e9).toFixed(2)}B
24h Change: ${quote.percent_change_24h.toFixed(2)}%
7d Change: ${quote.percent_change_7d.toFixed(2)}%
30d Change: ${quote.percent_change_30d.toFixed(2)}%
Circulating Supply: ${tokenInfo.circulating_supply.toLocaleString()} ${tokenInfo.symbol}
${tokenInfo.max_supply ? `Max Supply: ${tokenInfo.max_supply.toLocaleString()} ${tokenInfo.symbol}` : 'Max Supply: Unlimited'}
Last Updated: ${new Date(quote.last_updated).toLocaleString()}
  `.trim();
}
