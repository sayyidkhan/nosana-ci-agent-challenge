# CoinMarketCap API Module

This module provides a TypeScript interface to fetch cryptocurrency token information from the CoinMarketCap API.

## Setup

1. Get your API key from [CoinMarketCap](https://coinmarketcap.com/api/)
2. Add it to your `.env` file:
   ```
   COINMARKETCAP_API=your_api_key_here
   ```

## Usage

### Get Single Token Information

```typescript
import { getTokenInfo, formatTokenInfo } from './src/coinmarketcap';

// Fetch token info
const tokenInfo = await getTokenInfo('BTC');

if (tokenInfo) {
  console.log(formatTokenInfo(tokenInfo));
  // Or access specific properties
  console.log(`Price: $${tokenInfo.quote.USD.price}`);
  console.log(`Market Cap: $${tokenInfo.quote.USD.market_cap}`);
}
```

### Get Multiple Tokens at Once

```typescript
import { getMultipleTokenInfo } from './src/coinmarketcap';

const tokens = await getMultipleTokenInfo(['BTC', 'ETH', 'SOL']);

tokens.forEach((tokenInfo, symbol) => {
  console.log(`${symbol}: $${tokenInfo.quote.USD.price}`);
});
```

## API Reference

### `getTokenInfo(symbol: string): Promise<TokenInfo | null>`

Fetches information for a single cryptocurrency token.

**Parameters:**
- `symbol` - Token symbol (e.g., 'BTC', 'ETH', 'SOL')

**Returns:**
- `TokenInfo` object or `null` if token not found

### `getMultipleTokenInfo(symbols: string[]): Promise<Map<string, TokenInfo>>`

Fetches information for multiple tokens in a single API call.

**Parameters:**
- `symbols` - Array of token symbols

**Returns:**
- Map of symbol to `TokenInfo` object

### `formatTokenInfo(tokenInfo: TokenInfo): string`

Formats token information into a human-readable string.

**Parameters:**
- `tokenInfo` - Token information object

**Returns:**
- Formatted string with key metrics

## TokenInfo Interface

```typescript
interface TokenInfo {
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
```

## Error Handling

The module throws errors in the following cases:
- Missing API key
- Network errors
- Invalid API responses
- API rate limits exceeded

Always wrap API calls in try-catch blocks:

```typescript
try {
  const tokenInfo = await getTokenInfo('BTC');
  console.log(tokenInfo);
} catch (error) {
  console.error('Failed to fetch token info:', error);
}
```

## Rate Limits

CoinMarketCap API has rate limits depending on your plan:
- Basic: 333 calls/day
- Hobbyist: 10,000 calls/month
- Startup: 30,000 calls/month
- Standard: 100,000 calls/month

Use `getMultipleTokenInfo()` when fetching multiple tokens to reduce API calls.
