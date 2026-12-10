import "dotenv/config";
import { retrieve } from "./retrieve";
import { buildPrompt } from "./prompt";

async function main() {
  const q = "prevent SQL injection in Java";
  const chunks = await retrieve(q, 4);
  console.log(buildPrompt(q, chunks));
}
main();