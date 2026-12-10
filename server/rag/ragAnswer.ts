// server/rag/ragAnswer.ts
import { retrieve } from "./retrieve";
import { buildPrompt, NOT_COVERED } from "./prompt";
import { invokeLLM } from "../_core/llm";

export const MIN_SCORE = 0.71; // eval aur thresholdCheck se tune kiya hua
export const NOT_FOUND_MESSAGE = "No matching guidance found";

export interface RagSource {
  id: number;
  source: string;
  heading: string;
  url: string;
}

export interface RagResult {
  explanation: string;
  sources: RagSource[];
  found: boolean;
  bestScore: number;
}

export async function ragAnswer(opts: {
  searchQuery: string; // retrieval ke liye chhota query
  question: string;    // LLM ko jane wala poora sawal (code ke saath)
  language?: string;
  system?: string;
  model?: string;
}): Promise<RagResult> {
  const chunks = await retrieve(opts.searchQuery, 6, opts.language?.toLowerCase());
  const bestScore = chunks[0]?.score ?? 0; // retrieve already sorted hai
  console.log("[rag] query:", opts.searchQuery, "| best:", bestScore.toFixed(3));

  // Threshold se neeche: LLM call hi mat karo
  if (chunks.length === 0 || bestScore < MIN_SCORE) {
    return { explanation: NOT_FOUND_MESSAGE, sources: [], found: false, bestScore };
  }

  const response = await invokeLLM({
    model: opts.model ?? "gemini-3.5-flash",
    messages: [
      {
        role: "system",
        content:
          opts.system ??
          "You are a security expert helping developers. Follow the rules in the user message exactly.",
      },
      { role: "user", content: buildPrompt(opts.question, chunks) },
    ],
  });

  const content = response.choices[0]?.message.content;
  const explanation =
    typeof content === "string" && content.trim()
      ? content.trim()
      : "Unable to generate explanation";

  // Model ne mana kar diya to "not found" treat karo
  if (explanation.includes(NOT_COVERED)) {
    console.log("[rag] model said: not covered");
    return { explanation: NOT_FOUND_MESSAGE, sources: [], found: false, bestScore };
  }

    // Jawab mein jo [n] aaye wahi sources rakho, aur 1, 2, 3... mein renumber karo
    const cited: number[] = [];
    const re = /\[(\d+)\]/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(explanation)) !== null) {
      const n = Number(m[1]);
      if (n >= 1 && n <= chunks.length && !cited.includes(n)) cited.push(n);
    }
    cited.sort((a, b) => a - b);
  
    // Koi valid citation nahi mili: saare sources dikhao, text waise hi
    if (cited.length === 0) {
      return {
        explanation,
        found: true,
        bestScore,
        sources: chunks.map((c, i) => ({
          id: i + 1,
          source: c.source,
          heading: c.heading,
          url: c.url,
        })),
      };
    }
  
    const newId = new Map<number, number>();
    cited.forEach((oldId, i) => newId.set(oldId, i + 1));
  
    const renumbered = explanation.replace(/\[(\d+)\]/g, (full, d) => {
      const mapped = newId.get(Number(d));
      return mapped ? `[${mapped}]` : full;
    });
  
    return {
      explanation: renumbered,
      found: true,
      bestScore,
      sources: cited.map((oldId) => {
        const c = chunks[oldId - 1];
        return {
          id: newId.get(oldId)!,
          source: c.source,
          heading: c.heading,
          url: c.url,
        };
      }),
    };
  }