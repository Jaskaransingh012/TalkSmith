console.log("🔥 semanticRelevance.service.js LOADED");

/**
 * Semantic relevance evaluator
 * --------------------------------
 * - Uses LLM ONLY for meaning-level relevance
 * - Never throws
 * - Returns null if LLM is unavailable or fails
 * - Caller decides how to combine scores
 */

/**
 * @param {Object} params
 * @param {string} params.question - Interview question
 * @param {string} params.answer - Candidate answer (transcript)
 * @param {Object} params.llmClient - LLM client instance
 * @returns {Object|null}
 */
async function semanticRelevanceScore({
  question,
  answer,
  llmClient
}) {
  // 🔒 Guardrails
  if (!question || !answer || !llmClient) {
    return null;
  }

  const prompt = `
You are a professional interview evaluator.

Interview Question:
"${question}"

Candidate Answer:
"${answer}"

Task:
Evaluate how well the answer semantically addresses the question.

Scoring rules:
- 10 → Direct, complete, and focused answer
- 7–9 → Mostly relevant with minor gaps
- 4–6 → Partially relevant or vague
- 1–3 → Mostly irrelevant or off-topic

Return ONLY a single number between 1 and 10.
No text. No explanation.
`;

  try {
    // 🔌 LLM call (generic interface)
    const response = await llmClient.generate({
      prompt,
      temperature: 0,
      maxTokens: 4
    });

    // 🧠 Normalize response across providers
    const rawText =
      response?.text ??
      response?.output ??
      response?.choices?.[0]?.text ??
      "";

    const parsedScore = parseInt(
      rawText.match(/\d+/)?.[0],
      10
    );

    if (Number.isNaN(parsedScore)) {
      throw new Error("LLM returned invalid score");
    }

    const finalScore = Math.min(10, Math.max(1, parsedScore));

    return {
      semanticRelevanceScore: finalScore
    };

  } catch (err) {
    // 🚑 Safe fallback
    console.warn(
      "⚠️ Semantic relevance unavailable, falling back:",
      err.message
    );
    return null;
  }
}

module.exports = { semanticRelevanceScore };
