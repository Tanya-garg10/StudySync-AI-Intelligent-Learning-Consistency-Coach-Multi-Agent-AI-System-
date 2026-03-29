import Groq from "groq-sdk";

if (!process.env.GROQ_API_KEY) {
  throw new Error("GROQ_API_KEY must be set.");
}

export const openai = new Groq({
  apiKey: process.env.GROQ_API_KEY,
}) as any;
