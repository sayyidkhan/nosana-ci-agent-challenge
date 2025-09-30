# AstroDegen: Lunar Trading Bot

**Tagline**: *"Trade with the moon, degen-style. 🌕🚀"*

---

## Core Features

1. **Lunar Signal Logic**:
   - **Full Moon**: Market reversal signals:
     - **Uptrend before Full Moon** → SELL.
     - **Downtrend before Full Moon** → BUY.
   - **Hold Period**: ~14 days (until the next lunar signal).
   - **No Trades**: Inactive between signals.

2. **Risk Management**:
   - **Stop-Loss**: 5–10%.
   - **Take-Profit**: Optional, 15–20%.

3. **Notifications**:
   - Simple, fun alerts like:
     - “🌕 Full Moon today: SELL signal triggered.”
     - “🌗 Waning Moon: Hold your position.”

4. **Crypto Focus**:
   - Works with volatile assets like BTC, ETH, and meme coins.

5. **Degen Branding**:
   - Meme-friendly UI and messages.
   - Moon emojis 🌕, 🚀, and fun Easter eggs like “REKT” for stop-loss triggers.

---

## User Flow

1. **Set Up**:
   - Link your crypto exchange via API keys.
   - Adjust stop-loss/take-profit preferences.

2. **Receive Signals**:
   - Get notified on Full Moon/New Moon events.

3. **Trade or Let Bot Trade**:
   - Execute trades manually or enable auto-trade.

4. **Track Progress**:
   - Use the dashboard for lunar phases, signal history, and performance metrics.

---

## Technical Overview

1. **APIs**:
   - **Exchange APIs**: Binance, Coinbase, KuCoin.
   - **Lunar Data API**: Fetch moon phases in real time.

2. **Backend Logic**:
   - Detect trends using price data (14-day SMA, RSI).
   - Generate signals based on trends and moon phases.
   - Enforce stop-loss/take-profit rules.

3. **Frontend**:
   - Dashboard with lunar overlays on price charts.
   - Signal alerts and performance tracking.

4. **Security**:
   - Encrypt API keys (AES-256).
   - Secure user authentication with OAuth2.

---

## Roadmap

### Phase 1: MVP (3 months)
- Full Moon signals with manual trading.
- Basic dashboard with lunar overlays.

### Phase 2: Automation (6 months)
- Add New Moon signals.
- Enable auto-trading via exchange APIs.
- Mobile app release.

### Phase 3: Community (9 months)
- Leaderboards for best-performing traders.
- Gamified elements like badges and streaks.

---

## Branding & Marketing

- **Tagline**: “Trade with the moon, degen-style. 🌕🚀”
- **Channels**: Twitter, Discord, Telegram, TikTok.
- **Community**: Host “Lunar Trading Challenges” and share success stories.