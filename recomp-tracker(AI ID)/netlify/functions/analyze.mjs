```javascript
export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const body = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'Missing API key on server' }), { status: 500 });
    }

    const userContext = body.hint ? ' User portion/ingredient note: "' + body.hint + '".' : '';
    const prompt = 'Identify the food in this photo and estimate total calories, protein (g), carbs (g), and fats (g) for the visible portion.' + userContext + ' Return ONLY valid JSON in this exact format with no markdown: {"name": "Short meal description", "calories": 500, "protein": 40, "carbs": 45, "fat": 15}';

    const response = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + apiKey,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: 'image/jpeg', data: body.imageBase64 } }
            ]
          }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      }
    );

    const data = await response.json();
    const text = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts[0] && data.candidates[0].content.parts[0].text;

    return new Response(text || JSON.stringify({ error: 'Empty AI response' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
};
