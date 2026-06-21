import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { concept } = await req.json();
    if (!concept) return NextResponse.json({ error: 'Concept is required' }, { status: 400 });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });

    const systemPrompt = `You are an expert teacher.

For the given concept:
1. Provide 3-5 real-world applications (practical, relatable)
2. Suggest one simple project (beginner friendly, done quickly, step-by-step instructions)

Return ONLY valid JSON.

STRICT RULES:
- No trailing commas
- No comments
- No markdown
- No explanation text
- Ensure valid JSON syntax

Return ONLY valid JSON with this exact structure:
{
  "applications": [
    "String",
    "String",
    "String"
  ],
  "project": {
    "title": "String",
    "description": "String explaining what they will build",
    "steps": [
      "String",
      "String",
      "String"
    ]
  }
}`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: `Generate applications and a mini project for: ${concept}` }] }],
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
        applications: [
          "Building intelligent search systems",
          "Automating repetitive tasks in business",
          "Creating adaptive learning environments"
        ],
        project: {
          title: "Simple Implementation Project",
          description: "A beginner-friendly project to apply what you've learned.",
          steps: [
            "Set up your development environment",
            "Implement the core concept logic",
            "Test and deploy your solution"
          ]
        }
      };
    }

    return NextResponse.json(parsedData);
  } catch (error: any) {
    console.error('API Route Error:', error);
    return NextResponse.json({ error: error.message || 'Internal error' }, { status: 500 });
  }
}
