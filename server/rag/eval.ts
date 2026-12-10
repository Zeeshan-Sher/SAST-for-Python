import "dotenv/config";
import { readFile, appendFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { retrieve } from "./retrieve";

const here = path.dirname(fileURLToPath(import.meta.url));
const K = Number(process.env.K ?? 4);
const MODE = process.env.QUERY_MODE ?? "plain"; // plain | typed
const SIZE = process.env.CHUNK_SIZE ?? "500";
const LABEL = process.env.LABEL ?? `size=${SIZE} k=${K} query=${MODE}`;

const TYPE_BY_TOPIC: Record<string, string> = {
  "sql-injection": "SQL Injection",
  "command-injection": "Command Injection",
  xss: "Cross-Site Scripting",
  "path-traversal": "Path Traversal",
  "insecure-deserialization": "Insecure Deserialization",
  "weak-cryptography": "Weak Cryptography",
  "insecure-randomness": "Insecure Randomness",
  "hardcoded-secrets": "Hardcoded Secrets",
  "prototype-pollution": "Prototype Pollution",
  "code-injection": "Code Injection",
  "insecure-configuration": "Insecure Configuration",
  csrf:"Cross-Side Request Forgery",
  ssrf:"Server-Side Request Forgery",
  clickjacking:"Clickjacking"
};
const LANG_BY_TOPIC: Record<string, string> = { "prototype-pollution": "javascript" };

interface TestCase { id: number; question: string; expectedTopic: string | null; answerable: boolean }
interface Row {
  id: number;
  question: string;
  answerable: boolean;
  topicHit: boolean;
  precision: number; // top-k mein kitne chunks sahi topic ke
  best: number;
  top: string;
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const TESTSET = process.env.TESTSET ?? "testset.json";
const tests: TestCase[] = JSON.parse(await readFile(path.join(here, TESTSET), "utf8"));
  const rows: Row[] = [];

  for (const t of tests) {
    let query = t.question;
    let lang: string | undefined;
    if (MODE === "typed" && t.answerable && t.expectedTopic) {
      lang = LANG_BY_TOPIC[t.expectedTopic];
      query = `${TYPE_BY_TOPIC[t.expectedTopic]} ${lang ?? ""} ${t.question}`.replace(/\s+/g, " ");
    }
    const res = await retrieve(query, K, lang);
    rows.push({
      id: t.id,
      question: t.question,
      answerable: t.answerable,
      topicHit: t.answerable ? res.some((r) => r.topic === t.expectedTopic) : false,
      precision: t.answerable
        ? res.filter((r) => r.topic === t.expectedTopic).length / Math.max(res.length, 1)
        : 0,
      best: res[0]?.score ?? 0,
      top: res[0] ? `${res[0].source} > ${res[0].heading}` : "-",
    });
    await sleep(700);
  }

  const isOk = (r: Row, th: number) => (r.answerable ? r.topicHit && r.best >= th : r.best < th);
  const scoreAt = (th: number) => rows.filter((r) => isOk(r, th)).length;

  // 0.01 ke steps mein 0.40 se 0.90 tak
  let bestScore = -1;
  let bestThs: number[] = [];
  for (let i = 40; i <= 90; i++) {
    const th = i / 100;
    const s = scoreAt(th);
    if (s > bestScore) { bestScore = s; bestThs = [th]; }
    else if (s === bestScore) bestThs.push(th);
  }
  const lo = bestThs[0];
  const hi = bestThs[bestThs.length - 1];

  const answerable = rows.filter((r) => r.answerable);
  const unanswerable = rows.filter((r) => !r.answerable);
  const topicHits = answerable.filter((r) => r.topicHit).length;
  const avgPrecision = answerable.reduce((s, r) => s + r.precision, 0) / answerable.length;
  const maxUnans = Math.max(...unanswerable.map((r) => r.best));
  const minHit = Math.min(...answerable.filter((r) => r.topicHit).map((r) => r.best));
  const margin = minHit - maxUnans; // jitna bada, utna stable threshold

  console.log(`Topic hit: ${topicHits}/${answerable.length} | avg precision@${K}: ${avgPrecision.toFixed(3)}`);
  console.log(`Score @0.50: ${scoreAt(0.5)}/${rows.length}`);
  console.log(`Best: ${bestScore}/${rows.length} for thresholds ${lo.toFixed(2)} to ${hi.toFixed(2)}`);
  console.log(`Highest unanswerable: ${maxUnans.toFixed(3)} | lowest correct hit: ${minHit.toFixed(3)} | margin: ${margin.toFixed(3)}`);

  const mid = (lo + hi) / 2;
  console.log(`\nProblem questions at threshold ${mid.toFixed(2)}:`);
  rows
    .filter((r) => !isOk(r, mid))
    .forEach((r) =>
      console.log(`  #${r.id} best=${r.best.toFixed(3)} ${r.answerable ? "MISS" : "LEAK"} ${r.question}\n       top chunk: ${r.top}`)
    );

  const file = path.join(here, "results.md");
  if (!existsSync(file)) {
    await writeFile(
      file,
      "| Change | Topic hit | Precision@k | Best threshold range | Score @best | Score @0.5 | Margin |\n|---|---|---|---|---|---|---|\n"
    );
  }
  await appendFile(
    file,
    `| ${LABEL} | ${topicHits}/${answerable.length} | ${avgPrecision.toFixed(3)} | ${lo.toFixed(2)}-${hi.toFixed(2)} | ${bestScore}/${rows.length} | ${scoreAt(0.5)}/${rows.length} | ${margin.toFixed(3)} |\n`
  );
}

main().catch((e) => { console.error("FAIL:", e.message); process.exit(1); });