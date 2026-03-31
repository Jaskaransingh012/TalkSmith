/**
 * Cost Ledger Service
 *
 * Tracks per-session AI usage and enforces cost caps.
 * All costs are stored in USD as floating-point with 6 decimal precision.
 *
 * Usage pricing (conservative estimates — update as vendor prices change):
 *   LLM   : $0.00015 / 1K input tokens  (gpt-4o-mini)
 *           $0.00060 / 1K output tokens
 *   STT   : $0.024   / minute           (ElevenLabs Scribe)
 *   TTS   : $0.00015 / character        (ElevenLabs turbo v2)
 *   Google: $0.004   / minute           (Google STT streaming)
 */

const env = require('../config/env');

const PRICING = {
  llm: {
    input_per_1k_tokens:  0.00015,
    output_per_1k_tokens: 0.00060,
  },
  stt: {
    per_minute: 0.024,
  },
  tts: {
    per_character: 0.00015,
  },
};

class CostLedger {
  constructor() {
    this._sessions = new Map(); // sessionId → lineItems[]
  }

  _getOrCreate(sessionId) {
    if (!this._sessions.has(sessionId)) {
      this._sessions.set(sessionId, { lineItems: [], totalUsd: 0 });
    }
    return this._sessions.get(sessionId);
  }

  /**
   * Record an LLM call to the ledger.
   * @param {string} sessionId
   * @param {{ inputTokens: number, outputTokens: number, model: string }} usage
   */
  recordLLM(sessionId, { inputTokens = 0, outputTokens = 0, model = 'gpt-4o-mini' } = {}) {
    const costUsd =
      (inputTokens  / 1000) * PRICING.llm.input_per_1k_tokens +
      (outputTokens / 1000) * PRICING.llm.output_per_1k_tokens;
    this._record(sessionId, { type: 'llm', model, inputTokens, outputTokens, costUsd });
  }

  /**
   * Record an STT call (seconds of audio transcribed).
   * @param {string} sessionId
   * @param {number} durationSeconds
   * @param {string} [provider]
   */
  recordSTT(sessionId, durationSeconds, provider = 'google') {
    const costUsd = (durationSeconds / 60) * PRICING.stt.per_minute;
    this._record(sessionId, { type: 'stt', provider, durationSeconds, costUsd });
  }

  /**
   * Record a TTS synthesis call.
   * @param {string} sessionId
   * @param {string} text  — text that was synthesized (cost based on character count)
   * @param {string} [provider]
   */
  recordTTS(sessionId, text, provider = 'elevenlabs') {
    const chars    = (text || '').length;
    const costUsd  = chars * PRICING.tts.per_character;
    this._record(sessionId, { type: 'tts', provider, characters: chars, costUsd });
  }

  _record(sessionId, item) {
    const ledger = this._getOrCreate(sessionId);
    const entry  = { ...item, timestamp: new Date().toISOString() };
    ledger.lineItems.push(entry);
    ledger.totalUsd = +(ledger.totalUsd + item.costUsd).toFixed(6);

    const cap = env.MAX_SESSION_COST_USD;
    if (ledger.totalUsd > cap) {
      throw Object.assign(
        new Error(`Session ${sessionId} exceeded cost cap of $${cap}. Current: $${ledger.totalUsd}`),
        { code: 'COST_CAP_EXCEEDED', sessionId, totalUsd: ledger.totalUsd }
      );
    }
  }

  /**
   * Get current cost ledger snapshot for a session.
   * @param {string} sessionId
   * @returns {{ lineItems: object[], totalUsd: number }}
   */
  getSummary(sessionId) {
    return this._sessions.get(sessionId) || { lineItems: [], totalUsd: 0 };
  }

  /**
   * Clear ledger entry for a completed or aborted session.
   * @param {string} sessionId
   */
  clear(sessionId) {
    this._sessions.delete(sessionId);
  }
}

module.exports = new CostLedger();
