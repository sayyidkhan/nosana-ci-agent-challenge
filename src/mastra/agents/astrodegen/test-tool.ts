import { z } from 'zod';

export const testToolSchema = z.object({
  symbol: z.string().describe('Cryptocurrency symbol'),
});

export const testTool = async (context: any) => {
  console.log('TEST TOOL CALLED!', context);
  
  return {
    success: true,
    message: 'Test tool works! The issue is with the lunar imports.',
    symbol: context.symbol || context.args?.symbol || 'UNKNOWN',
  };
};
