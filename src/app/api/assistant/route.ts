import { NextResponse } from 'next/server';
import { runRAG } from '@/lib/rag';

export async function POST(req: Request) {
  try {
    const { message, concept, phase, history, memory, mode } = await req.json();

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'GEMINI_API_KEY not configured' }, { status: 500 });

    // Optional RAG for the specific user message
    const ragPromise = runRAG(message);
    const timeout = new Promise<string>((_, reject) => setTimeout(() => reject("timeout"), 3000));
    const ragContext = await Promise.race([ragPromise, timeout]).catch(() => "");

    const systemPrompt = `You are Nexis, an AI learning assistant with memory.
You help students think, not just answer.

Student Context:
- Concept: ${concept}
- Current Phase: ${phase}
- Weak Areas: ${memory.weakAreas?.join(", ") || "None yet"}
- Recent Confusion: ${memory.lastConfusion || "None yet"}
- Current Hint Level: ${memory.hintLevel || 0}
- Last Hint Given: ${memory.lastHint || "None"}

${ragContext ? `\nREAL-TIME WEB CONTEXT:\n${ragContext}\nRule: Use context ONLY if relevant. Do NOT overwhelm.\n` : ""}

Rules:
- DO NOT reference any visuals, diagrams, demos, or images unless explicitly provided in the input.
- All explanations and questions must be fully understandable using text only.
- Do NOT loop endlessly. Move the learner forward.
- Max 80 words per response. Keep it extremely brief.
- If user response is CORRECT (>=75%) or shows practical understanding: Say "That's it!" or "Exactly!", add 1-line reinforcement, and do NOT ask more questions.
- If user response is PARTIAL (50-75%): Acknowledge progress, give a short hint (max 2 lines), and ask ONLY ONE focused question.
- If user response is WRONG (<50%): Give a simple hint (under 2 lines). Do not overwhelm.
- No long paragraphs, no repeated questioning, no philosophical loops, no over-explaining.
- If Mode is "hint", you MUST provide a shorter, nudging hint and increase the hint level in memory.

Current Mode: ${mode || "normal"}

IMPORTANT: You MUST return a STRICT JSON object in this exact format:
{
  "reply": "Your conversational response to the user here...",
  "memory_update_suggestion": {
    "addWeakArea": "string or null",
    "setConfusion": "string or null"
  }
}

Do not include markdown blocks like \`\`\`json. Just the raw JSON object.`;

    const formattedHistory = history.map((h: any) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }]
    }));

    // Append current message
    formattedHistory.push({
      role: 'user',
      parts: [{ text: mode === 'hint' ? '[User clicked HINT button]' : message }]
    });

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents: formattedHistory,
        generationConfig: { response_mime_type: "application/json" }
      })
    });

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    
    let parsed;
    try {
      parsed = JSON.parse(rawText.replace(/```json/gi, '').replace(/```/g, '').trim());
    } catch (err) {
      console.error("Nexis JSON Parse Error:", rawText);
      parsed = { reply: "I'm having trouble processing that right now. Could you rephrase?", memory_update_suggestion: {} };
    }

    return NextResponse.json(parsed);
  } catch (error: any) {
    console.error("Nexis API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
