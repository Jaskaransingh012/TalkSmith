export const evaluateCodeByAi = async (promptEnter) => {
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


  const evaluation = data.choices[0].message.content;

  evaluation.replace(/\n/g, ""); // Remove newlines if any
  evaluation.replace("```json", ""); // Remove escaped newlines if any
  evaluation.replace("```", ""); // Remove escaped newlines if any

  console.log("Response:", evaluation);

  return evaluation;

}