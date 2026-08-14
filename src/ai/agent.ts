import { expect, Page, test } from '@playwright/test';
import { planWithLlm } from './llm';
import { matchSkill, skills } from './skills';

/**
 * AI-shaped Playwright agent for SDET demos.
 *
 * - `act(intent)` resolves natural language to a skill (deterministic) or LLM plan (optional)
 * - `assertVisible(text)` / `assertUrl` keep checks readable like Midscene/Stagehand-style APIs
 */
export class AiWebAgent {
  constructor(private readonly page: Page) {}

  async act(intent: string) {
    await test.step(`ai.act: ${intent}`, async () => {
      const matched = matchSkill(intent);
      if (matched) {
        await matched.skill.run({ page: this.page, args: matched.args });
        return;
      }

      const planned = await planWithLlm(intent);
      if (!planned) {
        throw new Error(
          `No skill matched intent "${intent}". Add a skill in src/ai/skills.ts or set OPENAI_API_KEY for LLM planning.`
        );
      }

      const skill = skills.find((item) => item.id === planned.skillId);
      if (!skill) {
        throw new Error(`LLM returned unknown skillId "${planned.skillId}"`);
      }
      await skill.run({ page: this.page, args: planned.args ?? {} });
    });
  }

  async assertVisible(text: string | RegExp) {
    await test.step(`ai.assertVisible: ${text}`, async () => {
      await expect(this.page.getByText(text).first()).toBeVisible();
    });
  }

  async assertAnyVisible(texts: Array<string | RegExp>) {
    await test.step(`ai.assertAnyVisible: ${texts.join(' | ')}`, async () => {
      let lastError: unknown;
      for (const text of texts) {
        try {
          await expect(this.page.getByText(text).first()).toBeVisible({ timeout: 3000 });
          return;
        } catch (error) {
          lastError = error;
        }
      }
      throw lastError ?? new Error('assertAnyVisible failed');
    });
  }

  async assertProductResult(name: string | RegExp) {
    await test.step(`ai.assertProductResult: ${name}`, async () => {
      await expect(this.page.locator('.productinfo p').filter({ hasText: name }).first()).toBeVisible();
    });
  }

  async assertUrl(part: string | RegExp) {
    await test.step(`ai.assertUrl: ${part}`, async () => {
      await expect(this.page).toHaveURL(part);
    });
  }
}

export function createAiAgent(page: Page) {
  return new AiWebAgent(page);
}
