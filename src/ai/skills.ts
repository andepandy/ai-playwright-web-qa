import { Page } from '@playwright/test';
import { byCss, byPlaceholder, byRoleName, healFind } from './heal';

export type SkillContext = {
  page: Page;
  args: Record<string, string>;
};

export type Skill = {
  id: string;
  /** Natural-language patterns this skill can satisfy */
  patterns: RegExp[];
  run: (ctx: SkillContext) => Promise<void>;
};

/**
 * Deterministic "AI skills" registry.
 * In CI we resolve natural language to these skills.
 * With an LLM key, the planner can choose among the same skill ids.
 */
export const skills: Skill[] = [
  {
    id: 'open_the_internet_login',
    patterns: [/open (the )?internet login/i, /go to (the )?login page/i],
    async run({ page }) {
      await page.goto('https://the-internet.herokuapp.com/login');
    },
  },
  {
    id: 'login_with_credentials',
    patterns: [/log ?in as (?<user>\S+) \/ (?<pass>\S+)/i, /sign in with (?<user>\S+) and (?<pass>\S+)/i],
    async run({ page, args }) {
      const user = args.user ?? args.username;
      const pass = args.pass ?? args.password;
      if (!user || !pass) throw new Error('login_with_credentials needs user and pass');

      const username = await healFind(page, [
        byCss('#username'),
        byRoleName('textbox', /username/i),
        byPlaceholder(/username/i),
      ]);
      const password = await healFind(page, [
        byCss('#password'),
        byPlaceholder(/password/i),
      ]);
      const submit = await healFind(page, [
        byCss('button[type="submit"]'),
        byRoleName('button', /login|log in|submit/i),
      ]);

      await username.fill(user);
      await password.fill(pass);
      await submit.click();
    },
  },
  {
    id: 'open_automation_exercise_products',
    patterns: [/open (the )?shop products/i, /go to automation exercise products/i],
    async run({ page }) {
      await page.goto('https://www.automationexercise.com/products');
    },
  },
  {
    id: 'search_shop_for',
    patterns: [/search (the )?shop for (?<term>.+)/i, /search products? for (?<term>.+)/i],
    async run({ page, args }) {
      const term = (args.term ?? '').trim();
      if (!term) throw new Error('search_shop_for needs term');

      const input = await healFind(page, [
        byCss('#search_product'),
        byPlaceholder(/search/i),
        byRoleName('textbox', /search/i),
      ]);
      const button = await healFind(page, [
        byCss('#submit_search'),
        byRoleName('button', /search/i),
      ]);

      await input.fill(term);
      await button.click();
    },
  },
];

export function matchSkill(intent: string): { skill: Skill; args: Record<string, string> } | null {
  for (const skill of skills) {
    for (const pattern of skill.patterns) {
      const match = intent.match(pattern);
      if (!match) continue;
      const args: Record<string, string> = { ...(match.groups ?? {}) };
      return { skill, args };
    }
  }
  return null;
}
