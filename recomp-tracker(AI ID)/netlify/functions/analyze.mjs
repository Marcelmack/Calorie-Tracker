import { GoogleGenAI } from '@google/genai';

// Credentials come from the environment: Netlify AI Gateway injects them automatically,
// and a GEMINI_API_KEY set on the project takes precedence.
const ai = new GoogleGenAI({});

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const { imageBase64, hint } = await req.json();
    if (!imageBase64) {
      return Response.json({ error: 'No image provided' }, { status: 400 });
    }

    const userContext = hint ? ` User portion/ingredient note: "${hint}".` : '';
    const prompt = `Identify the food in this photo and estimate total calories, protein (g), carbs (g), and fats (g) for the visible portion.${userContext} Return ONLY valid JSON in this exact format with no markdown: {"name": "Short meal description", "calories": 500, "protein": 40, "carbs": 45, "fat": 15}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [{
        role: 'user',
        parts: [
          { text: prompt },
          { inlineData: { mimeType: 'image/jpeg', data: imageBase64 } }
        ]
      }],
      config: { responseMimeType: 'application/json' }
    });

    return Response.json(JSON.parse(response.text));
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
};
