import "dotenv/config";
import { ragAnswer, MIN_SCORE, NOT_FOUND_MESSAGE } from "./ragAnswer";

const tests = [
  { q: "prevent SQL injection in Java", expectFound: true },
  { q: "best biryani recipe in Karachi", expectFound: false },
  { q: "who won the cricket world cup", expectFound: false },
];

async function main() {
  console.log(`Threshold: ${MIN_SCORE}\n`);
  let pass = true;
  for (const t of tests) {
    const r = await ragAnswer({ searchQuery: t.q, question: t.q });
    const ok = r.found === t.expectFound;
    if (!ok) pass = false;
    console.log(
      `${ok ? "OK  " : "FAIL"} | best=${r.bestScore.toFixed(3)} | found=${r.found} | ${t.q}`
    );
    if (!r.found) console.log(`       -> ${r.explanation}`);
  }
  console.log(pass ? "\nPASS: off-topic gets the not-found message" : "\nFAIL: threshold needs tuning");
  console.log(`(expected message: "${NOT_FOUND_MESSAGE}")`);
}

main().catch((e) => {
  console.error("FAIL:", e.message);
  process.exit(1);
});