import { test } from '@playwright/test';
import { createAiAgent } from '../src/ai/agent';

test.describe('AI SDET — The Internet login', () => {
  test('logs in with natural-language intents', async ({ page }) => {
    const ai = createAiAgent(page);

    await ai.act('open the internet login');
    await ai.act('log in as tomsmith / SuperSecretPassword!');
    await ai.assertUrl(/\/secure/);
    await ai.assertVisible(/You logged into a secure area!/i);
  });

  test('rejects bad credentials with healed locators', async ({ page }) => {
    const ai = createAiAgent(page);

    await ai.act('open the internet login');
    await ai.act('log in as tomsmith / wrong-password');
    await ai.assertUrl(/\/login/);
    await ai.assertVisible(/Your password is invalid!/i);
  });
});
