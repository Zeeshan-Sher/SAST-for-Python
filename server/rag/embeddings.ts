// server/rag/embeddings.ts
const MODEL = "gemini-embedding-2";
const BASE = "https://generativelanguage.googleapis.com/v1beta";
const BATCH_SIZE = 40; // API limit 100 requests per batch, 50 safe hai
const MAX_ATTEMPTS = 5;
const TIMEOUT_MS = 25_000;

type TaskType = "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function embedBatch(texts: string[], taskType: TaskType): Promise<number[][]> {
  const apiKey = process.env.BUILT_IN_FORGE_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY missing");

  const body = JSON.stringify({
    requests: texts.map((text) => ({
      model: `models/${MODEL}`,
      content: { parts: [{ text }] },
      taskType,
    })),
  });

  let lastError = "";
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    let response: Response;
    try {
      response = await fetch(`${BASE}/models/${MODEL}:batchEmbedContents`, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
        body,
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (err) {
      lastError = `network error: ${(err as Error).message}`;
      await sleep(1000 * 2 ** attempt);
      continue;
    }

    if (response.ok) {
      const data = (await response.json()) as { embeddings: { values: number[] }[] };
      if (data.embeddings.length !== texts.length) {
        throw new Error("Embedding count mismatch");
      }
      return data.embeddings.map((e) => e.values);
    }

    lastError = `${response.status} ${response.statusText} – ${await response.text()}`;
    if (![429, 500, 503].includes(response.status)) {
      throw new Error(`Embedding failed: ${lastError}`);
    }
    // await sleep(1000 * 2 ** attempt); // backoff: 1s, 2s, 4s
    const wait = response.status === 429 ? 60_000 : 1000 * 2 ** attempt;
    await sleep(wait);
  }
  throw new Error(`Embedding failed after retries: ${lastError}`);
}

// Chunks ke liye (buildIndex.ts use karega)
export async function embedTexts(texts: string[]): Promise<number[][]> {
  const out: number[][] = [];
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    out.push(...(await embedBatch(batch, "RETRIEVAL_DOCUMENT")));
    console.log(`Embedded ${Math.min(i + BATCH_SIZE, texts.length)}/${texts.length}`);
    // if (i + BATCH_SIZE < texts.length) await sleep(300); // batches ke beech chhota gap
    if (i + BATCH_SIZE < texts.length) await sleep(TIMEOUT_MS);
  }
  return out; // order input jaisa hi hai
}

// User ke sawal ke liye (retrieve.ts use karega)
export async function embedQuery(query: string): Promise<number[]> {
  const [vec] = await embedBatch([query], "RETRIEVAL_QUERY");
  return vec;
}