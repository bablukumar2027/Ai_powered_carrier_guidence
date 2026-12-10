export async function callGroq(prompt) {
  const apiKey = process.env.GROQ_API_KEY;

  const body = {
    model: "llama3-8b-8192", // Very fast and free
    messages: [{ role: "user", content: prompt }],
    temperature: 0.2
  };

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify(body)
  });

  const json = await res.json();
  return json.choices?.[0]?.message?.content || "";
}
