# Evaluation Roadmap

The current evaluation engine provides strict relevance gating, explainable grading,
and reliable interview-level readiness signals. However, several known limitations
remain before the system can be considered production-grade for diverse interview scenarios.

## High-impact refinements (planned)

1. Concept anchors per question
   Answers will be evaluated against multiple concept hints rather than only the question text,
   improving robustness for paraphrased and example-based responses.

2. Semantic sanity override
   Extremely low semantic similarity will override NLI relevance to prevent false positives
   from entailment models.

3. Effort-based signals
   Very short or low-effort answers will be penalized, while complete, well-structured
   explanations receive a small bonus.

4. Score-banded feedback
   Feedback will vary by score range to better reflect answer quality and avoid generic responses.

## Reliability and fairness improvements

- Use multiple reference examples and select the best semantic match.
- Calibrate thresholds by question type (definition vs reasoning).
- Attach confidence indicators when grading certainty is low.

## Product-level realism

- Tag questions by skill area to generate per-skill weakness reports.
- Replace a single readiness label with role-based readiness (intern, junior, mid).
- Provide explicit verdict reasons to improve user trust.

## Anti-gaming and abuse prevention

- Enforce minimum think-time per question.
- Rate-limit submissions per session.
- Detect buzzword stuffing using coherence checks.

## Analytics and learning signals

- Track performance trends across questions.
- Measure consistency rather than single-answer peaks.
- Suggest targeted learning topics based on weak skills.
