// server/rag/embedCheck.ts
import "dotenv/config"; // agar tumhara .env aise load hota hai, warna ye line hata do
import { embedTexts } from "./embeddings";

async function main() {
  const vectors = await embedTexts(["hello"]);
  const v = vectors[0];

  console.log("vectors count:", vectors.length);          // 1 aana chahiye
  console.log("dimensions:", v.length);                   // e.g. 768 / 3072
  console.log("first 5 numbers:", v.slice(0, 5));         // numbers aane chahiye

  const ok =
    vectors.length === 1 &&
    v.length > 0 &&
    v.every((x) => typeof x === "number" && Number.isFinite(x));

  console.log(ok ? "PASS: embed returns numbers" : "FAIL");
  process.exit(ok ? 0 : 1);
}

main().catch((e) => {
  console.error("FAIL:", e.message);
  process.exit(1);
});