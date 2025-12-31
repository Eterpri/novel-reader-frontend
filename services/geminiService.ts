
import { GoogleGenAI } from "@google/genai";
import { GEMINI_TRANSLATION_MODEL } from '../constants';
import type { ScrapedSelectors } from "../types";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}
  
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function translateTextToVietnamese(text: string): Promise<string> {
    try {
        const prompt = `You are an expert translator specializing in Chinese web novels. Your task is to translate ONLY the main story content from the following text into natural-sounding Vietnamese. 
        
        CRITICAL INSTRUCTIONS:
        1.  IGNORE all website navigation links, headers, footers, menus (e.g., text like "PT Văn Học", "Thư viện sách", "Trang đầu", "Danh mục", "Tài khoản", "Trang sau").
        2.  DO NOT add any introductory sentences of your own, such as "Dưới đây là bản dịch...".
        3.  Preserve the original paragraph breaks from the story.
        4.  Translate ONLY the novel's narrative and dialogue text itself.

        Chinese Text to Translate:
        \`\`\`
        ${text}
        \`\`\``;

        const response = await ai.models.generateContent({
            model: GEMINI_TRANSLATION_MODEL,
            contents: prompt,
        });

        if (response.text) {
            return response.text.trim();
        } else {
            throw new Error("Translation failed: No text in response.");
        }

    } catch (error) {
        console.error("Error translating text:", error);
        throw new Error("Failed to translate text with Gemini API.");
    }
}
