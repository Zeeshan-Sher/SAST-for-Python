import "dotenv/config";
import { retrieve } from "./retrieve";
import { MIN_SCORE } from "./ragAnswer";

// recommendation: scanner.ts se asli text paste karo (neeche wale sirf andaze hain)
const tests = [
  { type: "SQL Injection", language: "python", recommendation: "Use parameterized queries or prepared statements instead of string concatenation." },
  { type: "Command Injection", language: "python", recommendation: "Avoid shell=True and pass arguments as a list. Validate and sanitize all user input." },
  { type: "Hardcoded Password", language: "python", recommendation: "Store secrets in environment variables or a secrets manager, never in source code." },
  { type: "Dangerous Function", language: "python", recommendation: "Avoid eval(). Use ast.literal_eval() or safer alternatives." },
  { type: "XSS Pattern", language: "python", recommendation: "Escape user input before rendering it as HTML." },
  { type: "Weak Cryptography", language: "java", recommendation: "Use strong algorithms such as AES-GCM and SHA-256 or better." },
];

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const fmt = (n: number) => (n >= 0 ? "+" : "") + n.toFixed(3);

async function best(q: string, language: string) {
  const res = await retrieve(q, 4, language);
  await sleep(700);
  return { score: res[0]?.score ?? 0, topic: res[0]?.topic };
}

async function main() {
  console.log(`MIN_SCORE = ${MIN_SCORE}\n`);
  for (const t of tests) {
    const qOld = `${t.type} ${t.language} how to fix remediation`;
    const qNew = `${t.type} ${t.language} ${t.recommendation.slice(0, 150)} how to fix remediation`;
    const a = await best(qOld, t.language);
    const b = await best(qNew, t.language);
    console.log(
      `${t.type} (${t.language})\n` +
      `   old: ${a.score.toFixed(3)} ${a.score >= MIN_SCORE ? "OK " : "BAD"} top=${a.topic}\n` +
      `   new: ${b.score.toFixed(3)} ${b.score >= MIN_SCORE ? "OK " : "BAD"} top=${b.topic} (${fmt(b.score - a.score)} vs old)`
    );
  }
}

main().catch((e) => { console.error("FAIL:", e.message); process.exit(1); });