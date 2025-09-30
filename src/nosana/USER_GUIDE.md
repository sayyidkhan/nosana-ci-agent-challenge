# Nosana API Module - User Guide

This module provides a TypeScript interface to interact with the Nosana decentralized compute network's LLM API endpoint.

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Setup](#setup)
3. [Basic Usage](#basic-usage)
4. [API Reference](#api-reference)
5. [Testing](#testing)
6. [Examples](#examples)
7. [Troubleshooting](#troubleshooting)

## 🚀 Quick Start

```bash
# 1. Ensure your .env file has the Nosana endpoint configured
# 2. Run the example
npx tsx src/nosana/example.ts

# 3. Run tests to verify API is working
npm run test:nosana
```

## ⚙️ Setup

### Environment Variables

The API configuration is read from your `.env` file:

```bash
# Nosana LLM Endpoint
API_BASE_URL=https://zbfffep2ofxamrpyqaeevykmy7zhcrpsllmfruyqt8jb.node.k8s.prd.nos.ci/api
MODEL=gpt-oss:20b
```

**Important:** The `API_BASE_URL` should end with `/api`. The module will use this to construct the full endpoint path.

## 📖 Basic Usage

### 1. Check API Health

First, verify that the Nosana API endpoint is accessible:

```typescript
import { checkNosanaHealth } from './src/nosana';

const health = await checkNosanaHealth();
console.log(health.status); // 'healthy' or 'unhealthy'
console.log(health.model);  // 'gpt-oss:20b'
```

### 2. Send a Simple Question

Ask the AI a question and get a response:

```typescript
import { sendChatCompletion, extractResponseText } from './src/nosana';

const response = await sendChatCompletion('What is 2 + 2?');
const text = extractResponseText(response);
console.log(text); // "The answer is 4."
```

### 3. Use System Prompts

Guide the AI's behavior with a system prompt:

```typescript
const response = await sendChatCompletion(
  'Explain blockchain in simple terms',
  'You are a helpful crypto expert who explains things simply.'
);
const text = extractResponseText(response);
console.log(text);
```

### 4. Quick API Test

Use the convenience function to quickly test the API:

```typescript
import { testNosanaAPI } from './src/nosana';

// Default test
const result = await testNosanaAPI();
console.log(result);

// Custom test
const result = await testNosanaAPI('Tell me a fun fact about space');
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

## 📊 Response Structure

The Nosana API returns responses in the following format:

```typescript
{
  model: "gpt-oss:20b",
  created_at: "2025-09-30T08:09:31.095074529Z",
  message: {
    role: "assistant",
    content: "Hello! 👋 How can I assist you today?",
    thinking: "The user says 'Hello'. We should respond in a friendly way..."
  },
  done: true,
  done_reason: "stop",
  total_duration: 725595035,      // in nanoseconds
  load_duration: 351759934,
  prompt_eval_count: 68,          // prompt tokens
  prompt_eval_duration: 31539352,
  eval_count: 42,                 // completion tokens
  eval_duration: 340132274
}
```

**Key Fields:**
- `message.content` - The AI's response text
- `message.thinking` - Optional reasoning process (unique to this model)
- `prompt_eval_count` - Number of tokens in your prompt
- `eval_count` - Number of tokens in the response
- `total_duration` - Total time taken (in nanoseconds)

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

## 🧪 Testing

### Run Tests

```bash
# Run all Nosana API tests (23 tests)
npm run test:nosana

# Run all project tests
npm test

# Run with coverage report
npm run test:coverage
```

**Expected Results:**
- ✅ 20+ tests should pass
- ⏱️ Tests take ~45 seconds to complete
- 📊 Tests cover: health checks, chat completions, error handling, response validation

### Run Examples

```bash
# Run the interactive example
npx tsx src/nosana/example.ts
```

**What the example does:**
1. Checks API health
2. Sends simple questions
3. Uses system prompts
4. Tests multiple questions
5. Shows response metadata

## 💡 Examples

### Example 1: Build a Simple Chatbot

```typescript
import { sendChatCompletion, extractResponseText } from './src/nosana';

async function chatbot(userMessage: string): Promise<string> {
  const systemPrompt = 'You are a helpful assistant.';
  const response = await sendChatCompletion(userMessage, systemPrompt);
  return extractResponseText(response);
}

// Usage
const reply = await chatbot('What is the weather like?');
console.log(reply);
```

### Example 2: Math Tutor

```typescript
import { sendChatCompletion, extractResponseText } from './src/nosana';

async function mathTutor(problem: string): Promise<string> {
  const systemPrompt = 'You are a patient math tutor who explains step-by-step.';
  const response = await sendChatCompletion(problem, systemPrompt);
  return extractResponseText(response);
}

const answer = await mathTutor('How do I solve 2x + 5 = 15?');
console.log(answer);
```

### Example 3: Code Explainer

```typescript
import { sendChatCompletion, extractResponseText } from './src/nosana';

async function explainCode(code: string): Promise<string> {
  const systemPrompt = 'You are a coding expert who explains code clearly.';
  const prompt = `Explain this code:\n\n${code}`;
  const response = await sendChatCompletion(prompt, systemPrompt);
  return extractResponseText(response);
}

const explanation = await explainCode('const x = [1,2,3].map(n => n * 2);');
console.log(explanation);
```

### Example 4: Batch Processing

```typescript
import { sendChatCompletion, extractResponseText } from './src/nosana';

async function processQuestions(questions: string[]): Promise<string[]> {
  const answers = [];
  
  for (const question of questions) {
    const response = await sendChatCompletion(question);
    const answer = extractResponseText(response);
    answers.push(answer);
  }
  
  return answers;
}

const questions = [
  'What is TypeScript?',
  'What is Node.js?',
  'What is npm?'
];

const answers = await processQuestions(questions);
answers.forEach((answer, i) => {
  console.log(`Q: ${questions[i]}`);
  console.log(`A: ${answer}\n`);
});
```

## Integration with Mastra

This module is designed to work alongside your Mastra agents. The same API endpoint configured here is used by the Mastra framework for agent operations.

## 🔧 Troubleshooting

### Common Issues

#### 1. "API_BASE_URL environment variable is not set"

**Solution:** Check your `.env` file exists and contains:
```bash
API_BASE_URL=https://zbfffep2ofxamrpyqaeevykmy7zhcrpsllmfruyqt8jb.node.k8s.prd.nos.ci/api
MODEL=gpt-oss:20b
```

#### 2. "Nosana API error: 404 Not Found"

**Solution:** Verify the endpoint URL ends with `/api` and the path is correct. The API uses `/api/chat` not `/api/chat/completions`.

#### 3. Tests are slow or timing out

**Solution:** This is normal. The Nosana API can take 1-3 seconds per request. Tests have 30-second timeouts to accommodate this.

#### 4. "fetch is not defined" error

**Solution:** Ensure you're using Node.js 18+ which has built-in fetch support, or install `node-fetch`.

#### 5. Network errors or connection refused

**Solution:** 
- Check your internet connection
- Verify the Nosana endpoint is accessible
- Try running: `curl https://zbfffep2ofxamrpyqaeevykmy7zhcrpsllmfruyqt8jb.node.k8s.prd.nos.ci/api/tags`

### Debug Mode

To see detailed request/response information, add console logs:

```typescript
const response = await sendChatCompletion('Hello');
console.log('Full response:', JSON.stringify(response, null, 2));
```

## ⚡ Performance Tips

### Response Times
- Typical response time: **1-3 seconds**
- Longer prompts = longer response times
- System prompts add minimal overhead

### Token Usage
- Monitor `prompt_eval_count` and `eval_count` in responses
- Shorter prompts = faster responses and lower token usage
- The model has a context window limit

### Best Practices
1. **Reuse connections** - Don't create new instances for each request
2. **Batch requests** - Process multiple questions sequentially
3. **Handle errors gracefully** - Always use try-catch blocks
4. **Cache responses** - Store frequently asked questions
5. **Rate limiting** - Add delays between requests if needed

## 📚 Additional Resources

- [Nosana Documentation](https://docs.nosana.io)
- [Nosana Dashboard](https://dashboard.nosana.com)
- [Mastra Framework](https://mastra.ai/docs)
- [Project README](../../README.md)

## 🆘 Getting Help

If you encounter issues:
1. Check this troubleshooting guide
2. Review the test suite for working examples
3. Run `npm run test:nosana` to verify setup
4. Check [Nosana Discord](https://nosana.com/discord) for support

## 📝 Summary

**Quick Commands:**
```bash
# Test the API
npm run test:nosana

# Run examples
npx tsx src/nosana/example.ts

# Check your setup
node -e "require('dotenv').config(); console.log(process.env.API_BASE_URL)"
```

**Key Functions:**
- `checkNosanaHealth()` - Verify API is accessible
- `sendChatCompletion(prompt, systemPrompt?)` - Send messages to AI
- `extractResponseText(response)` - Get text from response
- `testNosanaAPI(prompt?)` - Quick test function

**Response Format:**
- `response.message.content` - The AI's answer
- `response.prompt_eval_count` - Input tokens
- `response.eval_count` - Output tokens
- `response.total_duration` - Time taken (nanoseconds)

---

**Ready to use the Nosana API!** 🚀

Start with the examples, run the tests, and integrate into your application.
