console.log("🔥 starAnalysis.service.js LOADED");

function detectSTAR(transcript = "") {
  const text = transcript.toLowerCase();

  const signals = {
    situation: [
      "situation",
      "context",
      "background",
      "at that time",
      "initially",
      "the problem was"
    ],
    task: [
      "my responsibility",
      "i had to",
      "my role was",
      "i was assigned",
      "the goal was"
    ],
    action: [
      "i did",
      "i implemented",
      "i worked on",
      "i used",
      "i designed",
      "i built",
      "i handled"
    ],
    result: [
      "result",
      "outcome",
      "impact",
      "we achieved",
      "this led to",
      "as a result",
      "finally"
    ]
  };

  const detected = {};
  let score = 0;

  for (const key in signals) {
    detected[key] = signals[key].some(k => text.includes(k));
    if (detected[key]) score += 2.5;
  }

  return {
    starScore: Math.round(score),
    detected,
    missing: Object.keys(detected).filter(k => !detected[k])
  };
}

module.exports = { detectSTAR };
