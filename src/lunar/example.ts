/**
 * AstroDegen Lunar Trading Bot - Example Usage
 * 
 * This example shows how to use the lunar trading bot to get signals for Bitcoin
 */

import { getLunarTradingSignal, getLunarTradingSummary, getMultipleLunarSignals } from './index';

async function main() {
  console.log('🌙 AstroDegen Lunar Trading Bot 🚀\n');
  console.log('═══════════════════════════════════════\n');

  try {
    // Example 1: Get full trading signal for Bitcoin
    console.log('📊 Getting lunar trading signal for Bitcoin...\n');
    const btcSignal = await getLunarTradingSignal('BTC');
    
    // Print the formatted signal
    console.log(btcSignal.formattedSignal);
    console.log('\n');
    
    // Example 2: Get quick summary
    console.log('📋 Quick Summary:\n');
    const summary = await getLunarTradingSummary('BTC');
    console.log(summary);
    console.log('\n');
    
    // Example 3: Get signals for multiple cryptos
    console.log('═══════════════════════════════════════\n');
    console.log('📊 Getting signals for multiple cryptos...\n');
    
    const symbols = ['BTC', 'ETH', 'SOL'];
    const signals = await getMultipleLunarSignals(symbols);
    
    for (const result of signals) {
      console.log(`\n${result.symbol}: ${result.signal.signal} ${result.signal.emoji}`);
      console.log(`  ${result.signal.recommendation}`);
    }
    
    console.log('\n═══════════════════════════════════════');
    
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
}

// Run the example
main();
