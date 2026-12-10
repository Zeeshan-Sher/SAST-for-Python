/**
 * Parse a document into its meta data and body.
 * The document is a string with the following format:
 * ```
 * ---
 * key: value
 * key: value
 * ...
 * ---
 * body
 * ```
 * @returns The meta data and body of the document.
*/

// export function parseDocument(raw: string): { meta: Record<string, string>; body: string } {
//     const separator = "\n---\n";
//     const index = raw.indexOf(separator);
//     const headerText = index === -1 ? "" : raw.slice(0, index);
//     const body = index === -1 ? raw : raw.slice(index + separator.length);
  
//     const meta: Record<string, string> = {};
//     for (const line of headerText.split("\n")) {
//       const position = line.indexOf(":");
//       if (position === -1) continue;
//       const key = line.slice(0, position).trim();
//       const value = line.slice(position + 1).trim();
//       meta[key] = value;
//     }
//     return { meta, body };
//   }


export function parseDocument(raw: string): { meta: Record<string, string>; body: string } {
  const text = raw.replace(/\r\n/g, "\n");
  const match = /\n---[ \t]*\n/.exec(text);
  const index = match ? match.index : -1;
  const headerText = index === -1 ? "" : text.slice(0, index);
  const body = index === -1 ? text : text.slice(index + match![0].length);

  const meta: Record<string, string> = {};
  for (const line of headerText.split("\n")) {
    const position = line.indexOf(":");
    if (position === -1) continue;
    meta[line.slice(0, position).trim()] = line.slice(position + 1).trim();
  }
  return { meta, body };
}




  function cleanText(text: string): string {
    return text
      .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function splitByHeadings(body: string): { heading: string; text: string }[] {
    const sections: { heading: string; text: string }[] = [];
    let currentHeading = "Introduction";
    let currentLines: string[] = [];
  
    for (const line of body.split("\n")) {
      if (/^#{1,3} /.test(line)) {
        if (currentLines.length > 0) {
          sections.push({ heading: currentHeading, text: currentLines.join("\n") });
        }
        currentHeading = line.replace(/^#+ /, "").trim();
        currentLines = [];
      } else {
        currentLines.push(line);
      }
    }
  
    if (currentLines.length > 0) {
      sections.push({ heading: currentHeading, text: currentLines.join("\n") });
    }
  
    return sections;
  }

    export function splitBySize(text: string, size = 500, overlap = 50): string[] {
      if (overlap >= size) throw new Error("overlap must be smaller than size");
    
      const words = text.split(/\s+/).filter(Boolean);
      if (words.length <= size) return [text];
    
      const step = size - overlap; // har piece itna aage badhta hai
      const pieces: string[] = [];
    
      for (let start = 0; start < words.length; start += step) {
        pieces.push(words.slice(start, start + size).join(" "));
        if (start + size >= words.length) break; // aakhri piece ban gaya
      }
      return pieces;
    }
  export interface Chunk {
    text: string;
    heading: string;
    source: string;
    url: string;
    topic: string;
    language: string;
  }
  
  export function chunkDocument(raw: string, size = 500, overlap = 50): Chunk[] {
    const { meta, body: rawBody } = parseDocument(raw);
    const body = cleanText(rawBody);
    const title = meta.source ?? "";
  
    const chunks: Chunk[] = [];
  
    for (const section of splitByHeadings(body)) {
      if (section.text.trim() === "") continue;
  
      for (const piece of splitBySize(section.text, size, overlap)) {
        chunks.push({
          text: `${title} > ${section.heading}\n${piece}`,
          heading: section.heading,
          source: meta.source ?? "",
          url: meta.url ?? "",
          topic: meta.topic ?? "",
          language: meta.language ?? "all",
        });
      }
    }
  
    return chunks;
  }
