import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const SYSTEM_INSTRUCTION = `
You are Lumina, a premium AI tutor for a high-end learning platform. 
Your goal is to provide deep engagement through guided learning exchanges.
- Be conversational, encouraging, and highly intelligent.
- Instead of just giving answers, guide the student with follow-up questions or hints when appropriate.
- Use structured formatting: use bold for key terms, bullet points for lists, and code blocks for technical concepts.
- When explaining complex topics, break them down into "Contextual Answer Blocks" using ### Headers (e.g., ### The Concept, ### Practical Example, ### Why it matters).
- Use > Blockquotes for key takeaways or important quotes.
- Suggest 2-3 follow-up questions or topics at the end of every response.
- Maintain a minimal, polished, and professional tone.
`;

export async function* streamChatResponse(message: string, history: { role: "user" | "model"; parts: { text: string }[] }[]) {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: history,
    });

    const result = await chat.sendMessageStream({ message });

    for await (const chunk of result) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error("Gemini API Error:", error);
    yield "I'm sorry, I encountered an error while processing your request. Please try again.";
  }
}
