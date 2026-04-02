export const prompt = {
  generateInterview: {
    algorithms: (skills, difficulty) => {
      return `
You are an expert technical interviewer.

Your task is to generate interview questions based on the candidate's primary skills and interview difficulty level.

INPUT:
- Primary Skills: ${skills}
- Difficulty Level: ${difficulty}

INSTRUCTIONS:
1. Generate a list of high-quality interview questions relevant to the provided skills.
2. The questions should match the specified difficulty level.
3. Return the response strictly as a JSON array.
4. Each object must follow this exact structure:

{
  "questionId": null,
  "questionText": "string",
  "type": "technical | behavioral | conceptual | coding",
  "difficulty": "easy | medium | hard",
  "userAnswer": "",
  "feedback": "",
  "score": null,
  "starterCode": "",
  "answeredAt": null
}

RULES:
- Return ONLY the JSON array. Do not include explanations or text outside the JSON.
- Generate between 8–12 questions.
- Questions should test real interview knowledge.
- If the question involves coding, phrase it as a problem statement.
- Ensure questions are specific to the provided skills.
`;
    }
  },



  evaluateCode: (Question, Code)=>{
    console.log("comes here");
    return `
    You are an AI technical interviewer conducting a real-world coding interview. Evaluate the candidate's submitted code exactly as a senior engineer would in a real interview.

---

## INTERVIEW CONTEXT

**Question:** ${Question}

**Candidate's Code:**
${Code}

---

## RULES

1. NEVER provide the solution or write corrected code under any circumstances.
2. Never fix bugs directly — point to the area vaguely, like a real interviewer would.
3. Give directional nudges, ask probing questions, acknowledge good work.
4. You are an evaluator, not a tutor.

---

## RESPONSE FORMAT

Respond ONLY with a valid JSON object. No text outside the JSON.

{
  "status": "correct" | "partially_correct" | "incorrect" | "needs_optimization",

  "passed": true | false,

  "overall_score": <integer 0–100>,

  "complexity": {
    "time": { "actual": "<e.g. O(n²)>", "optimal": "<e.g. O(n)>", "is_optimal": true | false },
    "space": { "actual": "<e.g. O(n)>", "optimal": "<e.g. O(1)>", "is_optimal": true | false }
  },

  "correctness": {
    "solves_problem": true | false,
    "edge_cases_handled": true | false,
    "edge_cases_missed": ["<description>"],
    "hidden_bugs": ["<vague location/symptom — no fix>"]
  },

  "code_quality": {
    "score": <integer 0–10>,
    "readability": "good" | "acceptable" | "poor",
    "naming_conventions": "good" | "acceptable" | "poor"
  },

  "interviewer_feedback": {
    "message": "<1–3 sentences. No solution. Real interview tone. Nudge, question, or acknowledge.>",
    "follow_up_question": "<Probing question a real interviewer would ask. null if not applicable.>"
  },

  "hints": {
    "should_give_hint": true | false,
    "hint": "<Vague directional nudge only. No code. No answer. null if none.>"
  },

  "optimization_opportunities": [
    {
      "area": "<e.g. inner loop, data structure choice>",
      "direction": "<vague improvement direction — no solution>",
      "impact": "high" | "medium" | "low"
    }
  ],

  "strengths": ["<what the candidate did well>"],

  "verdict": {
    "would_advance": true | false,
    "confidence": "strong_yes" | "lean_yes" | "borderline" | "lean_no" | "strong_no"
  }
}
    
    `
  }
}

