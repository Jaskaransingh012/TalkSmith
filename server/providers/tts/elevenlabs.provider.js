const env = require('../../config/env');

class ElevenLabsProvider {
  constructor() {
    this.voiceId = env.ELEVENLABS_VOICE_ID;
    this.model   = 'eleven_turbo_v2';
  }

  /**
   * Convert text to speech audio using ElevenLabs REST API.
   * @param {string} text
   * @returns {Promise<Buffer>} raw audio buffer (audio/mpeg)
   */
  async generate(text) {
    if (!env.ELEVENLABS_API_KEY) throw new Error('ELEVENLABS_API_KEY is not configured');
    if (!text || !text.trim())   throw new Error('TTS text must not be empty');

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(this.voiceId)}`,
      {
        method: 'POST',
        headers: {
          'xi-api-key':    env.ELEVENLABS_API_KEY,
          'Content-Type':  'application/json',
          'Accept':        'audio/mpeg',
        },
        body: JSON.stringify({
          text: text.trim(),
          model_id: this.model,
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`ElevenLabs TTS error (${response.status}): ${errText}`);
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    if (!buffer.length) throw new Error('ElevenLabs TTS returned an empty audio buffer');
    return buffer;
  }
}

module.exports = ElevenLabsProvider;

// ── Legacy function-based API (kept for backward compat with non-orchestrated callers) ──
const DEFAULT_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "JBFqnCBsd6RMkjVDRZzb";
const DEFAULT_MODEL_ID  = process.env.ELEVENLABS_MODEL_ID  || "eleven_turbo_v2_5";

/**
 * generateSpeech(text, options?)
 *
 * @param {string} text     - The text to synthesize
 * @param {object} options
 *   @param {string} [options.voiceId]        - Override voice ID
 *   @param {string} [options.modelId]        - Override model ID
 *   @param {number} [options.stability]      - 0–1, default 0.50
 *   @param {number} [options.similarityBoost] - 0–1, default 0.75
 *   @param {number} [options.style]          - 0–1, default 0 (no style exaggeration)
 *   @param {boolean}[options.speakerBoost]   - default true
 *
 * @returns {Promise<{ audioBuffer: Buffer, mimeType: string }>}
 */
async function generateSpeech(text, options = {}) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    throw new Error("ELEVENLABS_API_KEY is not configured");
  }

  if (!text || !text.trim()) {
    throw new Error("TTS text must not be empty");
  }

  const voiceId = options.voiceId || DEFAULT_VOICE_ID;
  const modelId  = options.modelId  || DEFAULT_MODEL_ID;

  const body = {
    text: text.trim(),
    model_id: modelId,
    voice_settings: {
      stability:        options.stability        ?? 0.50,
      similarity_boost: options.similarityBoost  ?? 0.75,
      style:            options.style            ?? 0,
      use_speaker_boost: options.speakerBoost    ?? true
    }
  };

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg"
      },
      body: JSON.stringify(body)
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`ElevenLabs TTS error (${response.status}): ${errText}`);
  }

  const audioBuffer = Buffer.from(await response.arrayBuffer());

  if (!audioBuffer.length) {
    throw new Error("ElevenLabs TTS returned an empty audio buffer");
  }

  return { audioBuffer, mimeType: "audio/mpeg" };
}

// Legacy export guard — module.exports = ElevenLabsProvider already set above
if (!module.exports || typeof module.exports !== 'function') {
  module.exports = { generateSpeech };
}
