const llmProvider = require('../providers/llm/llmProvider');

class EvaluationEngine {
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

    const result = await llmProvider.generateJSON(prompt);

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
