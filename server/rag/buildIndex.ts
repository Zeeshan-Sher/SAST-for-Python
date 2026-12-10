// server/rag/buildIndex.ts
import "dotenv/config";
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chunkDocument, type Chunk } from "./chunker";
import { embedTexts } from "./embeddings";

const here = path.dirname(fileURLToPath(import.meta.url));
const KNOWLEDGE_DIR = path.resolve(here, "../knowledge");
const SIZE = Number(process.env.CHUNK_SIZE ?? 500);
const OVERLAP = Math.round(SIZE * 0.1);
const OUT_FILE = path.resolve(here, `../rag-data/index-${SIZE}.json`);
const MODEL = "gemini-embedding-2";

async function main() {
  // 1) Files padho aur chunks banao
  const files = (await readdir(KNOWLEDGE_DIR))
    .filter((f) => f.endsWith(".md"))
    .sort();

  if (files.length === 0) {
    throw new Error(`No .md files found in ${KNOWLEDGE_DIR}`);
  }

  const allChunks: Chunk[] = [];
  for (const file of files) {
    const raw = (await readFile(path.join(KNOWLEDGE_DIR, file), "utf8")).replace(/\r\n/g, "\n");
    const chunks = chunkDocument(raw, SIZE, OVERLAP);
    console.log(`${file}: ${chunks.length} chunks`);

    if (chunks.length === 0) {
      console.warn(`  ⚠ ${file} gave 0 chunks (header ya --- check karo)`);
    } else if (!chunks[0].topic) {
      console.warn(`  ⚠ ${file}: topic khali hai (header ya --- check karo)`);
    }
    allChunks.push(...chunks);
  }

  if (allChunks.length === 0) throw new Error("No chunks produced");

  // 2) Purani index se wo embeddings utha lo jinka text nahi badla
  const cache = new Map<string, number[]>();
  if (existsSync(OUT_FILE)) {
    try {
      const old = JSON.parse(await readFile(OUT_FILE, "utf8"));
      if (old.model === MODEL) {
        for (const c of old.chunks) cache.set(c.text, c.embedding);
      }
    } catch {
      console.warn("Purani index padhi nahi ja saki, sab dobara embed hoga");
    }
  }

  // 3) Sirf naye ya badle hue texts embed karo
  // const toEmbed = [
  //   ...new Set(allChunks.map((c) => c.text).filter((t) => !cache.has(t))),
  // ];

  const toEmbed = Array.from(
    new Set(allChunks.map((c) => c.text).filter((t) => !cache.has(t)))
  );
  console.log(
    `Total chunks: ${allChunks.length} | cache se: ${allChunks.length - toEmbed.length} | naye embed honge: ${toEmbed.length}`
  );

  if (toEmbed.length > 0) {
    const newVectors = await embedTexts(toEmbed);
    if (newVectors.length !== toEmbed.length) {
      throw new Error(`Count mismatch: ${newVectors.length} vectors for ${toEmbed.length} texts`);
    }
    toEmbed.forEach((t, i) => cache.set(t, newVectors[i]));
  }

  // 4) Har chunk ke saath uska vector jodo
  const vectors = allChunks.map((c) => cache.get(c.text)!);
  const dims = vectors[0].length;
  if (!vectors.every((v) => v && v.length === dims)) {
    throw new Error("Vectors missing or have different lengths");
  }

  // 5) Save karo
  const index = {
    model: MODEL,
    dimensions: dims,
    createdAt: new Date().toISOString(),
    chunks: allChunks.map((c, i) => ({ id: i, ...c, embedding: vectors[i] })),
  };

  await mkdir(path.dirname(OUT_FILE), { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(index));

  console.log(`Saved to ${OUT_FILE}`);
  console.log(`Chunk count: ${index.chunks.length}`);
}

main().catch((e) => {
  console.error("FAIL:", e.message);
  process.exit(1);
});