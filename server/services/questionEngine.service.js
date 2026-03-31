const llmProvider = require('../providers/llm/llmProvider');

const FOUNDATION_QUESTIONS = {
  'software-engineer': [
    { id: 'q1', text: 'Tell me about your experience with system design. Can you walk me through a complex system you have designed?', dimension: 'system_design' },
    { id: 'q2', text: 'Describe a challenging bug you encountered and how you resolved it.', dimension: 'problem_solving' },
    { id: 'q3', text: 'How do you approach code reviews and maintaining code quality on your team?', dimension: 'collaboration' },
    { id: 'q4', text: 'Walk me through how you would design a URL shortener at scale.', dimension: 'system_design' },
    { id: 'q5', text: 'Explain the difference between concurrency and parallelism, and when you would use each.', dimension: 'technical_depth' },
    { id: 'q6', text: 'How do you ensure your services are observable in production?', dimension: 'operational_excellence' },
  ],
  'product-manager': [
    { id: 'q1', text: 'Tell me about a product you launched from ideation to delivery. What was your process?', dimension: 'product_strategy' },
    { id: 'q2', text: 'How do you prioritize features when you have competing stakeholder demands?', dimension: 'prioritization' },
    { id: 'q3', text: 'Describe a time when data changed your product decision.', dimension: 'data_driven' },
    { id: 'q4', text: 'How do you define and measure product success?', dimension: 'metrics' },
    { id: 'q5', text: 'Tell me about a product failure and what you learned from it.', dimension: 'resilience' },
    { id: 'q6', text: 'How do you work with engineering teams to balance speed and quality?', dimension: 'collaboration' },
  ],
  'data-engineer': [
    { id: 'q1', text: 'Describe your experience building and maintaining data pipelines.', dimension: 'pipeline_design' },
    { id: 'q2', text: 'How do you handle schema evolution in a data warehouse?', dimension: 'data_modeling' },
    { id: 'q3', text: 'Walk me through how you would debug a slow data pipeline.', dimension: 'problem_solving' },
    { id: 'q4', text: 'Explain the trade-offs between batch and streaming data processing.', dimension: 'architecture' },
    { id: 'q5', text: 'How do you ensure data quality in your pipelines?', dimension: 'data_quality' },
    { id: 'q6', text: 'Describe your experience with distributed computing frameworks.', dimension: 'technical_depth' },
  ],
};

class QuestionEngine {
  getFoundationQuestions(role) {
    return FOUNDATION_QUESTIONS[role] || FOUNDATION_QUESTIONS['software-engineer'];
  }

  getNextFoundationQuestion(session) {
    const asked = (session.questions || []).map((q) => q.id);
    const pool  = this.getFoundationQuestions(session.role);
    return pool.find((q) => !asked.includes(q.id)) || null;
  }

  async generateFollowUp(previousQuestion, transcript, evaluation) {
    const prompt = `
You are an expert technical interviewer.

Previous question: "${previousQuestion.text}"
Candidate answer: "${transcript}"
Evaluation summary: ${JSON.stringify(evaluation)}

Generate ONE targeted follow-up question that:
- Probes a weakness or gap identified in the evaluation
- Is specific to what the candidate said
- Is open-ended and invites elaboration
- Is concise (1–2 sentences maximum)

Respond ONLY with the follow-up question text. No preamble, no labels.
    `.trim();

    const text = await llmProvider.generate(prompt);
    return {
      id: `followup-${Date.now()}`,
      text: text.trim(),
      isFollowUp: true,
      parentQuestionId: previousQuestion.id,
      dimension: previousQuestion.dimension,
    };
  }
}

module.exports = new QuestionEngine();
