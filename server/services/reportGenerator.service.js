const llmProvider = require('../providers/llm/llmProvider');

class ReportGenerator {
  /**
   * Generate a structured final interview report from the completed session.
   *
   * @param {object} session  — Mongoose Session document
   * @returns {Promise<Report>}
   */
  async generate(session) {
    const { questions, evaluations, role, userId } = session;

    const evalSummary = (evaluations || []).map((e) =>
      `Q:${e.questionId} | Score:${e.overallScore} | Strengths:${(e.strengths || []).join(', ')} | Gaps:${(e.gaps || []).join(', ')}`
    ).join('\n');

    const prompt = `
You are a senior hiring evaluator generating a structured interview assessment report.

Role: ${role}
Number of questions: ${(questions || []).length}
Evaluations:
${evalSummary}

Generate a comprehensive interview report with:
- executive_summary: 3–4 sentence overall assessment
- recommendation: one of "Strong Hire", "Hire", "Lean No Hire", "No Hire"
- recommendation_rationale: 2–3 sentence justification
- dimension_scores: object with keys matching the dimensions assessed — each value 0–10
- top_strengths: array of 3 specific observed strengths
- development_areas: array of 3 specific areas for growth
- interviewer_notes: additional observations

Respond ONLY with valid JSON.
    `.trim();

    const report = await llmProvider.generateJSON(prompt);

    const avgScore = evaluations && evaluations.length
      ? evaluations.reduce((sum, e) => sum + (e.overallScore || 0), 0) / evaluations.length
      : 0;

    return {
      sessionId:      session._id,
      userId,
      role,
      generatedAt:    new Date().toISOString(),
      totalQuestions: (questions || []).length,
      averageScore:   Math.round(avgScore * 10) / 10,
      ...report,
    };
  }
}

module.exports = new ReportGenerator();
