import "dotenv/config";
import { retrieve } from "./retrieve";
import { MIN_SCORE } from "./ragAnswer";

// description: scanner.ts se asli text copy karo (neeche wale sirf andaze hain)
const tests = [
  // ---------- Python ----------
  { type: "SQL Injection", language: "python", description: "Potential SQL injection vulnerability detected. User input is being concatenated directly into SQL queries without proper parameterization.", expectFound: true },
  { type: "Command Injection", language: "python", description: "Potential command injection vulnerability. User input is being passed to shell commands without proper sanitization.", expectFound: true },
  { type: "Hardcoded Password", language: "python", description: "Hardcoded password or secret detected in source code. This is a critical security risk.", expectFound: true },
  { type: "Hardcoded API Key", language: "python", description: "Hardcoded API key detected in source code. This exposes sensitive credentials to anyone with access to the repository.", expectFound: true },
  { type: "Dangerous Function", language: "python", description: "Use of dangerous function eval(). This can execute arbitrary code and poses a significant security risk.", expectFound: true },
  { type: "Dangerous Function", language: "python", description: "Use of dangerous function exec(). This can execute arbitrary code and poses a significant security risk.", expectFound: true },
  { type: "Dangerous Function", language: "python", description: "Use of dangerous function os.system(). This executes shell commands and poses a command injection risk.", expectFound: true },
  { type: "Dangerous Function", language: "python", description: "Flask debug mode enabled. It exposes an interactive debugger that allows remote code execution.", expectFound: true },
  { type: "XSS Pattern", language: "python", description: "Potential XSS (Cross-Site Scripting) vulnerability. User input may be rendered as HTML without proper escaping.", expectFound: true },
  { type: "Insecure Deserialization", language: "python", description: "Deserializing untrusted data with pickle, marshal or an unsafe yaml.load can lead to remote code execution.", expectFound: true },
{ type: "Weak Cryptography", language: "python", description: "Weak or broken cryptographic algorithm in use (MD5, SHA-1, DES, RC4 or ECB mode).", expectFound: true },
{ type: "Insecure Randomness", language: "python", description: "The random module is predictable and must not be used for tokens, passwords or keys.", expectFound: true },
{ type: "Path Traversal", language: "python", description: "File path built from user input. An attacker may use ../ to read files outside the intended folder.", expectFound: true },

  // ---------- Java ----------
  { type: "SQL Injection", language: "java", description: "SQL query built with string concatenation. User input may reach the query without parameterization.", expectFound: true },
  { type: "Command Injection", language: "java", description: "OS command execution detected. If any argument comes from user input, an attacker can run arbitrary commands.", expectFound: true },
  { type: "Hardcoded Password", language: "java", description: "Hardcoded password or secret found in source code.", expectFound: true },
  { type: "Hardcoded API Key", language: "java", description: "Hardcoded API key or token found in source code.", expectFound: true },
  { type: "Insecure Deserialization", language: "java", description: "Java deserialization of untrusted data can lead to remote code execution.", expectFound: true },
  { type: "Weak Cryptography", language: "java", description: "Weak or broken cryptographic algorithm in use (MD5, SHA-1, DES, RC4 or ECB mode).", expectFound: true },
  { type: "Insecure Randomness", language: "java", description: "java.util.Random is predictable and must not be used for tokens, passwords or keys.", expectFound: true },
  { type: "Path Traversal", language: "java", description: "File path built from request data. An attacker may use ../ to read or write files outside the intended folder.", expectFound: true },
  { type: "XSS Pattern", language: "java", description: "Request data written directly into an HTML response without escaping.", expectFound: true },

  // ---------- JavaScript ----------
  { type: "Dangerous Function", language: "javascript", description: "eval() and new Function() execute strings as code and can run attacker input.", expectFound: true },
  { type: "XSS Pattern", language: "javascript", description: "Writing untrusted data as HTML can allow script injection.", expectFound: true },
  { type: "Command Injection", language: "javascript", description: "Shell command execution. User input in the command allows arbitrary commands.", expectFound: true },
  { type: "Insecure Randomness", language: "javascript", description: "Math.random() is predictable and unsuitable for tokens or keys.", expectFound: true },
  { type: "Weak Cryptography", language: "javascript", description: "MD5 and SHA-1 are broken for security use.", expectFound: true },
  { type: "Hardcoded Password", language: "javascript", description: "Hardcoded password or secret in source code.", expectFound: true },
  { type: "Prototype Pollution", language: "javascript", description: "Modifying an object's prototype with user input can alter behaviour application-wide.", expectFound: true },
  { type: "SQL Injection", language: "javascript", description: "SQL query built with string concatenation or template literals. User input may reach the query without parameterization.", expectFound: true },
  { type: "Path Traversal", language: "javascript", description: "File path built from request data. An attacker may use ../ to read or write files outside the intended folder.", expectFound: true },
  { type: "Hardcoded API Key", language: "javascript", description: "Hardcoded API key or token found in source code.", expectFound: true },

  // ---------- Off-topic (threshold test only) ----------
  { type: "Best Biryani Recipe", language: "python", description: "How to cook biryani at home", expectFound: false },
  { type: "Cricket World Cup", language: "python", description: "Which team won the cricket world cup", expectFound: false },
];

async function best(q: string, language: string) {
  const res = await retrieve(q, 4, language);
  await new Promise((r) => setTimeout(r, 700)); // har call ke baad pause
  return { score: res[0]?.score ?? 0, topic: res[0]?.topic };
}

async function main() {
  console.log(`MIN_SCORE = ${MIN_SCORE}\n`);
  const fmt = (n: number) => (n >= 0 ? "+" : "") + n.toFixed(3);

  for (const t of tests) {
    const qOld = `${t.type} ${t.language} vulnerability prevention`;
    const qNew = `${t.type} ${t.language} ${t.description} vulnerability prevention`;
    const qSlice = `${t.type} ${t.language} ${t.description.slice(0, 150)} vulnerability prevention`;

    const a = await best(qOld, t.language);
    const b = await best(qNew, t.language);
    const c = await best(qSlice, t.language);

    const ok = (s: number) => (s >= MIN_SCORE === t.expectFound ? "OK " : "BAD");

    console.log(
      `${t.type} (${t.language})\n` +
      `   old  : ${a.score.toFixed(3)} ${ok(a.score)} top=${a.topic}\n` +
      `   full : ${b.score.toFixed(3)} ${ok(b.score)} top=${b.topic} (${fmt(b.score - a.score)} vs old)\n` +
      `   slice: ${c.score.toFixed(3)} ${ok(c.score)} top=${c.topic} (${fmt(c.score - a.score)} vs old)`
    );
  }
}
main().catch((e) => { console.error("FAIL:", e.message); process.exit(1); });