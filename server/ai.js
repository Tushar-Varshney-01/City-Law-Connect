import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const MODEL = "meta-llama/llama-3-8b-instruct";
const DOMAIN_CHOICES = [
  "Civil Law",
  "Criminal Law",
  "Family Law",
  "Corporate Law",
  "Property Law",
  "Labour Law",
  "Consumer Law",
];

const OPENROUTER_HEADERS = {
  "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
  "Content-Type": "application/json",
  "HTTP-Referer": "http://localhost:5173",
  "X-Title": "CityLawConnect",
};

async function callOpenRouter(messages, { temperature = 0.3, maxTokens = 600 } = {}) {
  const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: OPENROUTER_HEADERS,
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature,
      max_tokens: maxTokens,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("OpenRouter error:", data);
    throw new Error(data.error?.message || "API failed");
  }

  return data.choices?.[0]?.message?.content || "";
}

const normalizeDomain = (value) => {
  const cleaned = String(value || "")
    .replace(/^["'`]/, "")
    .replace(/["'`]$/, "")
    .trim();

  const match = DOMAIN_CHOICES.find((domain) => domain.toLowerCase() === cleaned.toLowerCase());
  if (match) return match;

  const fuzzy = DOMAIN_CHOICES.find((domain) => cleaned.toLowerCase().includes(domain.toLowerCase().split(" ")[0]));
  return fuzzy || "Civil Law";
};

export async function getAIResponse(messages) {
  try {
    const content = await callOpenRouter([
      { role: "system", content: "You are an Indian legal assistant." },
      ...messages.slice(-6),
    ]);

    return content;
  } catch (error) {
    console.error("AI ERROR:", error);
    throw error;
  }
}

export async function classifyLegalDomain(text) {
  const systemPrompt = `You are a legal domain classifier.\n\nChoose exactly one domain from this list and output only the domain name:\n${DOMAIN_CHOICES.join(", ")}.\n\nRules:\n- Output must be exactly one of the listed domains.\n- Do not add any extra words, punctuation, or explanations.`;

  try {
    const content = await callOpenRouter([
      { role: "system", content: systemPrompt },
      { role: "user", content: text },
    ], { temperature: 0, maxTokens: 20 });

    return normalizeDomain(content);
  } catch (error) {
    console.error("Domain classifier error:", error);
    return "Civil Law";
  }
}