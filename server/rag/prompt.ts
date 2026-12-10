import type { SearchResult } from "./retrieve";

export const NOT_COVERED = "The provided context does not cover this.";

export function buildPrompt(question: string, chunks: SearchResult[]): string {
  const context =
    chunks.length === 0
      ? "(no context found)"
      : chunks
          .map(
            (c, i) =>
              `[${i + 1}] Source: ${c.source} | Section: ${c.heading}\nURL: ${c.url}\n${c.text}`
          )
          .join("\n\n---\n\n");

  return `You are a secure-coding assistant. Answer using the context below.

Rules:
1. Base every claim on the context. Do not add facts the context does not support.
2. The context may use examples from another language or framework. You may adapt an idea or a short example to the language in the question, but only if the idea itself is in the context.
3. Cite every claim with its source number in square brackets, like [1] or [2]. Use several, like [1][3], when needed. Never invent a number.
4. Reply exactly "${NOT_COVERED}" only if the context has nothing relevant to this type of vulnerability. If it is partly relevant, answer with what it does cover.
5. Keep the answer short and clear.
6. Never invent function, class, module or library names. Show code only if it appears in the context or in the question itself.
7. The question may include a scanner "Initial recommendation". Treat it as trusted guidance: reuse its concrete algorithm names, function names and code (for example sha256, bcrypt, argon2, secrets.token_hex) in your answer without a citation, and write it as normal advice. Never say "initial recommendation", "scanner" or "the question says".
8. When the question includes an "Initial recommendation" that names a concrete function or algorithm, you may show one short code line using exactly those names (for example hashlib.sha256 or secrets.token_hex), and nothing else invented.

Context:
${context}

Question: ${question}

Answer:`;
}