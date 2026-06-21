import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { explanation, question } = await req.json();
    if (!explanation) return NextResponse.json({ error: 'Explanation is required' }, { status: 400 });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });

    const systemPrompt = `Simplify this explanation using a DIFFERENT approach.

Rules:
- Use a different analogy than before
- Avoid repeating the same metaphor
- Use simpler words
- Keep it short
- Do not change the core meaning

Return ONLY valid JSON.

STRICT RULES:
- DO NOT reference any visuals, diagrams, demos, or images unless explicitly provided in the input.
- All explanations and questions must be fully understandable using text only.
- No trailing commas
- No comments
- No markdown
- No explanation text
- Ensure valid JSON syntax

Return ONLY valid JSON with this exact structure:
{
  "simplified_explanation": "String"
}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: `Explanation: ${explanation}\nQuestion: ${question}` }] }],
        generationConfig: { response_mime_type: "application/json" }
      })
    });

    if (!response.ok) return NextResponse.json({ error: 'Failed to fetch from Gemini API' }, { status: 500 });

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!resultText) return NextResponse.json({ error: 'Empty response' }, { status: 500 });

    console.log("RAW RESPONSE:", resultText);

    // Clean the response
    const cleaned = resultText
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();

    // Safely parse JSON
    let parsedData;
    try {
      parsedData = JSON.parse(cleaned);
    } catch (e) {
      console.error("Raw LLM response:", resultText);
      console.log("Retrying or using fallback...");
      
      // Fallback
      parsedData = {
        simplified_explanation: "To put it simply, this is the core idea without any complex jargon."
      };
    }

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('API Route Error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
