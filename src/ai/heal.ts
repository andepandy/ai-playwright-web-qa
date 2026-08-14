import { Locator, Page } from '@playwright/test';

export type HealCandidate = {
  description: string;
  locate: (page: Page) => Locator;
};

/**
 * Self-healing locator: try accessibility-first strategies, then fall back.
 * This mirrors what AI locator healers do, without needing a model in CI.
 */
export async function healFind(page: Page, candidates: HealCandidate[], timeout = 8000): Promise<Locator> {
  const errors: string[] = [];

  for (const candidate of candidates) {
    const locator = candidate.locate(page);
    try {
      await locator.first().waitFor({ state: 'visible', timeout });
      return locator.first();
    } catch (error) {
      errors.push(`${candidate.description}: ${(error as Error).message.split('\n')[0]}`);
    }
  }

  throw new Error(
    `Self-heal failed after ${candidates.length} strategies.\n${errors.map((line) => `- ${line}`).join('\n')}`
  );
}

export function byRoleName(role: Parameters<Page['getByRole']>[0], name: string | RegExp): HealCandidate {
  return {
    description: `role=${role} name=${name}`,
    locate: (page) => page.getByRole(role, { name }),
  };
}

export function byLabel(text: string | RegExp): HealCandidate {
  return {
    description: `label=${text}`,
    locate: (page) => page.getByLabel(text),
  };
}

export function byPlaceholder(text: string | RegExp): HealCandidate {
  return {
    description: `placeholder=${text}`,
    locate: (page) => page.getByPlaceholder(text),
  };
}

export function byTestId(testId: string): HealCandidate {
  return {
    description: `testid=${testId}`,
    locate: (page) => page.getByTestId(testId),
  };
}

export function byCss(selector: string): HealCandidate {
  return {
    description: `css=${selector}`,
    locate: (page) => page.locator(selector),
  };
}
