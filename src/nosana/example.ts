/**
 * Example usage of the Nosana API module
 * 
 * To run this example:
 * 1. Make sure you have API_BASE_URL and MODEL set in your .env file
 * 2. Run: npx tsx src/nosana/example.ts
 */

import {
  checkNosanaHealth,
  sendChatCompletion,
  extractResponseText,
  testNosanaAPI,
} from './index';

async function main() {
  console.log('Nosana API Example\n');

  // Example 1: Check API Health
  console.log('=== Example 1: Check API Health ===');
  try {
    const health = await checkNosanaHealth();
    console.log('Status:', health.status);
    console.log('Model:', health.model);
    if (health.version) {
      console.log('Version:', health.version);
    }
  } catch (error) {
    console.error('Health check failed:', error);
  }

  // Example 2: Simple Chat Completion
  console.log('\n=== Example 2: Simple Chat Completion ===');
  try {
    const response = await sendChatCompletion('What is 2 + 2?');
    const text = extractResponseText(response);
    console.log('Question: What is 2 + 2?');
    console.log('Response:', text);
  } catch (error) {
    console.error('Chat completion failed:', error);
  }

  // Example 3: Chat with System Prompt
  console.log('\n=== Example 3: Chat with System Prompt ===');
  try {
    const response = await sendChatCompletion(
      'Tell me about cryptocurrency',
      'You are a helpful crypto expert who explains things simply.'
    );
    const text = extractResponseText(response);
    console.log('Question: Tell me about cryptocurrency');
    console.log('Response:', text.substring(0, 200) + '...');
  } catch (error) {
    console.error('Chat completion failed:', error);
  }

  // Example 4: Quick Test Function
  console.log('\n=== Example 4: Quick API Test ===');
  try {
    const result = await testNosanaAPI('Say hello in 3 different languages');
    console.log('Test Result:', result);
  } catch (error) {
    console.error('API test failed:', error);
  }

  // Example 5: Multiple Questions
  console.log('\n=== Example 5: Multiple Questions ===');
  const questions = [
    'What is the capital of Japan?',
    'What is 15 * 7?',
    'Name a programming language',
  ];

  for (const question of questions) {
    try {
      const response = await sendChatCompletion(question);
      const text = extractResponseText(response);
      console.log(`Q: ${question}`);
      console.log(`A: ${text}\n`);
    } catch (error) {
      console.error(`Failed for question "${question}":`, error);
    }
  }

  // Example 6: Check Response Metadata
  console.log('=== Example 6: Response Metadata ===');
  try {
    const response = await sendChatCompletion('Hello!');
    console.log('Model:', response.model);
    console.log('Created at:', response.created_at);
    console.log('Done:', response.done);
    console.log('Done reason:', response.done_reason);
    if (response.prompt_eval_count !== undefined && response.eval_count !== undefined) {
      console.log('Token Usage:');
      console.log('  - Prompt tokens:', response.prompt_eval_count);
      console.log('  - Completion tokens:', response.eval_count);
      console.log('  - Total duration:', response.total_duration ? `${(response.total_duration / 1e9).toFixed(2)}s` : 'N/A');
    }
  } catch (error) {
    console.error('Metadata check failed:', error);
  }
}

main();
