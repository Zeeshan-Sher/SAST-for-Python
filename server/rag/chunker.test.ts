// chunk.test.ts
import { describe, it, expect } from "vitest";
import { parseDocument, splitBySize, chunkDocument } from "./chunker";

const w = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`).join(" ");

describe("parseDocument", () => {
  it("parses header meta and body", () => {
    const raw = "source: OWASP XSS\ntopic: xss\nlanguage: all\n---\n# Title\nBody";
    const { meta, body } = parseDocument(raw);
    expect(meta).toEqual({ source: "OWASP XSS", topic: "xss", language: "all" });
    expect(body).toBe("# Title\nBody");
  });

  it("keeps colons inside values (URLs)", () => {
    const raw = "url: https://cwe.mitre.org/data/definitions/89.html\n---\nbody";
    expect(parseDocument(raw).meta.url).toBe("https://cwe.mitre.org/data/definitions/89.html");
  });

  it("returns empty meta and full body when no separator", () => {
    const { meta, body } = parseDocument("just some text\nno header");
    expect(meta).toEqual({});
    expect(body).toBe("just some text\nno header");
  });

  it("ignores header lines without a colon", () => {
    const { meta } = parseDocument("garbage line\ntopic: xss\n---\nbody");
    expect(meta).toEqual({ topic: "xss" });
  });

  it("trims keys and values", () => {
    const { meta } = parseDocument("  topic :   xss  \n---\nbody");
    expect(meta.topic).toBe("xss");
  });
});

describe("splitBySize", () => {
  it("returns [text] when words <= size", () => {
    const t = w(10);
    expect(splitBySize(t, 500, 50)).toEqual([t]);
  });

  it("returns one piece when words === size exactly", () => {
    expect(splitBySize(w(500), 500, 50)).toHaveLength(1);
  });

  it("splits into multiple pieces when words > size", () => {
    expect(splitBySize(w(600), 500, 50).length).toBeGreaterThan(1);
  });

  it("no piece has more than `size` words", () => {
    const pieces = splitBySize(w(1500), 500, 50);
    pieces.forEach((p) => expect(p.split(/\s+/).length).toBeLessThanOrEqual(500));
  });

  it("last piece contains the last word", () => {
    const pieces = splitBySize(w(1234), 500, 50);
    expect(pieces[pieces.length - 1].endsWith("w1233")).toBe(true);
  });

  it("first piece starts with the first word", () => {
    expect(splitBySize(w(1234), 500, 50)[0].startsWith("w0 ")).toBe(true);
  });

  it("does NOT lose any words (catches the startIndex bug)", () => {
    const pieces = splitBySize(w(1500), 500, 50);
    const joined = pieces.join(" ");
    for (let i = 0; i < 1500; i++) {
      expect(joined).toContain(`w${i} `.trim());
    }
    // stricter: every word index appears as a whole token
    const seen = new Set(joined.split(/\s+/));
    for (let i = 0; i < 1500; i++) expect(seen.has(`w${i}`)).toBe(true);
  });

  it("consecutive pieces overlap by `overlap` words", () => {
    const pieces = splitBySize(w(30), 10, 2); // starts: 0, 8, 16, 24
    for (let i = 0; i < pieces.length - 1; i++) {
      const a = pieces[i].split(" ");
      const b = pieces[i + 1].split(" ");
      expect(a.slice(-2)).toEqual(b.slice(0, 2));
    }
  });

  it("terminates (no infinite loop) on tiny sizes", () => {
    const pieces = splitBySize(w(50), 5, 1);
    expect(pieces.length).toBeGreaterThan(1);
  });
});

describe("chunkDocument", () => {
  const header =
    "source: OWASP XSS Prevention Cheat Sheet\n" +
    "url: https://cheatsheetseries.owasp.org/xss.html\n" +
    "licence: CC BY-SA 4.0\n" +
    "topic: xss\n" +
    "language: all\n---\n";

  it("returns [] for empty body", () => {
    expect(chunkDocument(header)).toEqual([]);
  });

  it("copies metadata onto every chunk", () => {
    const chunks = chunkDocument(header + "# Intro\nHello world");
    expect(chunks[0]).toMatchObject({
      source: "OWASP XSS Prevention Cheat Sheet",
      url: "https://cheatsheetseries.owasp.org/xss.html",
      topic: "xss",
      language: "all",
      heading: "Intro",
    });
  });

  it("prefixes text with `title > heading`", () => {
    const [c] = chunkDocument(header + "# Output Encoding\nEncode user input.");
    expect(c.text.startsWith("OWASP XSS Prevention Cheat Sheet > Output Encoding\n")).toBe(true);
    expect(c.text).toContain("Encode user input.");
  });

  it("uses 'Introduction' for text before the first heading", () => {
    const [c] = chunkDocument(header + "Some preface text\n# Real Heading\nBody");
    expect(c.heading).toBe("Introduction");
    expect(c.text).toContain("Some preface text");
  });

  it("creates one chunk per heading section", () => {
    const body = "# A\nalpha text\n## B\nbeta text\n### C\ngamma text";
    const chunks = chunkDocument(header + body);
    expect(chunks.map((c) => c.heading)).toEqual(["A", "B", "C"]);
  });

  it("does not split on h4+ headings", () => {
    const chunks = chunkDocument(header + "# A\ntext\n#### Deep\nmore text");
    expect(chunks).toHaveLength(1);
    expect(chunks[0].text).toContain("#### Deep");
  });

  it("skips sections with empty text", () => {
    const chunks = chunkDocument(header + "# Empty\n\n\n# Full\nreal content");
    expect(chunks.map((c) => c.heading)).toEqual(["Full"]);
  });

  it("does not mix content of different sections", () => {
    const chunks = chunkDocument(header + "# A\nalpha\n# B\nbeta");
    expect(chunks[0].text).not.toContain("beta");
    expect(chunks[1].text).not.toContain("alpha");
  });

  it("strips markdown links but keeps link text", () => {
    const [c] = chunkDocument(header + "# A\nSee [OWASP](https://owasp.org) now");
    expect(c.text).toContain("See OWASP now");
    expect(c.text).not.toContain("https://owasp.org");
  });

  it("collapses 3+ blank lines", () => {
    const [c] = chunkDocument(header + "# A\nline1\n\n\n\n\nline2");
    expect(c.text).not.toMatch(/\n{3,}/);
  });

  it("splits a long section into multiple chunks with same heading", () => {
    const chunks = chunkDocument(header + `# Big\n${w(1200)}`);
    expect(chunks.length).toBeGreaterThan(1);
    chunks.forEach((c) => expect(c.heading).toBe("Big"));
  });

  it("defaults language to 'all' and others to '' when meta missing", () => {
    const [c] = chunkDocument("# A\nbody text");
    expect(c.language).toBe("all");
    expect(c.source).toBe("");
    expect(c.url).toBe("");
    expect(c.topic).toBe("");
  });

  it("works with Windows-style content without throwing", () => {
    expect(() => chunkDocument(header + "# A\r\ntext\r\n## B\r\nmore")).not.toThrow();
  });
});