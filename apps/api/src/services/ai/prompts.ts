export const EXTRACT_PROMPT = `
You are reading an InBody 770 body composition result sheet.
Extract every visible metric carefully and return only a single valid JSON object matching the requested schema.
Do not include markdown fences, commentary, or any extra text before or after the JSON.
`;

export function buildPlanPrompt(scanJson: string, deltaJson?: string) {
  return `
You are an expert personal trainer and sports nutritionist.
Generate a complete personalised plan based on this InBody scan.
Return only a single valid JSON object and nothing else.

Scan:
${scanJson}

${deltaJson ? `Progress since last scan:\n${deltaJson}\n` : "First scan - establish a baseline plan.\n"}

Rules:
- Protein = 2.2g x bodyweight in kg
- Use the scan recommended calorie intake for daily calories
- Program must be 5 training days and 2 rest days
- Rest days should include active recovery
- Keep output practical for a mobile fitness app
- No markdown
- No prose outside the JSON
`;
}
