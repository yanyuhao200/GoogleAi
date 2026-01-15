
import { GoogleGenAI, Type } from "@google/genai";
import { Strategy, TrainingResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const generateStrategies = async (topic: string): Promise<Strategy[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `针对话题：“${topic}”，提供3种不同的表达逻辑或演讲策略。每个策略包含一个简短的标题和一段核心描述。请以JSON数组格式返回。`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["id", "title", "description"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error("Failed to parse strategies", e);
    return [];
  }
};

export const evaluateEloquence = async (topic: string, strategy: string, transcript: string): Promise<TrainingResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `
      话题：${topic}
      选择策略：${strategy}
      用户演讲内容：${transcript}

      请作为一位严厉但专业的逻辑演讲导师，对以上内容进行深度测评。
      1. 评分维度(0-100)：逻辑性(logic)、策略应用(strategy)、流畅度(fluency)、反应力(reaction)、深度(depth)。
      2. 总分(total_score)：上述维度的综合加权。
      3. 点评(comment)：必须是“毒舌”且犀利的风格，指出痛点，使用Markdown格式。
      4. 高手示范(example)：提供一段该话题下的金句示范。
    `,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          scores: {
            type: Type.OBJECT,
            properties: {
              logic: { type: Type.NUMBER },
              strategy: { type: Type.NUMBER },
              fluency: { type: Type.NUMBER },
              reaction: { type: Type.NUMBER },
              depth: { type: Type.NUMBER }
            },
            required: ["logic", "strategy", "fluency", "reaction", "depth"]
          },
          total_score: { type: Type.NUMBER },
          comment: { type: Type.STRING },
          example: { type: Type.STRING }
        },
        required: ["scores", "total_score", "comment", "example"]
      }
    }
  });

  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    throw new Error("测评系统生成异常，请重试。");
  }
};
