function analyzeSpeechTrend(words) {
  const spoken = words.filter(w => w.type === "word");
  if (spoken.length < 10) return null;

  const startTime = spoken[0].start;
  const endTime = spoken[spoken.length - 1].end;
  const totalDuration = endTime - startTime;

  const startCutoff = startTime + totalDuration * 0.2;
  const endCutoff = endTime - totalDuration * 0.2;

  const startWords = spoken.filter(w => w.end <= startCutoff);
  const endWords = spoken.filter(w => w.start >= endCutoff);

  function segmentMetrics(segment) {
    if (segment.length < 5) return null;

    const duration =
      segment[segment.length - 1].end - segment[0].start;

    let pauses = 0;
    let fillers = 0;

    for (let i = 1; i < segment.length; i++) {
      if (segment[i].start - segment[i - 1].end > 0.7) pauses++;
    }

    const FILLERS = ["uh", "um", "yeah", "ji", "hmm"];
    fillers = segment.filter(w =>
      FILLERS.includes(w.text.toLowerCase())
    ).length;

    return {
      wpm: (segment.length / duration) * 60,
      pauses,
      fillers
    };
  }

  const start = segmentMetrics(startWords);
  const end = segmentMetrics(endWords);
  if (!start || !end) return null;

  let pattern = "stable";

  if (
    start.fillers > end.fillers &&
    start.pauses > end.pauses
  ) {
    pattern = "nervous_start_strong_finish";
  } else if (
    end.fillers > start.fillers &&
    end.pauses > start.pauses
  ) {
    pattern = "strong_start_weak_finish";
  }

  return {
    pattern,
    start,
    end
  };
}

module.exports = { analyzeSpeechTrend };
