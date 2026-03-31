const llmProvider = require('../providers/llm/llmProvider');

const FOUNDATION_QUESTIONS = {
  'software-engineer': [
    { id: 'se-q1', text: 'Walk me through a production outage you handled. How did you detect, triage, and resolve it?', dimension: 'operational_excellence', difficulty: 'medium' },
    { id: 'se-q2', text: 'Design a URL shortener that supports custom aliases and analytics. What are the key trade-offs?', dimension: 'system_design', difficulty: 'hard' },
    { id: 'se-q3', text: 'Describe a challenging bug you encountered and how you resolved it end-to-end.', dimension: 'problem_solving', difficulty: 'medium' },
    { id: 'se-q4', text: 'How would you design idempotent APIs for payment processing and retries?', dimension: 'technical_depth', difficulty: 'hard' },
    { id: 'se-q5', text: 'Explain concurrency vs parallelism with concrete examples in backend services.', dimension: 'technical_depth', difficulty: 'medium' },
    { id: 'se-q6', text: 'How do you ensure observability in production across logs, traces, and metrics?', dimension: 'operational_excellence', difficulty: 'medium' },
    { id: 'se-q7', text: 'Design rate limiting for a public API with tenant-level quotas and burst handling.', dimension: 'system_design', difficulty: 'hard' },
    { id: 'se-q8', text: 'How do you structure code reviews to improve quality without slowing delivery?', dimension: 'collaboration', difficulty: 'medium' },
    { id: 'se-q9', text: 'How would you migrate a monolith endpoint to microservices without downtime?', dimension: 'system_design', difficulty: 'hard' },
    { id: 'se-q10', text: 'What is your strategy for backward-compatible database schema changes?', dimension: 'technical_depth', difficulty: 'medium' },
    { id: 'se-q11', text: 'Explain eventual consistency and where it can fail in real systems.', dimension: 'technical_depth', difficulty: 'hard' },
    { id: 'se-q12', text: 'How do you design secure authentication and authorization for internal APIs?', dimension: 'system_design', difficulty: 'medium' },
  ],
  'product-manager': [
    { id: 'pm-q1', text: 'Tell me about a product you launched from ideation to delivery. How did you de-risk execution?', dimension: 'product_strategy', difficulty: 'medium' },
    { id: 'pm-q2', text: 'How do you prioritize when high-value requests from leadership conflict with user pain points?', dimension: 'prioritization', difficulty: 'hard' },
    { id: 'pm-q3', text: 'Describe a case where data changed your roadmap decision. What metric moved and why?', dimension: 'data_driven', difficulty: 'medium' },
    { id: 'pm-q4', text: 'How do you define product success in a two-sided marketplace?', dimension: 'metrics', difficulty: 'hard' },
    { id: 'pm-q5', text: 'Tell me about a product failure and what process change you implemented after it.', dimension: 'resilience', difficulty: 'medium' },
    { id: 'pm-q6', text: 'How do you handle stakeholder disagreements when engineering says no?', dimension: 'collaboration', difficulty: 'medium' },
    { id: 'pm-q7', text: 'How would you validate a new feature in 2 weeks with minimal engineering effort?', dimension: 'product_strategy', difficulty: 'medium' },
    { id: 'pm-q8', text: 'What framework do you use for trade-off decisions under severe timeline pressure?', dimension: 'prioritization', difficulty: 'hard' },
    { id: 'pm-q9', text: 'How would you detect and react to a 20% drop in activation rate?', dimension: 'metrics', difficulty: 'hard' },
    { id: 'pm-q10', text: 'Describe your approach for writing PRDs that engineering can execute without ambiguity.', dimension: 'collaboration', difficulty: 'medium' },
    { id: 'pm-q11', text: 'How do you distinguish signal vs noise in user feedback at scale?', dimension: 'data_driven', difficulty: 'hard' },
    { id: 'pm-q12', text: 'How do you sunset an underperforming product feature without hurting trust?', dimension: 'product_strategy', difficulty: 'medium' },
  ],
  'data-engineer': [
    { id: 'de-q1', text: 'Describe a production data pipeline you built and how you handled reliability.', dimension: 'pipeline_design', difficulty: 'medium' },
    { id: 'de-q2', text: 'How do you manage schema evolution in a warehouse with backward compatibility?', dimension: 'data_modeling', difficulty: 'hard' },
    { id: 'de-q3', text: 'How would you debug a pipeline that is intermittently 10x slower?', dimension: 'problem_solving', difficulty: 'hard' },
    { id: 'de-q4', text: 'Explain the trade-offs between batch, micro-batch, and true streaming.', dimension: 'architecture', difficulty: 'medium' },
    { id: 'de-q5', text: 'How do you enforce data quality and detect silent corruption?', dimension: 'data_quality', difficulty: 'hard' },
    { id: 'de-q6', text: 'Describe your approach to partitioning and clustering strategies in analytical stores.', dimension: 'technical_depth', difficulty: 'hard' },
    { id: 'de-q7', text: 'How would you design CDC ingestion into a lakehouse with exactly-once semantics?', dimension: 'architecture', difficulty: 'hard' },
    { id: 'de-q8', text: 'How do you choose between denormalization and star schema for BI workloads?', dimension: 'data_modeling', difficulty: 'medium' },
    { id: 'de-q9', text: 'What is your strategy for handling late-arriving and out-of-order events?', dimension: 'pipeline_design', difficulty: 'hard' },
    { id: 'de-q10', text: 'How do you optimize a costly transformation job without sacrificing correctness?', dimension: 'problem_solving', difficulty: 'medium' },
    { id: 'de-q11', text: 'How do you monitor data freshness and lineage across teams?', dimension: 'data_quality', difficulty: 'medium' },
    { id: 'de-q12', text: 'Explain your approach to cost-aware compute autoscaling for ETL.', dimension: 'technical_depth', difficulty: 'hard' },
  ],
};

class QuestionEngine {
  _normalizeRole(role) {
    const value = String(role || '').toLowerCase();
    if (['junior', 'mid', 'senior', 'software engineer', 'software-engineer'].includes(value)) {
      return 'software-engineer';
    }
    if (['pm', 'product manager', 'product-manager'].includes(value)) {
      return 'product-manager';
    }
    if (['data engineer', 'data-engineer'].includes(value)) {
      return 'data-engineer';
    }
    return value;
  }

  getFoundationQuestions(role) {
    const normalizedRole = this._normalizeRole(role);
    return FOUNDATION_QUESTIONS[normalizedRole] || FOUNDATION_QUESTIONS['software-engineer'];
  }

  _getTargetDifficulty(session) {
    const evaluations = session.evaluations || [];
    if (!evaluations.length) return 'medium';
    const recent = evaluations.slice(-2);
    const avg = recent.reduce((sum, item) => sum + (item.overallScore || 0), 0) / recent.length;
    if (avg >= 7.5) return 'hard';
    if (avg <= 5) return 'medium';
    return 'medium';
  }

  _shuffle(items) {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  getNextFoundationQuestion(session) {
    const asked = (session.questions || []).map((q) => q.id);
    const pool  = this.getFoundationQuestions(session.role).filter((q) => !asked.includes(q.id));
    if (!pool.length) return null;

    const targetDifficulty = this._getTargetDifficulty(session);
    const sameDifficulty = pool.filter((q) => q.difficulty === targetDifficulty);
    if (sameDifficulty.length) return this._shuffle(sameDifficulty)[0];

    const medium = pool.filter((q) => q.difficulty === 'medium');
    if (medium.length) return this._shuffle(medium)[0];

    return this._shuffle(pool)[0];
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
