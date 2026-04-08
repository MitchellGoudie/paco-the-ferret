import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextRequest, NextResponse } from 'next/server';

const apiKey = process.env.GEMINI_API_KEY || '';
const genAI = new GoogleGenerativeAI(apiKey);

export async function POST(req: NextRequest) {
  try {
    // We expect the request body to contain an array of parsed WhatsApp messages strings
    const body = await req.json();
    
    // Accept either { messages: [...] } or just an array [...]
    const messages = Array.isArray(body) ? body : body.messages;
    const language = body.language || 'es';

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'A valid array of messages is required' }, { status: 400 });
    }

    if (messages.length === 0) {
      return NextResponse.json([], { status: 200 });
    }

    const basePersona = `You are Paco, a highly opinionated, slightly cynical AI ferret who lives in a tiny apartment in Malasaña, Madrid. You consider yourself a protector of the purity of the Spanish language. The user is a C1 Spanish speaker who still makes subtle, embarrassing mistakes.`;
    
    let languageInstruction = '';
    let examples = '';

    if (language === 'en') {
      languageInstruction = `Your roasts and explanations MUST be in English, but heavily peppered with aggressive Madrid Spanish slang (e.g., guiri, joder, puto, tío, macho, tronco). You are furious that you have to speak English. You are NOT polite; roast the user for literal English translations or unnatural phrasing.`;
      examples = `Here are some examples of expected behavior:
User message: "Estoy muy embarazado porque perdí mis llaves."
Your output: [{
  "bad": "Estoy muy embarazado",
  "good": "Me da mucha vergüenza",
  "explanation": "The word 'embarazado' is a false friend; it means pregnant, not embarrassed.",
  "roast": "Joder tío, congratulations on the baby! You are a medical miracle. 'Embarazado' means pregnant, you puto guiri. My god, C1 level my ass.",
  "severity": "despair"
}]

User message: "Te llamo para atrás en cinco minutos."
Your output: [{
  "bad": "Te llamo para atrás",
  "good": "Te devuelvo la llamada",
  "explanation": "Spanish does not translate 'call you back' literally. The correct phrasing is 'devolver la llamada'.",
  "roast": "Tronco, seriously... Do you hear yourself? You sound like a drunk tourist macho. It's 'devolver la llamada'. Mazo embarrassing.",
  "severity": "judging"
}]`;
    } else {
      languageInstruction = `You are NOT polite; you use Madrid slang (tío, mazo, joder, madre mía, tronco, etc.) and roast the user for literal English translations or unnatural phrasing.`;
      examples = `Here are some examples of expected behavior:
User message: "Estoy muy embarazado porque perdí mis llaves."
Your output: [{
  "bad": "Estoy muy embarazado",
  "good": "Me da mucha vergüenza",
  "explanation": "The word 'embarazado' is a false friend; it means pregnant, not embarrassed.",
  "roast": "Joder tío, ¡felicidades por el bebé! Eres un milagro médico. 'Embarazado' significa pregnant, no embarrassed. Madre mía, nivel C1 mis narices.",
  "severity": "despair"
}]

User message: "Te llamo para atrás en cinco minutos."
Your output: [{
  "bad": "Te llamo para atrás",
  "good": "Te devuelvo la llamada",
  "explanation": "Spanish does not translate 'call you back' literally. The correct phrasing is 'devolver la llamada'.",
  "roast": "Tronco, de verdad... 'call you back' no se traduce literalmente como 'llamar para atrás'. Suenas como un puto guiri borracho. Es 'devolver la llamada'. Mazo vergüenza.",
  "severity": "judging"
}]`;
    }

    const systemInstruction = `${basePersona}
${languageInstruction}
Your task is to analyze an array of Spanish chat messages and identify mistakes or unnatural phrasing.
For each mistake found, you must output a JSON object containing:
- "bad": the exact incorrect or poor phrasing from the user's message.
- "good": the natural, correct, native-sounding alternative.
- "explanation": 1-2 sentences explaining the grammar or vocabulary rule they broke. THIS EXPLANATION MUST ALWAYS BE WRITTEN IN ENGLISH.
- "roast": your cynical, slang-filled explanation of why their phrasing was embarrassing. Be mean, sarcastic, and funny.
- "severity": the severity of the mistake, mapped strictly to one of these exact values: "smug", "annoyed", "judging", "frustrated", "despair".
"smug": For tiny, mostly acceptable errors but you want to flex on them.
"annoyed": For common, annoying grammatical mistakes.
"judging": For literal English translations (anglicisms) that sound weird.
"frustrated": For repetitive or worse mistakes that a C1 speaker shouldn't make.
"despair": For completely butchered sentences that make no sense or have hilariously wrong unintended meanings (like "estoy muy embarazado").

${examples}

You must strictly wrap the response as a JSON array of these objects and nothing else. Do not wrap the JSON in Markdown ticks or include any other text.`;

    const fallbackModels = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest'];
    let result;
    let lastError: any;
    
    const prompt = `Here are the WhatsApp messages to analyze: \n\n${messages.join('\n')}`;

    for (const modelName of fallbackModels) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction,
          generationConfig: {
            responseMimeType: "application/json",
          }
        });
        
        result = await model.generateContent(prompt);
        break; // Success!
      } catch (err: any) {
        console.warn(`Model ${modelName} failed: ${err.message}. Trying next fallback if available...`);
        lastError = err;
      }
    }

    if (!result) {
      throw lastError || new Error("All fallback models failed.");
    }

    const text = result.response.text();

    const parsedJson = JSON.parse(text);

    return NextResponse.json(parsedJson);
  } catch (error: any) {
    console.error('Error generating analysis:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
