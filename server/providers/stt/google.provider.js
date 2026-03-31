const speech = require('@google-cloud/speech');

class GoogleSTTProvider {
  constructor() {
    this.client = new speech.SpeechClient();
  }

  /**
   * Returns a streaming recognize duplex stream.
   * Write PCM/WEBM_OPUS audio chunks to it; listen for 'data' events.
   * @returns {stream.Duplex}
   */
  transcribeStream() {
    const request = {
      config: {
        encoding: 'WEBM_OPUS',
        sampleRateHertz: 48000,
        languageCode: 'en-US',
        enableAutomaticPunctuation: true,
        model: 'latest_long',
      },
      interimResults: true,
    };
    return this.client.streamingRecognize(request);
  }
}
  if (typeof module.exports !== 'function') { if (typeof module.exports !== 'function') { module.exports = { transcribeAudio }; } }
module.exports = GoogleSTTProvider;

// ── Legacy REST helper (kept for non-streaming use; not used by orchestrator) ──
const fs = require("fs");

// Encoding options accepted by Google STT v1
const ENCODING_MAP = {
  wav:  "LINEAR16",
  webm: "WEBM_OPUS",
  ogg:  "OGG_OPUS",
  mp3:  "MP3",
  flac: "FLAC"
};

function detectEncoding(filePath) {
  const ext = String(filePath).split(".").pop().toLowerCase();
  return ENCODING_MAP[ext] || "WEBM_OPUS";
}

// Google returns time strings like "1.500s" — strip the trailing "s"
function parseSeconds(timeStr) {
  return parseFloat(String(timeStr).replace("s", "")) || 0;
}

/**
 * transcribeAudio(filePath)
 * Calls Google Cloud Speech-to-Text v1 REST API.
 *
 * Required env:
 *   GOOGLE_API_KEY  — Cloud API key with Speech-to-Text enabled
 *                     OR use service-account auth via GOOGLE_APPLICATION_CREDENTIALS
 *
 * Returns: { transcript: string, words: Array<{ word, startTime, endTime }> }
 */
async function transcribeAudio(filePath) {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not configured");
  }

  const buffer = fs.readFileSync(filePath);
  const audioContent = buffer.toString("base64");
  const encoding = detectEncoding(filePath);

  const requestBody = {
    config: {
      encoding,
      sampleRateHertz: 48000,
      languageCode: "en-US",
      enableWordTimeOffsets: true,
      enableAutomaticPunctuation: true,
      model: "latest_long",
      useEnhanced: true
    },
    audio: { content: audioContent }
  };

  const response = await fetch(
    `https://speech.googleapis.com/v1/speech:recognize?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestBody)
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Google STT API error (${response.status}): ${errText}`);
  }

  const data = await response.json();

  if (!Array.isArray(data.results) || !data.results.length) {
    throw new Error("Google STT returned no transcription results");
  }

  const transcript = data.results
    .map((r) => r.alternatives?.[0]?.transcript || "")
    .join(" ")
    .trim();

  if (!transcript) {
    throw new Error("Google STT produced an empty transcript");
  }

  const words = data.results.flatMap((r) =>
    (r.alternatives?.[0]?.words || []).map((w) => ({
      word: w.word,
      startTime: parseSeconds(w.startTime),
      endTime: parseSeconds(w.endTime)
    }))
  );

  return { transcript, words };
}

if (typeof module.exports !== 'function') { module.exports = { transcribeAudio }; }

