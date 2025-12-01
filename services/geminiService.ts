import { GoogleGenAI, Type } from "@google/genai";
import { SYSTEM_INSTRUCTION_TUTOR } from '../constants';
import { QuizQuestion, LessonContent } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_FLASH = 'gemini-2.5-flash';

export const GeminiService = {
  /**
   * Generates theory and vocabulary for a specific topic.
   */
  async getLessonContent(topic: string): Promise<LessonContent> {
    const prompt = `
      Crea una lezione di inglese divertente e interattiva per ragazzi delle medie sull'argomento: "${topic}".
      
      La risposta DEVE essere in formato JSON con questa struttura:
      {
        "theoryMarkdown": "Spiegazione in italiano con esempi in inglese (usa markdown per grassetto, liste, ecc). Mantieni il tono leggero e usa emoji.",
        "vocabulary": [
          { "word": "parola in inglese", "definition": "definizione semplice in inglese", "translation": "traduzione in italiano" },
          ... (almeno 5 parole)
        ]
      }
    `;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FLASH,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              theoryMarkdown: { type: Type.STRING },
              vocabulary: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    definition: { type: Type.STRING },
                    translation: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });
      
      const text = response.text;
      if (!text) throw new Error("No content generated");
      return JSON.parse(text) as LessonContent;
    } catch (error) {
      console.error("Error generating lesson:", error);
      throw error;
    }
  },

  /**
   * Generates a quiz for the topic.
   */
  async getQuiz(topic: string): Promise<QuizQuestion[]> {
    const prompt = `
      Genera 5 domande a risposta multipla sull'argomento di inglese: "${topic}".
      Target: Studenti italiani scuola media (livello A1/A2).
      Le domande devono testare comprensione o grammatica.
    `;

    try {
      const response = await ai.models.generateContent({
        model: MODEL_FLASH,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.INTEGER },
                question: { type: Type.STRING },
                options: { 
                  type: Type.ARRAY, 
                  items: { type: Type.STRING } 
                },
                correctAnswerIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING, description: "Spiegazione breve in italiano del perché è la risposta corretta" }
              }
            }
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No quiz generated");
      return JSON.parse(text) as QuizQuestion[];
    } catch (error) {
      console.error("Error generating quiz:", error);
      throw error;
    }
  },

  /**
   * Starts a chat session.
   */
  createChatSession() {
    return ai.chats.create({
      model: MODEL_FLASH,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION_TUTOR,
      }
    });
  }
};
