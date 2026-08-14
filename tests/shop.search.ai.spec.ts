import { test } from '@playwright/test';
import { createAiAgent } from '../src/ai/agent';

test.describe('AI SDET — shop search', () => {
  test('searches Automation Exercise for Dress via intents', async ({ page }) => {
    const ai = createAiAgent(page);

    await ai.act('open the shop products');
    await ai.act('search the shop for Dress');
    await ai.assertVisible(/Searched Products/i);
    await ai.assertProductResult(/Dress/i);
  });
});
