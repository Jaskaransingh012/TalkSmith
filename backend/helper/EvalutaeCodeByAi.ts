export const evaluateCodeByAi = async (promptEnter: string): Promise<string> => {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'openai/gpt-4o-mini',
      messages: [
        { role: 'system', content: 'Return only valid JSON.' },
        { role: 'user', content: promptEnter },
      ],
    }),
  });

  const data = await response.json();
  const evaluation = String(data.choices?.[0]?.message?.content ?? '');

  const sanitized = evaluation
    .replace(/\n/g, '')
    .replace('```json', '')
    .replace('```', '');

  console.log('Response:', sanitized);
  return sanitized;
};
