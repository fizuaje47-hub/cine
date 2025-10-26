
import { GoogleGenAI, Type } from '@google/genai';
import type { MovieMatch } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const movieMatchSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      title: {
        type: Type.STRING,
        description: "The full title of the movie or TV show.",
      },
      year: {
        type: Type.INTEGER,
        description: "The year the movie or TV show was released.",
      },
      synopsis: {
        type: Type.STRING,
        description: "A brief, one or two-sentence summary of the plot.",
      },
      confidence: {
        type: Type.NUMBER,
        description: "A score from 0.0 to 1.0 indicating the likelihood of this being the correct match."
      }
    },
    required: ["title", "year", "synopsis", "confidence"],
  },
};

export async function identifyMovieFromFrames(base64Frames: string[]): Promise<MovieMatch[]> {
  const prompt = `
    You are an expert film and television analyst named Cinematch AI. Your task is to identify a movie or TV show from a sequence of image frames.
    Analyze the following frames and provide your top 3 most likely matches.
    
    Consider the visual elements: characters, setting, lighting, cinematography, and any visible text or logos.
    
    Return your answer as a JSON array of objects, with each object representing a potential match. Rank the matches from most to least likely. If you are not confident, you can return fewer than 3 matches, or an empty array if no match is found.
  `;

  const imageParts = base64Frames.map((frame) => ({
    inlineData: {
      data: frame,
      mimeType: 'image/jpeg',
    },
  }));

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [{ text: prompt }, ...imageParts] },
      config: {
        responseMimeType: 'application/json',
        responseSchema: movieMatchSchema,
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText) as MovieMatch[];
    return result;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes('JSON')) {
        throw new Error('The AI returned an invalid response. Please try again.');
    }
    throw new Error('Failed to get a response from the AI service.');
  }
}
