import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { concept } = await req.json();
    if (!concept) {
      return NextResponse.json({ error: 'Concept is required' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY is missing from environment variables');
      return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });
    }

    const systemPrompt = `You are an expert teacher.

Explain the concept in 4 parts:
1. What is it (simple, 2-3 lines)
2. Why is it used (problem it solves)
3. Where is it used (real-world usage)
4. How it works (short, step-based)

Also generate a simple flow representation of the concept.
Return an array of 4-6 steps showing how the concept works.
Each step: short, clear, action-oriented.

Then generate 8 MCQs:
- Conceptual
- Not tricky
- Clear options
- Provide correct answer

Return ONLY valid JSON.

STRICT RULES:
- No trailing commas
- No comments
- No markdown
- No explanation text
- Ensure valid JSON syntax

CRITICAL RULES:
- DO NOT reference any visuals, diagrams, demos, or images unless explicitly provided in the input.
- All explanations and questions must be fully understandable using text only.

Return ONLY valid JSON with this exact structure:
{
  "title": "String",
  "what": "String",
  "why": "String",
  "where": "String",
  "how": "String",
  "flow": ["String", "String", "String"],
  "mcqs": [
    {
      "question": "String",
      "options": ["String", "String", "String", "String"],
      "answer": "String"
    }
  ]
}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }]
        },
        contents: [
          {
            role: "user",
            parts: [{ text: `Generate Phase 1 learning content for: ${concept}` }]
          }
        ],
        generationConfig: {
          response_mime_type: "application/json",
        }
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('Gemini API Error:', errText);
      return NextResponse.json({ error: 'Failed to fetch from Gemini API' }, { status: 500 });
    }

    const data = await response.json();
    const resultText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!resultText) {
      return NextResponse.json({ error: 'Empty response from Gemini' }, { status: 500 });
    }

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
        title: concept,
        what: "This concept represents a core foundational idea. Let's break it down.",
        why: "It's used to solve complex problems in a structured way.",
        where: "Everywhere in modern engineering and systems.",
        how: "It works by processing inputs into meaningful outputs.",
        flow: ["Input Data", "Process", "Output Result"],
        mcqs: []
      };
    }

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('API Route Error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
