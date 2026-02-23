const fs = require("fs");
const fetch = global.fetch;
const { Blob } = require("buffer");

console.log("🔥 speechToText.service.js LOADED");

async function transcribeAudio(filePath) {
  console.log("🔥 transcribeAudio called");

  // Read file into buffer
  const buffer = fs.readFileSync(filePath);

  // Create Web-compatible FormData
  const formData = new FormData();
  formData.append(
    "file",
    new Blob([buffer]),
    "audio.wav"
  );
  formData.append("model_id", "scribe_v1");

  const response = await fetch(
    "https://api.elevenlabs.io/v1/speech-to-text",
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_API_KEY,
        // ❗ DO NOT set Content-Type manually
      },
      body: formData,
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(err);
  }

  const data = await response.json();

  const transcript = data?.text?.trim();
  if (!transcript) {
    throw new Error("Transcription returned empty text");
  }

  return {
    // Canonical contract for consumers.
    transcript,
    // Backward-compatible alias for older callers.
    text: transcript,
    words: data.words || [],
  };
}

module.exports = { transcribeAudio };
