import { getTokenInfo, getMultipleTokenInfo, formatTokenInfo } from './index';

/**
 * Test suite for CoinMarketCap API module
 */

// ANSI color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

let passedTests = 0;
let failedTests = 0;

function logTest(testName: string, status: 'PASS' | 'FAIL' | 'SKIP', message?: string) {
  const statusColor = status === 'PASS' ? colors.green : status === 'FAIL' ? colors.red : colors.yellow;
  console.log(`${statusColor}[${status}]${colors.reset} ${colors.cyan}${testName}${colors.reset}`);
  if (message) {
    console.log(`  ${message}`);
  }
  if (status === 'PASS') passedTests++;
  if (status === 'FAIL') failedTests++;
}

function logSection(title: string) {
  console.log(`\n${colors.blue}${'='.repeat(60)}${colors.reset}`);
  console.log(`${colors.blue}${title}${colors.reset}`);
  console.log(`${colors.blue}${'='.repeat(60)}${colors.reset}\n`);
}

async function runTests() {
  console.log(`${colors.cyan}Starting CoinMarketCap API Tests...${colors.reset}\n`);

  // Check if API key is set
  if (!process.env.COINMARKETCAP_API) {
    console.log(`${colors.red}ERROR: COINMARKETCAP_API environment variable is not set${colors.reset}`);
    console.log(`${colors.yellow}Please add your API key to .env file${colors.reset}\n`);
    return;
  }

  // Test 1: Get single token info (BTC)
  logSection('Test 1: Fetch Single Token (BTC)');
  try {
    const btcInfo = await getTokenInfo('BTC');
    
    if (!btcInfo) {
      logTest('Get BTC info', 'FAIL', 'Returned null');
    } else {
      // Validate response structure
      const hasRequiredFields = 
        btcInfo.id &&
        btcInfo.name &&
        btcInfo.symbol === 'BTC' &&
        btcInfo.quote?.USD?.price > 0;

      if (hasRequiredFields) {
        logTest('Get BTC info', 'PASS', `Price: $${btcInfo.quote.USD.price.toFixed(2)}`);
        console.log(`  Name: ${btcInfo.name}`);
        console.log(`  Rank: #${btcInfo.cmc_rank}`);
        console.log(`  Market Cap: $${(btcInfo.quote.USD.market_cap / 1e9).toFixed(2)}B`);
      } else {
        logTest('Get BTC info', 'FAIL', 'Missing required fields');
      }
    }
  } catch (error) {
    logTest('Get BTC info', 'FAIL', `Error: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Test 2: Get single token info (ETH)
  logSection('Test 2: Fetch Single Token (ETH)');
  try {
    const ethInfo = await getTokenInfo('ETH');
    
    if (!ethInfo) {
      logTest('Get ETH info', 'FAIL', 'Returned null');
    } else {
      const hasRequiredFields = 
        ethInfo.id &&
        ethInfo.name &&
        ethInfo.symbol === 'ETH' &&
        ethInfo.quote?.USD?.price > 0;

      if (hasRequiredFields) {
        logTest('Get ETH info', 'PASS', `Price: $${ethInfo.quote.USD.price.toFixed(2)}`);
        console.log(`  24h Change: ${ethInfo.quote.USD.percent_change_24h.toFixed(2)}%`);
        console.log(`  Volume 24h: $${(ethInfo.quote.USD.volume_24h / 1e9).toFixed(2)}B`);
      } else {
        logTest('Get ETH info', 'FAIL', 'Missing required fields');
      }
    }
  } catch (error) {
    logTest('Get ETH info', 'FAIL', `Error: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Test 3: Get multiple tokens
  logSection('Test 3: Fetch Multiple Tokens (BTC, ETH, SOL)');
  try {
    const tokens = await getMultipleTokenInfo(['BTC', 'ETH', 'SOL']);
    
    if (tokens.size === 0) {
      logTest('Get multiple tokens', 'FAIL', 'Returned empty map');
    } else {
      const expectedTokens = ['BTC', 'ETH', 'SOL'];
      const allFound = expectedTokens.every(symbol => tokens.has(symbol));
      
      if (allFound) {
        logTest('Get multiple tokens', 'PASS', `Retrieved ${tokens.size} tokens`);
        tokens.forEach((tokenInfo, symbol) => {
          console.log(`  ${symbol}: $${tokenInfo.quote.USD.price.toFixed(2)}`);
        });
      } else {
        logTest('Get multiple tokens', 'FAIL', `Expected ${expectedTokens.length} tokens, got ${tokens.size}`);
      }
    }
  } catch (error) {
    logTest('Get multiple tokens', 'FAIL', `Error: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Test 4: Test case insensitivity
  logSection('Test 4: Case Insensitivity');
  try {
    const lowerCaseInfo = await getTokenInfo('btc');
    const upperCaseInfo = await getTokenInfo('BTC');
    
    if (lowerCaseInfo && upperCaseInfo && lowerCaseInfo.id === upperCaseInfo.id) {
      logTest('Case insensitivity', 'PASS', 'Both lowercase and uppercase work');
    } else {
      logTest('Case insensitivity', 'FAIL', 'Case handling inconsistent');
    }
  } catch (error) {
    logTest('Case insensitivity', 'FAIL', `Error: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Test 5: Invalid token symbol
  logSection('Test 5: Invalid Token Symbol');
  try {
    const invalidInfo = await getTokenInfo('INVALIDTOKEN123456');
    
    if (invalidInfo === null) {
      logTest('Invalid token handling', 'PASS', 'Correctly returned null for invalid token');
    } else {
      logTest('Invalid token handling', 'FAIL', 'Should return null for invalid token');
    }
  } catch (error) {
    // It's acceptable to throw an error for invalid tokens
    logTest('Invalid token handling', 'PASS', 'Correctly threw error for invalid token');
  }

  // Test 6: Format token info
  logSection('Test 6: Format Token Info');
  try {
    const tokenInfo = await getTokenInfo('BTC');
    
    if (!tokenInfo) {
      logTest('Format token info', 'SKIP', 'No token data to format');
    } else {
      const formatted = formatTokenInfo(tokenInfo);
      
      if (formatted.includes('Token:') && 
          formatted.includes('Price:') && 
          formatted.includes('Market Cap:')) {
        logTest('Format token info', 'PASS', 'Formatted output contains expected fields');
        console.log('\n' + formatted + '\n');
      } else {
        logTest('Format token info', 'FAIL', 'Formatted output missing expected fields');
      }
    }
  } catch (error) {
    logTest('Format token info', 'FAIL', `Error: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Test 7: Verify quote data structure
  logSection('Test 7: Verify Quote Data Structure');
  try {
    const tokenInfo = await getTokenInfo('BTC');
    
    if (!tokenInfo) {
      logTest('Quote data structure', 'FAIL', 'No token data');
    } else {
      const quote = tokenInfo.quote.USD;
      const hasAllFields = 
        typeof quote.price === 'number' &&
        typeof quote.volume_24h === 'number' &&
        typeof quote.percent_change_24h === 'number' &&
        typeof quote.percent_change_7d === 'number' &&
        typeof quote.market_cap === 'number' &&
        typeof quote.last_updated === 'string';

      if (hasAllFields) {
        logTest('Quote data structure', 'PASS', 'All quote fields present and correct type');
      } else {
        logTest('Quote data structure', 'FAIL', 'Missing or incorrect quote fields');
      }
    }
  } catch (error) {
    logTest('Quote data structure', 'FAIL', `Error: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Test 8: Verify token metadata
  logSection('Test 8: Verify Token Metadata');
  try {
    const tokenInfo = await getTokenInfo('BTC');
    
    if (!tokenInfo) {
      logTest('Token metadata', 'FAIL', 'No token data');
    } else {
      const hasMetadata = 
        typeof tokenInfo.cmc_rank === 'number' &&
        typeof tokenInfo.circulating_supply === 'number' &&
        typeof tokenInfo.total_supply === 'number' &&
        Array.isArray(tokenInfo.tags);

      if (hasMetadata) {
        logTest('Token metadata', 'PASS', 'All metadata fields present');
        console.log(`  CMC Rank: #${tokenInfo.cmc_rank}`);
        console.log(`  Circulating Supply: ${tokenInfo.circulating_supply.toLocaleString()}`);
        console.log(`  Tags: ${tokenInfo.tags.slice(0, 3).join(', ')}${tokenInfo.tags.length > 3 ? '...' : ''}`);
      } else {
        logTest('Token metadata', 'FAIL', 'Missing metadata fields');
      }
    }
  } catch (error) {
    logTest('Token metadata', 'FAIL', `Error: ${error instanceof Error ? error.message : String(error)}`);
  }

  // Summary
  logSection('Test Summary');
  const total = passedTests + failedTests;
  const passRate = total > 0 ? ((passedTests / total) * 100).toFixed(1) : '0.0';
  
  console.log(`${colors.green}Passed: ${passedTests}${colors.reset}`);
  console.log(`${colors.red}Failed: ${failedTests}${colors.reset}`);
  console.log(`${colors.cyan}Pass Rate: ${passRate}%${colors.reset}\n`);

  if (failedTests === 0) {
    console.log(`${colors.green}✓ All tests passed!${colors.reset}\n`);
  } else {
    console.log(`${colors.yellow}⚠ Some tests failed. Please check the output above.${colors.reset}\n`);
  }
}

// Run tests
runTests().catch(error => {
  console.error(`${colors.red}Fatal error running tests:${colors.reset}`, error);
  process.exit(1);
});
