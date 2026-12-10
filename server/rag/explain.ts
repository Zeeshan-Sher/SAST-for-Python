import { retrieve } from "./retrieve";
import { buildPrompt } from "./prompt";
import { invokeLLM } from "../_core/llm"; // apne project ke hisaab se path theek kar lo

export interface ExplainSource {
  id: number; // [1], [2] wala number
  source: string;
  heading: string;
  url: string;
}

export interface ExplainResult {
  explanation: string;
  sources: ExplainSource[];
}

export async function explain(question: string, language?: string): Promise<ExplainResult> {
  const chunks = await retrieve(question, 4, language);
  const prompt = buildPrompt(question, chunks);

  const result = await invokeLLM({
    messages: [{ role: "user", content: prompt }],
  });

  // invokeLLM ka jawab OpenAI-style hota hai: choices[0].message.content
  const content = result.choices?.[0]?.message?.content;
  const explanation =
    typeof content === "string"
      ? content
      : Array.isArray(content)
        ? content.map((p: any) => (p.type === "text" ? p.text : "")).join("")
        : "";

  if (!explanation.trim()) throw new Error("LLM returned an empty answer");

  return {
    explanation: explanation.trim(),
    sources: chunks.map((c, i) => ({
      id: i + 1,
      source: c.source,
      heading: c.heading,
      url: c.url,
    })),
  };
}