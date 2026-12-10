// server/rag/retrieveCheck.ts
import "dotenv/config";
import { retrieve } from "./retrieve";

const questions = [
  "prevent SQL injection in Java",
  "how to stop XSS in user comments",
  "how to store passwords securely",
  "what is path traversal",
  "why shouldn't I hardcode API keys",
];

async function main() {
  for (const q of questions) {
    console.log(`\nQ: ${q}`);
    const results = await retrieve(q, 4);
    for (const r of results) {
      console.log(
        `  ${r.score.toFixed(3)} | ${r.topic.padEnd(24)} | ${r.heading}`
      );
    }
  }

  // "Done when" check
  const top = await retrieve("prevent SQL injection in Java", 4);
  const sqlCount = top.filter((r) => r.topic === "sql-injection").length;
  console.log(
    `\nDone-when check: ${sqlCount}/4 chunks are sql-injection →`,
    sqlCount >= 3 ? "PASS" : "FAIL"
  );
}

main().catch((e) => {
  console.error("FAIL:", e.message);
  process.exit(1);
});