const FILLERS = [
  "uh",
  "um",
  "umm",
  "hmm",
  "yeah",
  "ji",
  "like",
  "aaa",
  "hanji"
];

console.log("🔥 speechMetrics.service.js LOADED");

function computeSpeechMetrics(words) {
  const spokenWords = words.filter(w => w.type === "word");
  if (spokenWords.length === 0) return null;

  const startTime = spokenWords[0].start;
  const endTime = spokenWords[spokenWords.length - 1].end;
  const durationSec = endTime - startTime;

  const wordCount = spokenWords.length;
  const speakingRateWPM = Math.round((wordCount / durationSec) * 60);

  const fillerCount = spokenWords.filter(w =>
    FILLERS.includes(w.text.toLowerCase())
  ).length;

  let longPauses = 0;
  let totalPauseTime = 0;

  for (let i = 1; i < spokenWords.length; i++) {
    const gap = spokenWords[i].start - spokenWords[i - 1].end;
    if (gap > 0.7) {
      longPauses++;
      totalPauseTime += gap;
    }
  }

  const silenceRatio = durationSec > 0 ? totalPauseTime / durationSec : 0;

  return {
    durationSec: Number(durationSec.toFixed(2)),
    wordCount,
    speakingRateWPM,
    fillerCount,
    longPauses,
    totalPauseTime: Number(totalPauseTime.toFixed(2)),
    silenceRatio: Number(silenceRatio.toFixed(3)),
    silenceDetected: silenceRatio > 0.3
  };
}

module.exports = { computeSpeechMetrics };
