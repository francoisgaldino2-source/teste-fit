import { GoogleGenAI, Type } from "@google/genai";
import { UserProfile, MealLog, WorkoutPlan } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert file to base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url part if present (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeMealWithAI = async (
  base64Image: string | null, 
  description: string, 
  userProfile: UserProfile
): Promise<Omit<MealLog, 'id' | 'timestamp'>> => {
  
  const model = "gemini-2.5-flash";
  
  const prompt = `
    Analise esta refeição para um usuário com o seguinte perfil:
    Objetivo: ${userProfile.goal}
    Restrições: ${userProfile.dietaryRestrictions || "Nenhuma"}
    Calorias Alvo Diárias: ${userProfile.targetCalories}

    Descrição do usuário: "${description}"

    Estime as calorias e macronutrientes.
    Dê um feedback curto se está alinhado com o objetivo.
    Se não for saudável ou adequado, dê sugestões de melhoria.
    Retorne APENAS JSON.
  `;

  const parts: any[] = [{ text: prompt }];
  
  if (base64Image) {
    parts.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: base64Image
      }
    });
  }

  const response = await ai.models.generateContent({
    model: model,
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Nome curto do prato" },
          calories: { type: Type.NUMBER },
          protein: { type: Type.NUMBER, description: "gramas" },
          carbs: { type: Type.NUMBER, description: "gramas" },
          fat: { type: Type.NUMBER, description: "gramas" },
          isHealthy: { type: Type.BOOLEAN },
          feedback: { type: Type.STRING, description: "1-2 frases de avaliação motivadora ou corretiva" },
          suggestions: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Lista de 1 a 3 sugestões de melhoria ou substituição"
          }
        },
        required: ["name", "calories", "protein", "carbs", "fat", "isHealthy", "feedback", "suggestions"]
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Sem resposta da IA");
  
  const data = JSON.parse(text);

  return {
    name: data.name,
    description: description,
    imageUrl: base64Image ? `data:image/jpeg;base64,${base64Image}` : undefined,
    macros: {
      calories: data.calories,
      protein: data.protein,
      carbs: data.carbs,
      fat: data.fat
    },
    feedback: data.feedback,
    suggestions: data.suggestions,
    isHealthy: data.isHealthy
  };
};

export const generateDailyWorkout = async (
  userProfile: UserProfile, 
  consumedCalories: number
): Promise<WorkoutPlan> => {
  
  const calorieDiff = consumedCalories - userProfile.targetCalories;
  let context = "";

  if (calorieDiff > 200) {
    context = `O usuário excedeu a meta calórica em ${calorieDiff} kcal. Sugira um treino para compensar, talvez mais intenso ou aeróbico.`;
  } else if (calorieDiff < -500) {
    context = `O usuário comeu pouco hoje (faltam ${Math.abs(calorieDiff)} kcal). Sugira um treino moderado para não causar fadiga excessiva, focando em estímulo muscular.`;
  } else {
    context = "O usuário está dentro da meta calórica. Mantenha o plano padrão focado no objetivo principal.";
  }

  const prompt = `
    Crie um treino rápido para hoje.
    Perfil: ${userProfile.gender}, Nível: ${userProfile.activityLevel}, Objetivo: ${userProfile.goal}.
    Contexto do Dia: ${context}
    
    Retorne JSON com um plano de treino.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          intensity: { type: Type.STRING, enum: ["Leve", "Moderado", "Intenso"] },
          duration: { type: Type.STRING, enum: ["Curto", "Médio", "Longo"] },
          rationale: { type: Type.STRING, description: "Explicação curta do motivo deste treino hoje" },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                duration: { type: Type.STRING, description: "Reps ou tempo" },
                type: { type: Type.STRING, description: "Cardio, Força, Flexibilidade" },
                instructions: { type: Type.STRING, description: "Instrução super breve" }
              }
            }
          }
        }
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("Falha ao gerar treino");

  const data = JSON.parse(text);
  
  return {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    ...data
  };
};