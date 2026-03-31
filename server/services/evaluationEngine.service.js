const llmProvider = require('../providers/llm/llmProvider');

class EvaluationEngine {
  _fallbackEvaluation(question, transcript) {
    const words = String(transcript || '').trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const unique = new Set(words.map((w) => w.toLowerCase())).size;
    const lexicalDiversity = wordCount ? unique / wordCount : 0;

    const clarity = Math.min(10, Math.max(2, Math.round((wordCount / 12) + 2)));
    const depth = Math.min(10, Math.max(2, Math.round((wordCount / 18) + 2)));
    const relevance = Math.min(10, Math.max(2, Math.round((lexicalDiversity * 8) + 2)));
    const structure = wordCount >= 25 ? 7 : wordCount >= 12 ? 5 : 3;

    const overall = Number((clarity * 0.2 + depth * 0.4 + relevance * 0.25 + structure * 0.15).toFixed(2));
    const strengths = [];
    const gaps = [];

    if (wordCount >= 20) strengths.push('Provided sufficient detail');
    if (lexicalDiversity >= 0.45) strengths.push('Used varied and specific language');
    if (!strengths.length) strengths.push('Attempted to answer the question');

    if (wordCount < 12) gaps.push('Answer was too brief');
    if (lexicalDiversity < 0.35) gaps.push('Limited specificity in explanation');
    if (!gaps.length) gaps.push('Could include deeper technical trade-offs');

    return {
      questionId: question.id,
      dimension: question.dimension,
      scores: { clarity, depth, relevance, structure },
      overallScore: overall,
      strengths,
      gaps,
      summary: 'Fallback deterministic evaluation used because AI evaluator was unavailable.',
      evaluatedAt: new Date().toISOString(),
      evaluator: 'deterministic-fallback',
    };
  }

  /**
   * Score a candidate answer across four dimensions using LLM JSON mode.
   *
   * @param {{ id: string, text: string, dimension: string }} question
   * @param {string} transcript  — candidate's answer
   * @returns {Promise<EvaluationResult>}
   */
  async evaluate(question, transcript) {
    const prompt = `
You are an expert interview evaluator. Evaluate the following candidate answer.

Question: "${question.text}"
Dimension being assessed: ${question.dimension}
Candidate answer: "${transcript}"

Score the answer across these dimensions (0–10 each):
- clarity: How clearly was the answer communicated?
- depth: How much technical/domain depth did the answer demonstrate?
- relevance: How directly did the answer address the question?
- structure: Was the answer logically organized?

Also provide:
- overall_score: weighted average (clarity 20%, depth 40%, relevance 25%, structure 15%)
- strengths: array of 1–3 specific strengths observed
- gaps: array of 1–3 specific gaps or weaknesses observed
- summary: 1–2 sentence evaluation summary

Respond ONLY with a valid JSON object matching this schema exactly.
    `.trim();

    let result;
    try {
      result = await llmProvider.generateJSON(prompt);
    } catch (_err) {
      return this._fallbackEvaluation(question, transcript);
    }

    return {
      questionId:   question.id,
      dimension:    question.dimension,
      scores: {
        clarity:    result.clarity,
        depth:      result.depth,
        relevance:  result.relevance,
        structure:  result.structure,
      },
      overallScore: result.overall_score,
      strengths:    result.strengths  || [],
      gaps:         result.gaps       || [],
      summary:      result.summary,
      evaluatedAt:  new Date().toISOString(),
    };
  }
}

module.exports = new EvaluationEngine();
