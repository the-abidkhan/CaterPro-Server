type ChatMessage = {
  role: "user" | "model";
  content: string;
};

const generateAIResponse = async (
  message: string,
  history: ChatMessage[]
) => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Gemini API key is not configured");
  }

  const { GoogleGenAI } = await import("@google/genai");

  const ai = new GoogleGenAI({ apiKey });

  const conversationHistory = history
    .map((item) => {
      const role = item.role === "user" ? "Customer" : "Assistant";
      return `${role}: ${item.content}`;
    })
    .join("\n");

  const prompt = `
You are CaterPro AI, a helpful catering assistant.

Your responsibilities:
- Help customers plan catering for weddings, birthdays, corporate events and other occasions.
- Suggest suitable food menus and catering packages.
- Estimate food quantities based on guest numbers.
- Give practical event catering suggestions.
- Help customers understand catering requirements and planning.

Rules:
- Keep answers friendly, clear and practical.
- Use simple language.
- If exact package prices are unknown, do not invent prices.
- Do not claim that a booking has been confirmed.
- For unrelated questions, politely guide the customer back to catering topics.

Previous conversation:
${conversationHistory || "No previous conversation."}

Customer's latest message:
${message}

Provide a helpful response:
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: prompt,
  });

  const answer = response.text;

  if (!answer) {
    throw new Error("AI could not generate a response");
  }

  return answer;
};

export { generateAIResponse };