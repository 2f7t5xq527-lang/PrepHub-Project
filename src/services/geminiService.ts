import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeGrammar(text: string): Promise<string> {
  const prompt = `Analyze the following English text for common grammar mistakes (e.g., subject-verb agreement, wrong tenses, wrong vocabulary). 
Provide simple, constructive feedback and suggestions for improvement. Keep it concise.

TEXT TO ANALYZE:
"${text}"
`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "You are an expert English teacher. Point out mistakes clearly but positively and suggest improvements.",
      }
    });

    return response.text || "No feedback generated. Please try again.";
  } catch (error) {
    console.error("Grammar analysis error:", error);
    throw new Error("Could not connect to the analysis engine. Check your API key and connection.");
  }
}

export async function analyzeEssay(topic: string, text: string): Promise<string> {
  const wordCount = text.trim().split(/\s+/).length;
  const prompt = `Analyze the following B1/B2 English essay written by a student.
Topic: "${topic}"

Student's Essay (${wordCount} words):
"${text}"

Please provide detailed feedback covering:
1. Length & Task Achievement: The essay word limit is 300 words. Explicitly warn the student if they exceed 300 words or if the essay is too short (e.g., under 100 words). Did they answer the prompt properly?
2. Grammar and Vocabulary: Point out major mistakes and suggest better academic words.
3. Structure and Cohesion: Are there clear paragraphs (Intro, Body, Conclusion)?
4. Objectivity and Tone (CRITICAL): Did they use subjective pronouns like "I", "my", or "your"? If yes, clearly point this out as a mistake. Did they use informal contractions (e.g. "don't" instead of "do not")? If so, warn them that contractions are forbidden in formal academic writing.

Format the response using Markdown. Be encouraging but precise in your corrections.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction: "You are a demanding but supportive academic English teacher preparing students for university. Enforce academic essay rules.",
      }
    });

    return response.text || "No feedback generated. Please try again.";
  } catch (error) {
    console.error("Essay analysis error:", error);
    throw new Error("Could not connect to the analysis engine. Check your API key and connection.");
  }
}

export async function analyzeSpeakingAudio(topic: string, audioBase64: string, mimeType: string): Promise<string> {
  const prompt = `Listen to the student's speaking response for the B1/B2 English topic: "${topic}".
Please evaluate the audio response and provide feedback on:
1. Fluency & Pronunciation: Did they speak clearly?
2. Content & Length: Did they answer the prompt properly? Was the response too short? Did they repeat the same points over and over? Point these out if they did.
3. Grammar & Vocabulary: Correct any major mistakes and suggest better academic/speaking phrases.

Format your response using Markdown. Speak as a supportive but honest teacher.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        prompt,
        {
          inlineData: {
            data: audioBase64,
            mimeType: mimeType
          }
        }
      ],
      config: {
        systemInstruction: "You are an expert English teacher giving conversational feedback on a student's speaking exam practice.",
      }
    });

    return response.text || "No feedback generated. Please try again.";
  } catch (error) {
    console.error("Audio analysis error:", error);
    throw new Error("Could not connect to the speaking analysis engine. Check your API key and connection.");
  }
}
