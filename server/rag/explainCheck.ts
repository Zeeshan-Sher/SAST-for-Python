import "dotenv/config";
import { retrieve } from "./retrieve";
import { buildPrompt } from "./prompt";
import { invokeLLM } from "../_core/llm"; // apne llm.ts ka sahi path likho

async function main() {
  const question = "prevent SQL injection in Java";
  const chunks = await retrieve(question, 4);
  const prompt = buildPrompt(question, chunks);

  const response = await invokeLLM({
    model: "gemini-3.5-flash",
    messages: [{ role: "user", content: prompt }],
  });

  const content = response.choices[0]?.message.content;
  const answer = typeof content === "string" ? content.trim() : "";

  console.log("\n=== ANSWER ===\n" + answer);
  console.log("\n=== SOURCES ===");
  chunks.forEach((c, i) => console.log(`[${i + 1}] ${c.source} > ${c.heading}\n    ${c.url}`));

  console.log(/\[\d+\]/.test(answer) ? "\nPASS: cited answer" : "\nFAIL: no [n] citation");
}

main().catch((e) => {
  console.error("FAIL:", e.message);
  process.exit(1);
});