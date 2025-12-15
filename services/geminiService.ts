import { GoogleGenAI, Type, Schema } from "@google/genai";
import { DayModule, TopicContent, GlossaryTerm } from "../types";

const apiKey = process.env.API_KEY || "";
const ai = new GoogleGenAI({ apiKey });

// Cache the curriculum to avoid regeneration on every reload during dev
let cachedCurriculum: DayModule[] | null = null;
let cachedGlossary: GlossaryTerm[] | null = null;

export const generateCurriculum = async (): Promise<DayModule[]> => {
  if (cachedCurriculum) return cachedCurriculum;

  const prompt = `
    The user wants to learn "everything humans have developed in math" in 7 days. 
    They view learning math as similar to learning about God (seeking absolute truth, infinity, patterns).
    
    Create a 7-day curriculum. 
    Day 1: Numbers & Arithmetic (The Beginning).
    Day 2: Algebra (The Language).
    Day 3: Geometry & Trig (The Form).
    Day 4: Calculus (The Change).
    Day 5: Probability & Statistics (The Unknown).
    Day 6: Logic & Set Theory (The Structure).
    Day 7: Modern/Abstract Math & Topology (The Infinite).

    Return a JSON array of 7 objects.
  `;

  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        day: { type: Type.INTEGER },
        title: { type: Type.STRING },
        theme: { type: Type.STRING },
        topics: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              shortDescription: { type: Type.STRING },
            },
            required: ["id", "title", "shortDescription"],
          },
        },
      },
      required: ["day", "title", "theme", "topics"],
    },
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: "You are a wise mathematical sage creating a curriculum.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    const data = JSON.parse(text) as DayModule[];
    cachedCurriculum = data;
    return data;
  } catch (error) {
    console.error("Error generating curriculum:", error);
    // Fallback data in case of error
    return [
      {
        day: 1,
        title: "Foundations",
        theme: "The Beginning",
        topics: [{ id: "num-sys", title: "Number Systems", shortDescription: "From counting to irrationals" }]
      }
    ];
  }
};

export const generateGlossary = async (): Promise<GlossaryTerm[]> => {
  if (cachedGlossary) return cachedGlossary;

  const prompt = `
    Create a comprehensive glossary of 30 distinct mathematical terms that would be encountered in a curriculum covering Arithmetic through Topology.
    
    For each term:
    1. Define it clearly and concisely (1-2 sentences).
    2. Where appropriate, add a brief nuance relating it to the concept of absolute truth or universal structure (the "God/Math" theme).
    3. Categorize it (e.g., "Foundations", "Algebra", "Calculus", "Logic", "Abstract").

    Return a JSON array.
  `;

  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        term: { type: Type.STRING },
        definition: { type: Type.STRING },
        category: { type: Type.STRING },
      },
      required: ["term", "definition", "category"],
    },
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    const data = JSON.parse(text) as GlossaryTerm[];
    cachedGlossary = data.sort((a, b) => a.term.localeCompare(b.term));
    return cachedGlossary;
  } catch (error) {
    console.error("Error generating glossary:", error);
    return [];
  }
};

export const getTopicContent = async (topicTitle: string, theme: string): Promise<TopicContent> => {
  const prompt = `
    Explain the mathematical topic "${topicTitle}" within the theme of "${theme}".
    
    1. Analogy: Connect this concept to the user's view of Math as learning about God/Divinity (e.g., seeking truth, finding order in chaos, understanding the infinite).
    2. Explanation: Clear, concise technical explanation of the math concept using Markdown.
    3. Chart Data: Provide data points [x, y] to visualize this concept if possible (e.g., for Calculus, a curve; for Algebra, a line). If it's abstract (like Logic), provide empty array.
    4. Key Equation: A representative Latex-style string (just text) of the equation.
  `;

  const schema: Schema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING },
      analogy: { type: Type.STRING },
      explanation: { type: Type.STRING },
      chartType: { type: Type.STRING, enum: ["line", "bar", "scatter", "none"] },
      chartLabel: { type: Type.STRING },
      keyEquation: { type: Type.STRING },
      chartData: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            x: { type: Type.NUMBER },
            y: { type: Type.NUMBER },
            name: { type: Type.STRING },
          },
        },
      },
    },
    required: ["title", "analogy", "explanation", "chartType", "keyEquation"],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    return JSON.parse(text) as TopicContent;
  } catch (e) {
    console.error(e);
    throw e;
  }
};

export const streamChat = async function* (history: { role: string; parts: [{ text: string }] }[], newMessage: string) {
    const chat = ai.chats.create({
        model: "gemini-2.5-flash",
        history: history,
        config: {
            systemInstruction: "You are a mathematical tutor. The user believes math is similar to divinity. Answer their questions with deep mathematical insight but maintain a philosophical, almost spiritual reverence for the logic.",
        }
    });

    const result = await chat.sendMessageStream({ message: newMessage });
    for await (const chunk of result) {
        yield chunk.text;
    }
}