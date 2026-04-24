// OpenRouter integration for AI Legal Chatbot

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

const AI_BASE_URL = import.meta.env.VITE_AI_SERVER_URL || "http://localhost:5000";
// 🔒 Legal keyword filter (improved)
const isLegal = (text: string): boolean => {
  const lower = text.toLowerCase().trim();

  // ✅ allow greetings
  if (["hi", "hello", "hey"].includes(lower)) return true;

  // ✅ detect patterns like article 370, section 420
  const legalPatterns = [
    /article\s*\d+/i,
    /section\s*\d+/i,
    /ipc\s*\d+/i,
    /crpc\s*\d+/i,
    /\d+\s*ipc/i,
  ];

  if (legalPatterns.some(pattern => pattern.test(lower))) {
    return true;
  }

  // ✅ keywords (FIXED)
  const legalKeywords = [
    "law", "court", "police", "rights", "contract",
    "case", "crime", "judge", "tenant", "property",
    "divorce", "wife", "husband", "marriage",
    "separation", "left me", "alimony", "maintenance",
    "fraud", "cheating", "fir",
    "agreement", "complaint",
    "ipc", "section", "act", "constitution", "article"
  ];

  return legalKeywords.some(word => lower.includes(word));
};

export async function chatWithAI(messages: ChatMessage[]): Promise<string> {

  console.log("chatWithAI called");

  const lastMessage = messages[messages.length - 1]?.content || "";
  const lower = lastMessage.toLowerCase().trim();

  console.log("User message:", lastMessage);

  if (["hi", "hello", "hey"].includes(lower)) {
    console.log("Greeting detected");
    return "Hello! I can help you with legal questions.";
  }


  console.log("Sending request to backend...");

  try {
    const response = await fetch(`${AI_BASE_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ messages }),
    });

    console.log("Fetch executed");

    if (!response.ok) {
      const errorText = await response.text();
      console.error("API ERROR:", errorText);
      return "Server error: " + errorText;
    }

    const data = await response.json();
    console.log("Response:", data);

    return data.reply || "No response from AI";

  } catch (error) {
    console.error("FETCH ERROR:", error);
    return "Error connecting to AI service";
  }
}

export async function classifyLegalDomain(text: string): Promise<string | null> {
  if (!text.trim()) return null;

  try {
    const response = await fetch(`${AI_BASE_URL}/classify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Domain classify error:", errorText);
      return null;
    }

    const data = await response.json();
    return data.domain || null;
  } catch (error) {
    console.error("Domain classify fetch error:", error);
    return null;
  }
}





