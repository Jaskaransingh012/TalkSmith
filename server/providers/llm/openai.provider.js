const { OpenAI } = require('openai');
const env = require('../../config/env');

class OpenAIProvider {
  constructor() {
    this.apiKey = env.OPENAI_API_KEY;
    this.model  = env.OPENAI_MODEL || 'gpt-4o-mini';
    this.client = null; // Lazy initialize
  }

  /**
   * Lazy initialize the OpenAI client on first use
   */
  _getClient() {
    if (!this.client) {
      if (!this.apiKey || this.apiKey.startsWith('sk_test')) {
        throw new Error(
          'OpenAI API key not configured. Set OPENAI_API_KEY environment variable.'
        );
      }
      this.client = new OpenAI({ apiKey: this.apiKey });
    }
    return this.client;
  }

  /**
   * Raw text completion for a single prompt string.
   * @param {string} prompt
   * @returns {Promise<string>}
   */
  async generate(prompt) {
    const client = this._getClient();
    const res = await client.chat.completions.create({
      model:      this.model,
      messages:   [{ role: 'user', content: prompt }],
      max_tokens: 1000,
    });
    return res.choices[0].message.content;
  }

  /**
   * JSON-mode completion — always returns a parsed object.
   * @param {string} prompt
   * @returns {Promise<object>}
   */
  async generateJSON(prompt) {
    const client = this._getClient();
    const res = await client.chat.completions.create({
      model:           this.model,
      messages:        [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      max_tokens:      1000,
    });
    return JSON.parse(res.choices[0].message.content);
  }
}

module.exports = OpenAIProvider;

// ── Legacy function exports (kept for backward compat; use class methods above in orchestrator) ──
const OPENAI_API_URL  = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL   = process.env.OPENAI_MODEL || "gpt-4o-mini";

const FOLLOW_UP_SYSTEM_PROMPT = `You are an expert technical interviewer conducting a structured evaluation interview.
Your role is to generate a single, focused follow-up question based on the candidate's answer.
Rules:
- Target a specific gap, weakness, or underdeveloped point in the answer
- Ask for concrete examples, trade-offs, or deeper technical explanation
- Keep the question under 30 words
- Return only the question text with no preamble or commentary`;

/**
 * complete(messages, options?)
 *
 * @param {Array<{ role: string, content: string }>} messages
 * @param {object} [options]
 *   @param {string} [options.model]       - Override model
 *   @param {number} [options.maxTokens]   - Token cap (default 512)
 *   @param {number} [options.temperature] - 0–2 (default 0.7)
 *
 * @returns {Promise<{ text: string, model: string, usage: object }>}
 */
async function complete(messages, options = {}) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  if (!Array.isArray(messages) || !messages.length) {
    throw new Error("messages must be a non-empty array");
  }

  const body = {
    model:       options.model       || DEFAULT_MODEL,
    messages,
    max_tokens:  options.maxTokens   ?? 512,
    temperature: options.temperature ?? 0.7
  };

  const response = await fetch(OPENAI_API_URL, {
    method: "POST",
    headers: {
      Authorization:  `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content?.trim();

  if (!text) {
    throw new Error("OpenAI returned an empty response");
  }

  return {
    text,
    model: data.model,
    usage: data.usage || {}
  };
}

/**
 * generateFollowUp(previousQuestion, transcript, evaluation)
 *
 * Generates a single targeted follow-up question for the interviewer.
 *
 * @param {string} previousQuestion - The question the candidate just answered
 * @param {string} transcript       - The candidate's answer transcript
 * @param {object} evaluation       - Evaluation result from the scoring pipeline
 *   @param {number} [evaluation.score]       - Overall score 0–100
 *   @param {Array}  [evaluation.weaknesses]  - Identified weaknesses
 *   @param {Array}  [evaluation.skillTags]   - Skills evaluated
 *
 * @returns {Promise<{ text: string, model: string, usage: object }>}
 */
async function generateFollowUp(previousQuestion, transcript, evaluation = {}) {
  if (!previousQuestion || !transcript) {
    throw new Error("previousQuestion and transcript are required");
  }

  const weaknessesSummary = Array.isArray(evaluation.weaknesses) && evaluation.weaknesses.length
    ? evaluation.weaknesses.join(", ")
    : "none identified";

  const skillsSummary = Array.isArray(evaluation.skillTags) && evaluation.skillTags.length
    ? evaluation.skillTags.join(", ")
    : "general";

  const userContent = [
    `Question: "${previousQuestion}"`,
    `Candidate Answer: "${transcript}"`,
    `Score: ${evaluation.score ?? "N/A"}/100`,
    `Weaknesses: ${weaknessesSummary}`,
    `Skills evaluated: ${skillsSummary}`,
    `Generate the follow-up question:`
  ].join("\n");

  return complete(
    [
      { role: "system", content: FOLLOW_UP_SYSTEM_PROMPT },
      { role: "user",   content: userContent }
    ],
    { maxTokens: 80, temperature: 0.6 }
  );
}

// Legacy exports (module.exports = OpenAIProvider already set above)
// These named functions are available via require('./openai.provider').complete etc.
// when the legacy REST pipeline needs them.
if (!module.exports || typeof module.exports !== 'function') {
  module.exports = { complete, generateFollowUp };
}
