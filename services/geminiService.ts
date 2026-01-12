
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { SentimentAnalysis } from "../types";

export const analyzeEntry = async (content: string): Promise<SentimentAnalysis> => {
  // Always use process.env.API_KEY directly for initialization
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this journal entry and provide a sentiment score (-1 to 1), a short label, and a thoughtful, empathetic one-sentence reflection. 
    Entry: "${content}"`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER, description: 'Sentiment score from -1 (negative) to 1 (positive)' },
          label: { type: Type.STRING, description: 'Brief sentiment label (e.g., Grateful, Melancholic)' },
          reflection: { type: Type.STRING, description: 'A short empathetic reflection' },
        },
        required: ["score", "label", "reflection"],
      },
    },
  });

  // Extract text directly from the property
  return JSON.parse(response.text || '{}');
};

export const resolveLocationPlaceName = async (lat: number, lng: number): Promise<string> => {
  // Always use process.env.API_KEY directly for initialization
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      // Use the common name alias 'gemini-flash-lite-latest' as per guidelines
      model: "gemini-flash-lite-latest",
      contents: "Where am I currently? Provide a friendly, short place name (e.g. 'Near Central Park, New York'). Only return the name.",
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: lat,
              longitude: lng
            }
          }
        }
      },
    });
    // Extract text directly from the property
    return response.text || `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  } catch (error) {
    console.error("Maps grounding failed", error);
    return `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
  }
};

export const generateVisualMemory = async (content: string): Promise<string | null> => {
  // Always use process.env.API_KEY directly for initialization
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [
        {
          text: `Create a beautiful, soft, artistic, and abstract visual representation of the mood and atmosphere described in this journal entry. Use a painterly, dreamy style. 
          Entry: "${content}"`,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: "16:9",
      },
    },
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    // Check for inlineData as per image generation examples
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return null;
};

export const generateSpeech = async (text: string): Promise<Uint8Array | null> => {
  // Always use process.env.API_KEY directly for initialization
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Read this reflection with a warm, gentle, and slow tone: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });

  // Extract base64 audio data directly from the response
  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) return null;

  // Implement base64 decoding manually as per guidelines
  const binaryString = atob(base64Audio);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

// Use provided decodeAudioData logic from guidelines
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
