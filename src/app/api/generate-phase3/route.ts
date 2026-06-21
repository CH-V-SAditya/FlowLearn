import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { concept } = await req.json();
    if (!concept) return NextResponse.json({ error: 'Concept is required' }, { status: 400 });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is missing from environment variables');
      return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });
    }

    const systemPrompt = `You are a patient teacher.

Break the concept into 3-5 steps.

For each step:
- explain in simple language
- avoid jargon
- keep it short
- ask ONE conceptual question
- provide the correct answer (a short, simple phrase or word)
- Provide 3-5 acceptable variations (synonyms or similar phrases)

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
  "steps": [
    {
      "explanation": "String",
      "question": "String",
      "answer": "String",
      "acceptable_answers": ["String", "String", "String"]
    }
  ]
}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: `Generate Phase 3 deep explanation steps for: ${concept}` }] }],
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
        steps: [
          {
            explanation: "This is a foundational concept. Let's keep it simple.",
            question: "Is this concept useful?",
            answer: "Yes",
            acceptable_answers: ["yes", "yeah", "yep", "absolutely"]
          }
        ]
      };
    }

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('API Route Error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
