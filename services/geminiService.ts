import { GoogleGenAI } from "@google/genai";
import { AuditResult } from "../types";

// Helper to convert file to base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64 = base64String.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const SYSTEM_INSTRUCTION = `
Ты - опытный Senior Frontend инженер и SEO-специалист с навыками UX-аудита. 
Твоя задача - провести детальный аудит веб-сайта на основе предоставленного URL и (опционально) скриншота.

Формат ответа должен быть СТРОГО структурирован для парсинга, но написан в Markdown.
Отвечай на РУССКОМ языке.

Структура ответа:
1. Первая строка должна быть: "SCORE: [число от 0 до 100]" (пример: SCORE: 78). Оценивай строго.
2. Далее используй заголовки Markdown H2 (##) для разделения секций.
3. Обязательные секции (заголовки могут быть вариативными, но смысл такой):
   - ## 📋 Общее резюме
   - ## 🔍 SEO и Видимость
   - ## 🎨 UI/UX Дизайн
   - ## ⚡ Техническое состояние
   - ## ✅ План действий (Чек-лист)

В каждой секции используй списки, жирный шрифт и короткие абзацы.
Если предоставлен скриншот, сделай упор на визуальный анализ (цвета, отступы, типографика, CTA элементы).
Если скриншота нет, сделай упор на общедоступные данные о домене и теоретические рекомендации.
Используй Google Search чтобы найти реальную информацию о сайте (заголовок, описание, индексация), если передан URL.
`;

export const analyzeWebsite = async (url: string, imageBase64: string | null): Promise<AuditResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Prepare content parts
  const parts: any[] = [];
  
  // Add User Prompt
  let promptText = `Проведи аудит сайта: ${url}.`;
  if (imageBase64) {
    promptText += " Также используй приложенный скриншот для визуального анализа UI/UX.";
    parts.push({
      inlineData: {
        mimeType: 'image/jpeg', // Assuming jpeg/png, standardizing
        data: imageBase64
      }
    });
  } else {
    promptText += " Скриншот не предоставлен, основывайся на общедоступной информации и анализе структуры URL/темы.";
  }
  
  parts.push({ text: promptText });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }], // Always use search grounding to get real context about the URL
        temperature: 0.5, // slightly creative but grounded
      },
    });

    const text = response.text || "";
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    // Parse grounding URLs
    const groundingUrls = groundingChunks
      .filter((c: any) => c.web?.uri && c.web?.title)
      .map((c: any) => ({ title: c.web.title, uri: c.web.uri }));

    // Parser Logic
    const scoreMatch = text.match(/SCORE:\s*(\d+)/i);
    const overallScore = scoreMatch ? parseInt(scoreMatch[1], 10) : 50;

    // Remove the score line from text to clean it up
    const cleanText = text.replace(/SCORE:\s*\d+/i, '').trim();

    // Split by H2 headers
    // Regex explanation: Split by lines starting with ##, capture the header name
    const sectionsRaw = cleanText.split(/^##\s+(.+)$/gm);
    
    // Result sections
    const sections = [];
    
    // The split results in [preamble (empty usually), title1, content1, title2, content2...]
    // We start from index 1 because index 0 is usually empty text before first header
    for (let i = 1; i < sectionsRaw.length; i += 2) {
      const title = sectionsRaw[i].trim();
      const content = sectionsRaw[i + 1].trim();
      sections.push({ title, content });
    }

    // Fallback if regex failed (e.g. model didn't use headers exactly)
    if (sections.length === 0) {
       sections.push({ title: "Анализ", content: cleanText });
    }

    return {
      overallScore,
      summary: sections.find(s => s.title.toLowerCase().includes('резюме') || s.title.toLowerCase().includes('summary'))?.content || "Анализ завершен.",
      sections,
      groundingUrls
    };

  } catch (error) {
    console.error("Audit failed", error);
    throw error;
  }
};