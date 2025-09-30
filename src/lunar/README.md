# AstroDegen Lunar Trading Bot 🌕🚀

Trade with the moon, degen-style! This module implements the AstroDegen lunar trading strategy that uses moon phases to generate crypto trading signals.

## Strategy Overview

The AstroDegen strategy is based on lunar cycles and market reversals:

- **Full Moon + Uptrend** → **SELL** (take profits at peak)
- **Full Moon + Downtrend** → **BUY** (buy the dip at reversal)
- **Not Full Moon** → **HOLD** (wait ~14 days for next signal)

## Features

- 🌙 **Moon Phase Calculation** - Real-time lunar cycle tracking
- 📊 **Trend Analysis** - SMA and RSI-based trend detection
- ⚡ **Trading Signals** - BUY/SELL/HOLD recommendations
- 🛡️ **Risk Management** - Stop-loss and take-profit suggestions
- 💎 **Confidence Scoring** - Signal reliability metrics

## Installation

```bash
npm install
```

Make sure you have your CoinMarketCap API key set in `.env`:

```bash
COINMARKETCAP_API=your_api_key_here
```

## Usage

### Get Trading Signal for Bitcoin

```typescript
import { getLunarTradingSignal } from './src/lunar';

const signal = await getLunarTradingSignal('BTC');
console.log(signal.formattedSignal);
```

### Quick Summary

```typescript
import { getLunarTradingSummary } from './src/lunar';

const summary = await getLunarTradingSummary('BTC');
console.log(summary);
```

### Multiple Cryptocurrencies

```typescript
import { getMultipleLunarSignals } from './src/lunar';

const signals = await getMultipleLunarSignals(['BTC', 'ETH', 'SOL']);
signals.forEach(result => {
  console.log(`${result.symbol}: ${result.signal.signal}`);
});
```

## Run Example

```bash
npx tsx src/lunar/example.ts
```

## How It Works

### 1. Moon Phase Detection
Calculates the current lunar phase using astronomical algorithms:
- New Moon (🌑)
- Waxing Crescent (🌒)
- First Quarter (🌓)
- Waxing Gibbous (🌔)
- **Full Moon (🌕)** ← Signal Day!
- Waning Gibbous (🌖)
- Last Quarter (🌗)
- Waning Crescent (🌘)

### 2. Trend Analysis
Analyzes market trends using:
- **SMA (Simple Moving Average)** - 14-day average
- **RSI (Relative Strength Index)** - Momentum indicator
- **Price Changes** - 7d and 30d percentage changes

Determines if market is in:
- 📈 **Uptrend** - Price rising, bullish momentum
- 📉 **Downtrend** - Price falling, bearish momentum
- ➡️ **Sideways** - Consolidation, no clear direction

### 3. Signal Generation
Combines moon phase + trend to generate signals:

| Moon Phase | Trend | Signal | Reason |
|------------|-------|--------|--------|
| 🌕 Full Moon | 📈 Uptrend | **SELL** | Market reversal expected - take profits |
| 🌕 Full Moon | 📉 Downtrend | **BUY** | Market reversal expected - buy the dip |
| 🌕 Full Moon | ➡️ Sideways | NO SIGNAL | No clear trend to reverse |
| 🌒-🌘 Other | Any | **HOLD** | Wait for next Full Moon (~14 days) |

### 4. Risk Management
Each signal includes:
- **Confidence Score** (0-100%) - Signal reliability
- **Risk Level** (LOW/MEDIUM/HIGH) - Trade risk assessment
- **Stop-Loss** - Suggested loss limit (5-10%)
- **Take-Profit** - Suggested profit target (15-20%)

## Example Output

```
🚀 ═══════════════════════════════════════
   ASTRODEGEN LUNAR TRADING SIGNAL
═══════════════════════════════════════ 🌙

Asset: BTC
Price: $43,250

🌕📉 SIGNAL: SELL
Confidence: 90%
Risk Level: LOW

Moon Phase: 🌕 Full Moon
Market Trend: 📈 Uptrend (75% strength)

📊 Analysis:
Full Moon detected with Uptrend. Market reversal expected - time to take profits!

💡 Recommendation:
SELL AGGRESSIVELY - Strong uptrend likely to reverse at Full Moon

🛡️ Stop-Loss: 5%

═══════════════════════════════════════
⚠️  Not financial advice. DYOR. Trade responsibly.
═══════════════════════════════════════
```

## API Reference

### `getLunarTradingSignal(symbol: string)`
Get complete trading analysis for a cryptocurrency.

**Parameters:**
- `symbol` - Crypto symbol (e.g., 'BTC', 'ETH', 'SOL')

**Returns:** `LunarTradingResult` with:
- `tokenInfo` - Current price and market data
- `moonPhase` - Current lunar phase info
- `trend` - Market trend analysis
- `signal` - Trading signal with recommendation
- `formattedSignal` - Human-readable signal message

### `getLunarTradingSummary(symbol: string)`
Get a quick text summary of the trading status.

### `getMultipleLunarSignals(symbols: string[])`
Get signals for multiple cryptocurrencies at once.

## Modules

- **`moonPhase.ts`** - Moon phase calculation and tracking
- **`trendAnalysis.ts`** - Market trend detection (SMA, RSI)
- **`tradingSignal.ts`** - Signal generation and formatting
- **`index.ts`** - Main API and orchestration

## Disclaimer

⚠️ **This is not financial advice!** 

The AstroDegen bot is for educational and entertainment purposes. Trading cryptocurrencies carries significant risk. Always:
- Do Your Own Research (DYOR)
- Never invest more than you can afford to lose
- Use proper risk management
- Consider consulting a financial advisor

## License

MIT

---

Made with 🌙 by the AstroDegen team. Trade responsibly! 🚀
