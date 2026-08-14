import { skills } from './skills';

export type PlannedStep = {
  skillId: string;
  args?: Record<string, string>;
};

/**
 * Optional OpenAI-compatible planner.
 * When OPENAI_API_KEY (or AI_API_KEY) is set, intents can be planned by a model.
 * CI stays on the deterministic skill matcher — no key required.
 */
export async function planWithLlm(intent: string): Promise<PlannedStep | null> {
  const apiKey = process.env.OPENAI_API_KEY || process.env.AI_API_KEY;
  if (!apiKey) return null;

  const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
  const model = process.env.AI_MODEL || 'gpt-4o-mini';
  const catalogue = skills.map((skill) => ({
    id: skill.id,
    examples: skill.patterns.map((pattern) => pattern.source),
  }));

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You map a QA intent to exactly one skill id from the catalogue. Reply JSON: {"skillId":"...","args":{}}. Use empty args if none.',
        },
        {
          role: 'user',
          content: JSON.stringify({ intent, catalogue }),
        },
      ],
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`LLM planner failed (${response.status}): ${body}`);
  }

  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) return null;

  const parsed = JSON.parse(content) as PlannedStep;
  if (!parsed.skillId) return null;
  return parsed;
}
