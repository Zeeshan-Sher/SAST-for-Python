// server/rag/retrieve.ts
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { embedQuery } from "./embeddings";

const here = path.dirname(fileURLToPath(import.meta.url));
// const INDEX_FILE = path.resolve(here, "../rag-data/index.json");
const INDEX_FILE = path.resolve(
  here,
  `../rag-data/index-${process.env.CHUNK_SIZE ?? 500}.json`
);

interface IndexedChunk {
  id: number;
  text: string;
  heading: string;
  source: string;
  url: string;
  topic: string;
  language: string;
  embedding: number[];
}

interface Index {
  model: string;
  dimensions: number;
  chunks: IndexedChunk[];
}

export interface SearchResult {
  text: string;
  heading: string;
  source: string;
  url: string;
  topic: string;
  score: number;
}

// index ek hi baar load hota hai, baad mein memory se milta hai
let cache: Index | null = null;

async function loadIndex(): Promise<Index> {
  if (!cache) {
    cache = JSON.parse(await readFile(INDEX_FILE, "utf8")) as Index;
  }
  return cache;
}

export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error(`Vector length mismatch: ${a.length} vs ${b.length}`);
  }
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0; // divide by zero se bachao
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

export async function retrieve(
  question: string,
  k = 4,
  language?: string
): Promise<SearchResult[]> {
  const index = await loadIndex();
  const queryVec = await embedQuery(question);

  let candidates = index.chunks;
  if (language) {
    candidates = candidates.filter(
      (c) => c.language === language || c.language === "all"
    );
  }

  return candidates
    .map((c) => ({ chunk: c, score: cosineSimilarity(queryVec, c.embedding) }))
    .sort((x, y) => y.score - x.score)
    .slice(0, k)
    .map(({ chunk, score }) => ({
      text: chunk.text,
      heading: chunk.heading,
      source: chunk.source,
      url: chunk.url,
      topic: chunk.topic,
      score,
    }));
}