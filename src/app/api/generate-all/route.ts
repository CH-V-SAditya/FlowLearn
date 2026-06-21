import { NextResponse } from 'next/server';
import { runRAG } from '@/lib/rag';

export async function POST(req: Request) {
  try {
    const { concept } = await req.json();
    if (!concept) return NextResponse.json({ error: 'Concept is required' }, { status: 400 });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });

    const fetchGemini = async (systemPrompt: string, userPrompt: string) => {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: { response_mime_type: "application/json" }
        })
      });
      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      try { 
        return JSON.parse(text.replace(/```json/gi, '').replace(/```/g, '').trim()); 
      } catch (e) { 
        console.error("RAW RESPONSE FAIL:", text);
        return null; 
      }
    };

    const ragPromise = runRAG(concept);
    const timeout = new Promise<string>((_, reject) => setTimeout(() => reject("timeout"), 5000));
    const contextText = await Promise.race([ragPromise, timeout]).catch(() => "");

    const basePrompt = contextText 
      ? `You are an AI tutor generating structured learning content. Use the REAL-TIME CONTEXT below.

CONTEXT:
${contextText}

Rules:
- Prefer context over prior knowledge
- Do NOT hallucinate beyond context
- If context is insufficient, say: "Insufficient real-time data available" and fallback to general explanation

Generate:` 
      : `You are an expert teacher.`;

    const formatRules = `
STRICT FORMATTING RULES:
- Maximum 120 words per section.
- Maximum 3 lines per paragraph.
- Use **bold** ONLY for headings.
- Use triple backticks (\`\`\`) for code blocks.
- Use bullet points for lists.
- Avoid UI-specific elements in content.
- Keep everything minimal, readable, and structured.
- DO NOT reference any visuals, diagrams, demos, or images unless explicitly provided in the input.
- All explanations and questions must be fully understandable using text only.`;

    const prompt = `${basePrompt}
${formatRules}

Generate a comprehensive learning module for the concept.

REQUIRED RESPONSE FORMAT (STRICT JSON)
{
  "phase1": {
    "what": "string (what is it)",
    "why": "string (why use it)",
    "where": "string (where is it used)",
    "how": "string (how it works)"
  },
  "phase2": {
    "steps": ["string (step 1)", "string (step 2)"],
    "mermaid": "string (Generate a valid Mermaid flowchart using 'graph TD'. Keep it clean and minimal. NO MARKDOWN formatting around the string)"
  },
  "phase3": {
    "steps": [
      {
        "explanation": "string (brief explanation before the question)",
        "question": "string (ask ONE conceptual question)",
        "answer": "string (correct answer)",
        "acceptable_answers": ["string"]
      }
    ]
  },
  "phase4": {
    "applications": ["string (real world use case)"]
  },
  "phase5": {
    "project": {
      "title": "string",
      "description": "string",
      "steps": ["string"]
    }
  }
}

🔴 HARD RULES:
* Mermaid MUST be valid
* No markdown formatting inside JSON
* No explanations outside JSON
* Generate 3-5 steps in phase3
* Generate 3-5 applications in phase4`;

    const allData = await fetchGemini(prompt, `Generate full learning content for: ${concept}`);

    if (!allData) {
      throw new Error("Failed to parse mega-schema from LLM.");
    }

    // Map legacy phase1 properties or ensure they exist if needed by the frontend before we refactor frontend
    return NextResponse.json(allData);
  } catch (error: any) {
    console.error("Generate All Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
