# Nosana API Module

This module provides a TypeScript interface to interact with the Nosana decentralized compute network's LLM API endpoint.

## Setup

The API configuration is read from your `.env` file:

```bash
API_BASE_URL=https://your-nosana-endpoint.node.k8s.prd.nos.ci/api
MODEL=gpt-oss:20b
```

## Usage

### Check API Health

```typescript
import { checkNosanaHealth } from './src/nosana';

const health = await checkNosanaHealth();
console.log(health.status); // 'healthy' or 'unhealthy'
console.log(health.model);  // Your configured model
```

### Send Chat Completion

```typescript
import { sendChatCompletion, extractResponseText } from './src/nosana';

// Simple question
const response = await sendChatCompletion('What is 2 + 2?');
const text = extractResponseText(response);
console.log(text); // "4" or similar response

// With system prompt
const response = await sendChatCompletion(
  'Explain blockchain',
  'You are a helpful crypto expert.'
);
const text = extractResponseText(response);
```

### Quick Test

```typescript
import { testNosanaAPI } from './src/nosana';

// Use default prompt
const result = await testNosanaAPI();
console.log(result);

// Use custom prompt
const result = await testNosanaAPI('What is AI?');
console.log(result);
```

## API Reference

### `checkNosanaHealth(): Promise<NosanaHealthResponse>`

Checks the health status of the Nosana API endpoint.

**Returns:**
```typescript
{
  status: string;    // 'healthy' or 'unhealthy'
  model?: string;    // Configured model name
  version?: string;  // API version (if available)
}
```

### `sendChatCompletion(prompt: string, systemPrompt?: string): Promise<NosanaAPIResponse>`

Sends a chat completion request to the Nosana API.

**Parameters:**
- `prompt` - The user's message/question
- `systemPrompt` - Optional system prompt to set context

**Returns:**
```typescript
{
  id?: string;
  model?: string;
  choices?: Array<{
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}
```

### `extractResponseText(response: NosanaAPIResponse): string`

Extracts the generated text from an API response.

**Parameters:**
- `response` - The API response object

**Returns:**
- The generated text content as a string

### `testNosanaAPI(testPrompt?: string): Promise<string>`

Quick test function to verify the API is working.

**Parameters:**
- `testPrompt` - Optional test prompt (default: "Hello, how are you?")

**Returns:**
- The API response text

## Response Structure

The API returns responses in OpenAI-compatible format:

```typescript
{
  id: "chatcmpl-123",
  object: "chat.completion",
  created: 1677652288,
  model: "gpt-oss:20b",
  choices: [{
    index: 0,
    message: {
      role: "assistant",
      content: "The response text"
    },
    finish_reason: "stop"
  }],
  usage: {
    prompt_tokens: 10,
    completion_tokens: 20,
    total_tokens: 30
  }
}
```

## Error Handling

All functions throw errors in the following cases:
- Missing environment variables (`API_BASE_URL` or `MODEL`)
- Network errors
- Invalid API responses
- API errors (4xx, 5xx status codes)

Always wrap API calls in try-catch blocks:

```typescript
try {
  const response = await sendChatCompletion('Hello');
  console.log(extractResponseText(response));
} catch (error) {
  console.error('API call failed:', error);
}
```

## Testing

Run the test suite:

```bash
# Run all Nosana API tests
npm run test:nosana

# Run with coverage
npm run test:coverage

# Run example
npx tsx src/nosana/example.ts
```

## Integration with Mastra

This module is designed to work alongside your Mastra agents. The same API endpoint configured here is used by the Mastra framework for agent operations.

## Rate Limits

Be mindful of rate limits on the Nosana network. The free tier typically allows:
- Limited requests per minute
- Token usage caps

For production use, consider implementing:
- Request queuing
- Retry logic with exponential backoff
- Token usage monitoring
