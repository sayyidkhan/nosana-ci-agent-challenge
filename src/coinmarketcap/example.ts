/**
 * Example usage of the CoinMarketCap API module
 * 
 * To run this example:
 * 1. Make sure you have COINMARKETCAP_API set in your .env file
 * 2. Run: npx tsx src/coinmarketcap/example.ts
 */

import { getTokenInfo, getMultipleTokenInfo, formatTokenInfo } from './index';

async function main() {
  console.log('CoinMarketCap API Example\n');

  // Example 1: Get single token
  console.log('=== Example 1: Get Bitcoin Info ===');
  try {
    const btc = await getTokenInfo('BTC');
    if (btc) {
      console.log(formatTokenInfo(btc));
    }
  } catch (error) {
    console.error('Error:', error);
  }

  console.log('\n=== Example 2: Get Multiple Tokens ===');
  try {
    const tokens = await getMultipleTokenInfo(['BTC', 'ETH', 'SOL', 'USDT']);
    
    console.log('Token Prices:');
    tokens.forEach((info, symbol) => {
      console.log(`${symbol}: $${info.quote.USD.price.toFixed(2)} (${info.quote.USD.percent_change_24h.toFixed(2)}% 24h)`);
    });
  } catch (error) {
    console.error('Error:', error);
  }

  console.log('\n=== Example 3: Access Specific Data ===');
  try {
    const eth = await getTokenInfo('ETH');
    if (eth) {
      console.log(`Token: ${eth.name} (${eth.symbol})`);
      console.log(`Current Price: $${eth.quote.USD.price.toFixed(2)}`);
      console.log(`Market Cap: $${(eth.quote.USD.market_cap / 1e9).toFixed(2)}B`);
      console.log(`24h Volume: $${(eth.quote.USD.volume_24h / 1e9).toFixed(2)}B`);
      console.log(`24h Change: ${eth.quote.USD.percent_change_24h.toFixed(2)}%`);
      console.log(`7d Change: ${eth.quote.USD.percent_change_7d.toFixed(2)}%`);
      console.log(`Rank: #${eth.cmc_rank}`);
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
