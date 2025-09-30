import { describe, test, expect, beforeAll } from '@jest/globals';
import {
  checkNosanaHealth,
  sendChatCompletion,
  extractResponseText,
  testNosanaAPI,
} from './index';

describe('Nosana API', () => {
  beforeAll(() => {
    // Check if required environment variables are set
    if (!process.env.API_BASE_URL) {
      console.warn('Warning: API_BASE_URL environment variable is not set');
    }
    if (!process.env.MODEL) {
      console.warn('Warning: MODEL environment variable is not set');
    }
  });

  describe('Environment Configuration', () => {
    test('should have API_BASE_URL configured', () => {
      expect(process.env.API_BASE_URL).toBeDefined();
      expect(process.env.API_BASE_URL).toContain('http');
    });

    test('should have MODEL configured', () => {
      expect(process.env.MODEL).toBeDefined();
      expect(process.env.MODEL).toBeTruthy();
    });

    test('should have valid API_BASE_URL format', () => {
      const url = process.env.API_BASE_URL;
      expect(url).toMatch(/^https?:\/\/.+/);
    });
  });

  describe('checkNosanaHealth', () => {
    test('should check API health status', async () => {
      const health = await checkNosanaHealth();
      
      expect(health).toBeDefined();
      expect(health.status).toBeDefined();
      expect(health.model).toBe(process.env.MODEL);
    }, 15000);

    test('should return health object with required fields', async () => {
      const health = await checkNosanaHealth();
      
      expect(health).toHaveProperty('status');
      expect(health).toHaveProperty('model');
    }, 15000);
  });

  describe('sendChatCompletion', () => {
    test('should send a simple chat completion request', async () => {
      const response = await sendChatCompletion('Say "Hello World"');
      
      expect(response).toBeDefined();
      expect(response.message).toBeDefined();
      expect(response.message.content).toBeDefined();
    }, 30000);

    test('should handle system prompts', async () => {
      const response = await sendChatCompletion(
        'What is 2+2?',
        'You are a helpful math assistant.'
      );
      
      expect(response).toBeDefined();
      expect(response.message).toBeDefined();
      expect(response.message.content).toBeDefined();
    }, 30000);

    test('should return valid response structure', async () => {
      const response = await sendChatCompletion('Hello');
      
      expect(response).toHaveProperty('message');
      expect(response).toHaveProperty('model');
      expect(response).toHaveProperty('done');
      expect(response.message).toHaveProperty('content');
      expect(response.message).toHaveProperty('role');
    }, 30000);

    test('should handle mathematical questions', async () => {
      const response = await sendChatCompletion('What is 5 + 3?');
      const text = extractResponseText(response);
      
      expect(text).toBeDefined();
      expect(typeof text).toBe('string');
      expect(text.length).toBeGreaterThan(0);
      // The response should contain "8" somewhere
      expect(text).toMatch(/8/);
    }, 30000);

    test('should handle factual questions', async () => {
      const response = await sendChatCompletion('What is the capital of France?');
      const text = extractResponseText(response);
      
      expect(text).toBeDefined();
      expect(text.toLowerCase()).toContain('paris');
    }, 30000);

    test('should throw error when API_BASE_URL is missing', async () => {
      const originalUrl = process.env.API_BASE_URL;
      delete process.env.API_BASE_URL;
      
      await expect(sendChatCompletion('test')).rejects.toThrow(
        'API_BASE_URL environment variable is not set'
      );
      
      process.env.API_BASE_URL = originalUrl;
    });

    test('should throw error when MODEL is missing', async () => {
      const originalModel = process.env.MODEL;
      delete process.env.MODEL;
      
      await expect(sendChatCompletion('test')).rejects.toThrow(
        'MODEL environment variable is not set'
      );
      
      process.env.MODEL = originalModel;
    });
  });

  describe('extractResponseText', () => {
    test('should extract text from valid response', async () => {
      const response = await sendChatCompletion('Say hello');
      const text = extractResponseText(response);
      
      expect(text).toBeDefined();
      expect(typeof text).toBe('string');
      expect(text.length).toBeGreaterThan(0);
    }, 30000);

    test('should throw error for empty message', () => {
      const invalidResponse = {
        model: 'test',
        created_at: '2025-01-01',
        message: { role: 'assistant', content: '' },
        done: true,
        done_reason: 'stop',
      };
      
      expect(() => extractResponseText(invalidResponse)).toThrow(
        'No message content in API response'
      );
    });

    test('should throw error for missing message', () => {
      const invalidResponse = {
        model: 'test',
        created_at: '2025-01-01',
        message: null as any,
        done: true,
        done_reason: 'stop',
      };
      
      expect(() => extractResponseText(invalidResponse)).toThrow(
        'No message content in API response'
      );
    });
  });

  describe('testNosanaAPI', () => {
    test('should run basic API test with default prompt', async () => {
      const result = await testNosanaAPI();
      
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    }, 30000);

    test('should run API test with custom prompt', async () => {
      const result = await testNosanaAPI('What is 10 + 5?');
      
      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      expect(result).toMatch(/15/);
    }, 30000);

    test('should handle various prompt types', async () => {
      const prompts = [
        'Count from 1 to 3',
        'What color is the sky?',
        'Say the word "test"',
      ];

      for (const prompt of prompts) {
        const result = await testNosanaAPI(prompt);
        expect(result).toBeDefined();
        expect(result.length).toBeGreaterThan(0);
      }
    }, 60000);
  });

  describe('API Response Quality', () => {
    test('should provide coherent responses', async () => {
      const response = await sendChatCompletion(
        'Explain what AI is in one sentence.'
      );
      const text = extractResponseText(response);
      
      expect(text).toBeDefined();
      expect(text.length).toBeGreaterThan(10);
      expect(text.toLowerCase()).toMatch(/ai|artificial intelligence/);
    }, 30000);

    test('should handle multiple requests sequentially', async () => {
      const prompts = ['Say 1', 'Say 2', 'Say 3'];
      const results = [];

      for (const prompt of prompts) {
        const response = await sendChatCompletion(prompt);
        const text = extractResponseText(response);
        results.push(text);
      }

      expect(results.length).toBe(3);
      results.forEach(result => {
        expect(result).toBeDefined();
        expect(result.length).toBeGreaterThan(0);
      });
    }, 60000);

    test('should return token count statistics when available', async () => {
      const response = await sendChatCompletion('Hello');
      
      // Token stats are available in Nosana API
      if (response.prompt_eval_count !== undefined) {
        expect(response.prompt_eval_count).toBeGreaterThan(0);
      }
      if (response.eval_count !== undefined) {
        expect(response.eval_count).toBeGreaterThan(0);
      }
    }, 30000);
  });

  describe('Error Handling', () => {
    test('should handle network errors gracefully', async () => {
      const originalUrl = process.env.API_BASE_URL;
      process.env.API_BASE_URL = 'https://invalid-url-that-does-not-exist.com/api';
      
      await expect(sendChatCompletion('test')).rejects.toThrow();
      
      process.env.API_BASE_URL = originalUrl;
    }, 15000);

    test('should validate empty prompts', async () => {
      const response = await sendChatCompletion('');
      
      // Even with empty prompt, API should respond (might be an error or default response)
      expect(response).toBeDefined();
    }, 30000);
  });
});
