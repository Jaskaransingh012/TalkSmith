import { prompt } from "../../utils/prompt.js";

export const getQuestionsForInterview = async (skills, difficulty) => {

  const promptEnter = prompt.generateInterview.algorithms(skills, difficulty);

  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: "openai/gpt-4o-mini",
      messages: [
        { role: "system", content: "Return only valid JSON." },
        { role: "user", content: promptEnter }
      ]
    })
  });


  const data = await response.json();


  const questions = data.choices[0].message.content;

  questions.replace(/\n/g, ""); // Remove newlines if any
  questions.replace("```json", ""); // Remove escaped newlines if any
  questions.replace("```", ""); // Remove escaped newlines if any

  console.log("Response:", questions);

  return questions;
};