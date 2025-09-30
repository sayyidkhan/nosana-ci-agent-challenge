import dotenv from 'dotenv';

dotenv.config();

const API_BASE_URL = process.env.API_BASE_URL;
const MODEL = process.env.MODEL;

export interface NosanaAPIResponse {
  model: string;
  created_at: string;
  message: {
    role: string;
    content: string;
    thinking?: string;
  };
  done: boolean;
  done_reason: string;
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

export interface NosanaHealthResponse {
  status: string;
  model?: string;
  version?: string;
}

/**
 * Tests the Nosana API endpoint health
 * @returns Health status of the API
 */
export async function checkNosanaHealth(): Promise<NosanaHealthResponse> {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL environment variable is not set');
  }

  try {
    // Try to get models list or tags endpoint
    const baseUrl = API_BASE_URL.replace('/api', '');
    const response = await fetch(`${baseUrl}/api/tags`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      return {
        status: 'healthy',
        model: MODEL,
        version: data.version || 'unknown',
      };
    }

    return {
      status: response.ok ? 'healthy' : 'unhealthy',
      model: MODEL,
    };
  } catch (error) {
    console.error('Error checking Nosana health:', error);
    throw error;
  }
}

/**
 * Sends a chat completion request to the Nosana API
 * @param prompt - The user prompt/message
 * @param systemPrompt - Optional system prompt
 * @returns API response with generated text
 */
export async function sendChatCompletion(
  prompt: string,
  systemPrompt?: string
): Promise<NosanaAPIResponse> {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL environment variable is not set');
  }

  if (!MODEL) {
    throw new Error('MODEL environment variable is not set');
  }

  try {
    const messages = [];
    
    if (systemPrompt) {
      messages.push({
        role: 'system',
        content: systemPrompt,
      });
    }

    messages.push({
      role: 'user',
      content: prompt,
    });

    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Nosana API error: ${response.status} ${response.statusText}`);
    }

    const data: NosanaAPIResponse = await response.json();
    return data;
  } catch (error) {
    console.error('Error sending chat completion:', error);
    throw error;
  }
}

/**
 * Extracts the generated text from the API response
 * @param response - The API response
 * @returns The generated text content
 */
export function extractResponseText(response: NosanaAPIResponse): string {
  if (!response.message || !response.message.content) {
    throw new Error('No message content in API response');
  }

  return response.message.content;
}

/**
 * Simple test function to verify the API is working
 * @param testPrompt - Optional test prompt (default: "Hello, how are you?")
 * @returns The API response text
 */
export async function testNosanaAPI(testPrompt: string = 'Hello, how are you?'): Promise<string> {
  const response = await sendChatCompletion(testPrompt);
  return extractResponseText(response);
}
