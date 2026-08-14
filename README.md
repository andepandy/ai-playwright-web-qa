# AI Playwright web QA

AI-shaped web SDET demo on Playwright: natural-language intents, self-healing locators, and an optional LLM planner.

This is the pattern behind tools like [Stagehand](https://stagehand.dev/) and [Midscene.js](https://midscenejs.com/) — intent APIs on top of a real browser — implemented as a small, clone-and-run portfolio suite.

## What it demonstrates

| Idea | How this repo does it |
| --- | --- |
| Intent-driven steps | `ai.act('search the shop for Dress')` |
| Readable AI assertions | `ai.assertVisible(...)`, `ai.assertUrl(...)` |
| Self-healing locators | Role → placeholder → CSS fallbacks in `src/ai/heal.ts` |
| Skill registry | Deterministic NL → skill map in `src/ai/skills.ts` (CI-safe) |
| Optional LLM planner | Set `OPENAI_API_KEY` (or `AI_API_KEY`) to plan unknown intents |

CI always uses the skill registry — **no API key required**.

## Target sites

- [The Internet](https://the-internet.herokuapp.com/) login
- [Automation Exercise](https://www.automationexercise.com/) product search

## Run

```bash
npm install
npx playwright install chromium
npm test
```

### Optional LLM mode

```bash
export OPENAI_API_KEY=sk-...
# optional: OPENAI_BASE_URL=https://api.openai.com/v1
# optional: AI_MODEL=gpt-4o-mini
npm test
```

Unknown intents are sent to an OpenAI-compatible chat completions API, which must return a skill id from the registry.

## Layout

```text
src/ai/
  agent.ts    ai.act / ai.assert* facade
  skills.ts   natural-language → deterministic browser skills
  heal.ts     self-healing locator strategies
  llm.ts      optional OpenAI-compatible planner
tests/
  login.ai.spec.ts
  shop.search.ai.spec.ts
```

## Production alternatives

For larger suites, the same ideas ship as products:

- **Stagehand** — DOM/a11y agent actions on Playwright (`act` / `extract` / `observe`)
- **Midscene.js** — vision-LLM actions and asserts (`aiAct` / `aiAssert`)
- **Playwright MCP** — expose the browser to coding agents over MCP

This repo keeps the teaching surface small and free to run on GitHub Actions.
