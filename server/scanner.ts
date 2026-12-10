/**
 * Vulnerability Scanner Engine
 * Detects common security vulnerabilities in Python and java code through static analysis
 */
import { Language } from "@shared/languages";
// type Language = Language;
// import type { InsertVulnerability } from "../drizzle/schema";

// export type VulnerabilityType =
//   | "SQL Injection"
//   | "Command Injection"
//   | "Hardcoded Password"
//   | "Hardcoded API Key"`
//   | "Dangerous Function"
//   | "XSS Pattern";

// Supported vulnerability types
export type VulnerabilityType =
  | "SQL Injection"
  | "Command Injection"
  | "Hardcoded Password"
  | "Hardcoded API Key"
  | "Dangerous Function"
  | "XSS Pattern"
  | "Insecure Deserialization"
  | "Weak Cryptography"
  | "Insecure Randomness"
  | "Path Traversal"
  | "Prototype Pollution"
  | "NoSQL Injection"
  | "Open Redirect"
  | "Insecure Configuration";


export type SeverityLevel = "Critical" | "High" | "Medium" | "Low";

export interface DetectedVulnerability {
  type: VulnerabilityType; // Tells what type of vulnerability it is
  severity: SeverityLevel; // Tells how severe the vulnerability is
  lineNumber: number; // States which line number is having vulnerability
  columnNumber: number; // 
  codeSnippet: string; // Part of code where vulnerability is
  description: string; // 
  recommendation: string; // Recomendation is that part in which it suggests what to do
}

export interface ScanResult {
  vulnerabilities: DetectedVulnerability[];
  securityScore: number;
  riskLevel: "Critical" | "High" | "Medium" | "Low";
  vulnerabilityCount: number;
}

/**
 * Splits code into lines and tracks line/column positions
 */
function getCodeLines(code: string): string[] {
  return code.split("\n");
}

/**
 * Extracts a code snippet around a given line
 */
function getCodeSnippet(lines: string[], lineNumber: number, context = 1): string {
  const start = Math.max(0, lineNumber - context - 1);
  const end = Math.min(lines.length, lineNumber + context);
  return lines.slice(start, end).join("\n");
}

/**
 * SQL Injection Detection
 * Looks for string concatenation with user input in SQL queries
 */
function detectSQLInjection(code: string, lines: string[]): DetectedVulnerability[] {
  const vulnerabilities: DetectedVulnerability[] = [];
  const patterns = [
    /["'].*SELECT.*["']\s*\+/i,
    /["'].*INSERT.*["']\s*\+/i,
    /["'].*UPDATE.*["']\s*\+/i,
    /["'].*DELETE.*["']\s*\+/i,
    /f["'`].*SELECT.*\{/i,
    /f["'`].*INSERT.*\{/i,
    /f["'`].*UPDATE.*\{/i,
    /f["'`].*DELETE.*\{/i,
  ];

  lines.forEach((line, index) => {
    patterns.forEach((pattern) => {
      if (pattern.test(line)) {
        vulnerabilities.push({
          type: "SQL Injection",
          severity: "Critical",
          lineNumber: index + 1,
          columnNumber: 0,
          codeSnippet: getCodeSnippet(lines, index + 1),
          description:
            "Potential SQL injection vulnerability detected. User input is being concatenated directly into SQL queries without proper parameterization.",
          recommendation:
            "Use parameterized queries or prepared statements. Replace string concatenation with query parameters: cursor.execute('SELECT * FROM users WHERE id = %s', (user_id,))",
        });
      }
    });
  });

  return vulnerabilities;
}

/**
 * Command Injection Detection
 * Looks for shell command execution with user input
 */
function detectCommandInjection(code: string, lines: string[]): DetectedVulnerability[] {
  const vulnerabilities: DetectedVulnerability[] = [];
  const patterns = [
    /os\.system\s*\(/i,
    /subprocess\s*\.\s*call\s*\(/i,
    /subprocess\s*\.\s*Popen\s*\(/i,
    /shell\s*=\s*True/i,
  ];

  lines.forEach((line, index) => {
    patterns.forEach((pattern) => {
      if (pattern.test(line)) {
        vulnerabilities.push({
          type: "Command Injection",
          severity: "Critical",
          lineNumber: index + 1,
          columnNumber: 0,
          codeSnippet: getCodeSnippet(lines, index + 1),
          description:
            "Potential command injection vulnerability. User input is being passed to shell commands without proper sanitization.",
          recommendation:
            "Avoid using shell=True. Use subprocess with a list of arguments: subprocess.run(['command', arg1, arg2]) instead of subprocess.run(f'command {arg1} {arg2}', shell=True)",
        });
      }
    });
  });

  return vulnerabilities;
}

/**
 * Hardcoded Password Detection
 * Looks for common password variable names with hardcoded values
 */
function detectHardcodedPasswords(code: string, lines: string[]): DetectedVulnerability[] {
  const vulnerabilities: DetectedVulnerability[] = [];
  const patterns = [
    /password\s*=\s*["'`][^"'`]{1,}["'`]/i,
    /passwd\s*=\s*["'`][^"'`]{1,}["'`]/i,
    /pwd\s*=\s*["'`][^"'`]{1,}["'`]/i,
    /secret\s*=\s*["'`][^"'`]{1,}["'`]/i,
    /token\s*=\s*["'`][^"'`]{1,}["'`]/i,
  ];

  lines.forEach((line, index) => {
    patterns.forEach((pattern) => {
      if (pattern.test(line) && !line.trim().startsWith("#")) {
        vulnerabilities.push({
          type: "Hardcoded Password",
          severity: "Critical",
          lineNumber: index + 1,
          columnNumber: 0,
          codeSnippet: getCodeSnippet(lines, index + 1),
          description:
            "Hardcoded password or secret detected in source code. This is a critical security risk.",
          recommendation:
            "Move secrets to environment variables or a secure secrets management system. Use: password = os.getenv('DB_PASSWORD')",
        });
      }
    });
  });

  return vulnerabilities;
}

/**
 * Hardcoded API Key Detection
 * Looks for common API key patterns
 */
function detectHardcodedAPIKeys(code: string, lines: string[]): DetectedVulnerability[] {
  const vulnerabilities: DetectedVulnerability[] = [];
  const patterns = [
    /api_key\s*=\s*["'`][a-zA-Z0-9_\-]{20,}["'`]/i,
    /apikey\s*=\s*["'`][a-zA-Z0-9_\-]{20,}["'`]/i,
    /api_secret\s*=\s*["'`][a-zA-Z0-9_\-]{20,}["'`]/i,
    /access_token\s*=\s*["'`][a-zA-Z0-9_\-]{20,}["'`]/i,
    /bearer\s*["'`][a-zA-Z0-9_\-]{20,}["'`]/i,
  ];

  lines.forEach((line, index) => {
    patterns.forEach((pattern) => {
      if (pattern.test(line) && !line.trim().startsWith("#")) {
        vulnerabilities.push({
          type: "Hardcoded API Key",
          severity: "Critical",
          lineNumber: index + 1,
          columnNumber: 0,
          codeSnippet: getCodeSnippet(lines, index + 1),
          description:
            "Hardcoded API key detected in source code. This exposes sensitive credentials to anyone with access to the repository.",
          recommendation:
            "Store API keys in environment variables or a secrets vault. Use: api_key = os.getenv('API_KEY')",
        });
      }
    });
  });

  return vulnerabilities;
}

/**
 * Dangerous Functions Detection
 * Looks for eval, exec, os.system, and subprocess.run with shell=True
 * Exactly as specified: only subprocess.run with shell=True, not all subprocess.run calls
 */
function detectDangerousFunctions(code: string, lines: string[]): DetectedVulnerability[] {
  const vulnerabilities: DetectedVulnerability[] = [];

  lines.forEach((line, index) => {
    // Detect Flask debug mode
    if (/\.run\s*\(.*debug\s*=\s*True/i.test(line)) {
      vulnerabilities.push({
        type: "Dangerous Function",
        severity: "High",
        lineNumber: index + 1,
        columnNumber: 0,
        codeSnippet: getCodeSnippet(lines, index + 1),
        description: "Flask debug mode enabled. It exposes an interactive debugger that allows remote code execution.",
        recommendation: "Never use debug=True in production. Use app.run(debug=False) or read it from an environment variable.",
      });
    }
    // Detect eval()
    if (/\beval\s*\(/i.test(line)) {
      vulnerabilities.push({
        type: "Dangerous Function",
        severity: "High",
        lineNumber: index + 1,
        columnNumber: 0,
        codeSnippet: getCodeSnippet(lines, index + 1),
        description: "Use of dangerous function eval(). This can execute arbitrary code and poses a significant security risk.",
        recommendation:
          "Avoid using eval(). Use safer alternatives like ast.literal_eval() for parsing data structures.",
      });
    }

    // Detect exec()
    if (/\bexec\s*\(/i.test(line)) {
      vulnerabilities.push({
        type: "Dangerous Function",
        severity: "High",
        lineNumber: index + 1,
        columnNumber: 0,
        codeSnippet: getCodeSnippet(lines, index + 1),
        description: "Use of dangerous function exec(). This can execute arbitrary code and poses a significant security risk.",
        recommendation:
          "Avoid using exec(). Use safer alternatives like ast.literal_eval() for parsing data structures.",
      });
    }

    // Detect os.system()
    if (/os\.system\s*\(/i.test(line)) {
      vulnerabilities.push({
        type: "Dangerous Function",
        severity: "High",
        lineNumber: index + 1,
        columnNumber: 0,
        codeSnippet: getCodeSnippet(lines, index + 1),
        description: "Use of dangerous function os.system(). This executes shell commands and poses a command injection risk.",
        recommendation:
          "Avoid using os.system(). Use subprocess.run() with a list of arguments instead for safer command execution.",
      });
    }

    // Detect subprocess.run(..., shell=True) - only flag if shell=True is present on same line
    if (/subprocess\.run\s*\(/i.test(line) && /shell\s*=\s*True/i.test(line)) {
      vulnerabilities.push({
        type: "Dangerous Function",
        severity: "High",
        lineNumber: index + 1,
        columnNumber: 0,
        codeSnippet: getCodeSnippet(lines, index + 1),
        description: "Use of subprocess.run() with shell=True. This poses a command injection risk.",
        recommendation:
          "Avoid using shell=True. Pass arguments as a list to subprocess.run() for safer command execution.",
      });
    }
  });

  return vulnerabilities;
}

/**
 * Basic XSS Pattern Detection
 * Looks for patterns that could lead to XSS vulnerabilities in web frameworks
 */
function detectXSSPatterns(code: string, lines: string[]): DetectedVulnerability[] {
  const vulnerabilities: DetectedVulnerability[] = [];
  const patterns = [
    /render_template_string\s*\(/i,
    /Markup\s*\(/i,
    /f["'`].*<.*>.*\{.*\}/i,
    /html\s*=\s*f["'`].*<.*>/i,
    /\.format\s*\([^)]*\).*html/i,
  ];

  lines.forEach((line, index) => {
    patterns.forEach((pattern) => {
      if (pattern.test(line)) {
        vulnerabilities.push({
          type: "XSS Pattern",
          severity: "High",
          lineNumber: index + 1,
          columnNumber: 0,
          codeSnippet: getCodeSnippet(lines, index + 1),
          description:
            "Potential XSS (Cross-Site Scripting) vulnerability. User input may be rendered as HTML without proper escaping.",
          recommendation:
            "Always escape user input before rendering in HTML. Use template auto-escaping: Markup(escape(user_input)) or use Jinja2 with autoescape enabled.",
        });
      }
    });
  });

  return vulnerabilities;
}



  /**
 * Extra Python rules (deserialization, weak crypto, randomness, path traversal)
 */
  interface PyRule {
    type: VulnerabilityType;
    severity: SeverityLevel;
    pattern: RegExp;
    description: string;
    recommendation: string;
  }
  
  const pyRules: PyRule[] = [
    {
      type: "Insecure Deserialization",
      severity: "High",
      pattern:
        /\b(c?[Pp]ickle)\.(loads?|Unpickler)\s*\(|\bmarshal\.loads?\s*\(|\byaml\.load\s*\((?![^)]*SafeLoader)/,
      description:
        "Deserializing untrusted data with pickle, marshal or an unsafe yaml.load can lead to remote code execution.",
      recommendation:
        "Never unpickle untrusted data. Use JSON, or yaml.safe_load() for YAML. If you must use pickle, sign the data with an HMAC and verify it first.",
    },
    {
      type: "Weak Cryptography",
      severity: "High",
      pattern:
        /hashlib\.(md5|sha1)\s*\(|hashlib\.new\s*\(\s*["'](md5|sha1)["']|\b(DES|ARC4)\.new\s*\(|MODE_ECB/i,
      description:
        "Weak or broken cryptographic algorithm in use (MD5, SHA-1, DES, RC4 or ECB mode).",
      recommendation:
        "Use hashlib.sha256 or better. For passwords use bcrypt, scrypt or argon2. Use AES-GCM for encryption.",
    },
    {
      type: "Insecure Randomness",
      severity: "Medium",
      pattern: /\brandom\.(random|randint|randrange|choice|choices|getrandbits)\s*\(/,
      description:
        "The random module is predictable and must not be used for tokens, passwords or keys.",
      recommendation:
        "Use the secrets module: secrets.token_urlsafe(32) or secrets.token_hex(16).",
    },
    {
      type: "Path Traversal",
      severity: "High",
      pattern:
        /\bopen\s*\(\s*f["']|\bopen\s*\([^)]*(request\.|\+)|os\.path\.join\s*\([^)]*request\.|send_file\s*\([^)]*(request\.|\+)/,
      description:
        "File path built from user input. An attacker may use ../ to read files outside the intended folder.",
      recommendation:
        "Resolve the path and check it stays inside the allowed base directory: os.path.realpath(os.path.join(base, name)).startswith(base). Use werkzeug.utils.secure_filename for uploaded file names.",
    },
  ];
  
  function detectExtraPythonRules(lines: string[]): DetectedVulnerability[] {
    const found: DetectedVulnerability[] = [];
    lines.forEach((line, index) => {
      if (line.trim().startsWith("#")) return; // comment line
      pyRules.forEach((rule) => {
        if (rule.pattern.test(line)) {
          found.push({
            type: rule.type,
            severity: rule.severity,
            lineNumber: index + 1,
            columnNumber: 0,
            codeSnippet: getCodeSnippet(lines, index + 1),
            description: rule.description,
            recommendation: rule.recommendation,
          });
        }
      });
    });
    return found;
  }


/**
 * Calculates security score based on vulnerabilities found
 * Score starts at 100 and decreases based on severity and count
 */
function calculateSecurityScore(vulnerabilities: DetectedVulnerability[]): number {
  let score = 100;

  vulnerabilities.forEach((vuln) => {
    switch (vuln.severity) {
      case "Critical":
        score -= 20;
        break;
      case "High":
        score -= 10;
        break;
      case "Medium":
        score -= 5;
        break;
      case "Low":
        score -= 2;
        break;
    }
  });

  return Math.max(0, score);
}

/**
 * Determines overall risk level based on vulnerabilities
 */
function determineRiskLevel(vulnerabilities: DetectedVulnerability[]): "Critical" | "High" | "Medium" | "Low" {
  const hasCritical = vulnerabilities.some((v) => v.severity === "Critical");
  const hasHigh = vulnerabilities.some((v) => v.severity === "High");
  const hasMedium = vulnerabilities.some((v) => v.severity === "Medium");

  if (hasCritical) return "Critical";
  if (hasHigh) return "High";
  if (hasMedium) return "Medium";
  return "Low";
}

/**
 * Main scanning function
 * Runs all detection rules and returns comprehensive scan results
 */
// After scaning it collects the data and return after organising
export function scanPythonCode(code: string): ScanResult {
  const lines = getCodeLines(code);

  // Run all detection rules
  const sqlInjections = detectSQLInjection(code, lines);
  const commandInjections = detectCommandInjection(code, lines);
  const hardcodedPasswords = detectHardcodedPasswords(code, lines);
  const hardcodedAPIKeys = detectHardcodedAPIKeys(code, lines);
  const dangerousFunctions = detectDangerousFunctions(code, lines);
  const xssPatterns = detectXSSPatterns(code, lines);
  const extraRules = detectExtraPythonRules(lines);

  // Combine all vulnerabilities
  const allVulnerabilities = [
    ...sqlInjections,
    ...commandInjections,
    ...hardcodedPasswords,
    ...hardcodedAPIKeys,
    ...dangerousFunctions,
    ...xssPatterns,
    ...extraRules
  ];

  // Remove duplicates based on line number and type
  const uniqueVulnerabilities = Array.from(
    new Map(
      allVulnerabilities.map((v) => [`${v.lineNumber}-${v.type}`, v])
    ).values()
  );

  const securityScore = calculateSecurityScore(uniqueVulnerabilities);
  const riskLevel = determineRiskLevel(uniqueVulnerabilities);

  return {
    vulnerabilities: uniqueVulnerabilities,
    securityScore,
    riskLevel,
    vulnerabilityCount: uniqueVulnerabilities.length,
  };
}

// Java scanner
/**
 * Java scanning: one rule table instead of many functions
 */
// Basic blue print for language java
interface JavaRule {
  type: VulnerabilityType;
  severity: SeverityLevel;
  pattern: RegExp; // no /g flag, so .test() is safe across lines
  description: string;
  recommendation: string;
}
// Rules for java
const javaRules: JavaRule[] = [
  {
    type: "SQL Injection",
    severity: "Critical",
    pattern: /"[^"]*\b(SELECT|INSERT|UPDATE|DELETE)\b[^"]*"\s*\+/i,
    description:
      "SQL query built with string concatenation. User input may reach the query without parameterization.",
    recommendation:
      'Use PreparedStatement: PreparedStatement ps = conn.prepareStatement("SELECT * FROM users WHERE id = ?"); ps.setInt(1, userId);',
  },
  {
    type: "Command Injection",
    severity: "Critical",
    pattern: /Runtime\.getRuntime\(\)\.exec\s*\(|new\s+ProcessBuilder\s*\(/,
    description:
      "OS command execution detected. If any argument comes from user input, an attacker can run arbitrary commands.",
    recommendation:
      "Avoid shell commands. If unavoidable, pass arguments as a fixed array, validate input against an allow-list, and never concatenate user input.",
  },
  {
    type: "Hardcoded Password",
    severity: "Critical",
    pattern: /(password|passwd|pwd|secret)\w*\s*=\s*"[^"]+"/i,
    description: "Hardcoded password or secret found in source code.",
    recommendation:
      'Load secrets from environment variables or a vault: String password = System.getenv("DB_PASSWORD");',
  },
  {
    type: "Hardcoded API Key",
    severity: "Critical",
    pattern: /(api[_-]?key|apikey|api[_-]?secret|access[_-]?token|auth[_-]?token)\w*\s*=\s*"[A-Za-z0-9_\-]{16,}"/i,
    description: "Hardcoded API key or token found in source code.",
    recommendation:
      'Store keys outside the code: String apiKey = System.getenv("API_KEY");',
  },
  {
    type: "Insecure Deserialization",
    severity: "High",
    pattern: /new\s+ObjectInputStream\s*\(|\.readObject\s*\(/,
    description:
      "Java deserialization of untrusted data can lead to remote code execution.",
    recommendation:
      "Avoid native Java serialization for untrusted data. Use JSON with a safe library, or set an ObjectInputFilter allow-list.",
  },
  {
    type: "Weak Cryptography",
    severity: "High",
    pattern: /MessageDigest\.getInstance\s*\(\s*"(MD5|SHA-?1)"|Cipher\.getInstance\s*\(\s*"(DES|DESede|RC4|[^"]*ECB[^"]*)"/i,
    description: "Weak or broken cryptographic algorithm in use (MD5, SHA-1, DES, RC4 or ECB mode).",
    recommendation:
      'Use SHA-256 or better for hashing, and AES/GCM for encryption: Cipher.getInstance("AES/GCM/NoPadding"). Use bcrypt or Argon2 for passwords.',
  },
  {
    type: "Insecure Randomness",
    severity: "Medium",
    pattern: /new\s+Random\s*\(/,
    description:
      "java.util.Random is predictable and must not be used for tokens, passwords or keys.",
    recommendation: "Use java.security.SecureRandom for anything security related.",
  },
  {
    type: "Path Traversal",
    severity: "High",
    pattern: /new\s+File\s*\(.*(getParameter|getHeader|request)|Paths\.get\s*\(.*(getParameter|getHeader|request)/i,
    description:
      "File path built from request data. An attacker may use ../ to read or write files outside the intended folder.",
    recommendation:
      "Normalize the path and check it stays inside the allowed base directory (path.normalize().startsWith(base)). Never use raw user input as a file name.",
  },
  {
    type: "XSS Pattern",
    severity: "High",
    pattern: /getWriter\(\)\s*\.\s*(println|print|write)\s*\(.*(getParameter|\+)/,
    description:
      "Request data written directly into an HTML response without escaping.",
    recommendation:
      "Escape output with a library such as OWASP Java Encoder: Encode.forHtml(userInput), or use a templating engine with auto-escaping.",
  },
];

// After scaning it collects the data and return after organising for java language
export function scanJavaCode(code: string): ScanResult {
  const lines = getCodeLines(code);
  const found: DetectedVulnerability[] = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    // skip comment lines
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return;

    javaRules.forEach((rule) => {
      if (rule.pattern.test(line)) {
        found.push({
          type: rule.type,
          severity: rule.severity,
          lineNumber: index + 1,
          columnNumber: 0,
          codeSnippet: getCodeSnippet(lines, index + 1),
          description: rule.description,
          recommendation: rule.recommendation,
        });
      }
    });
  });

  // remove duplicates (same line and type)
  const unique = Array.from(
    new Map(found.map((v) => [`${v.lineNumber}-${v.type}`, v])).values()
  );

  return {
    vulnerabilities: unique,
    securityScore: calculateSecurityScore(unique),
    riskLevel: determineRiskLevel(unique),
    vulnerabilityCount: unique.length,
  };
}

/**
 * Dispatcher: picks the scanner for the chosen language
 */
// export function scanCode(code: string, language: "python" | "java"): ScanResult {
//   return language === "java" ? scanJavaCode(code) : scanPythonCode(code);
// }


// Basic blueprint for javascript language
interface JavaScript{
  type:VulnerabilityType,
  severity:SeverityLevel,
  pattern:RegExp,
  description:string,
  recommendation:string
}
// Javascript rules
const jsRules:JavaScript[] = [
  {
    type: "Dangerous Function",
    severity: "High",
    pattern: /\beval\s*\(|new\s+Function\s*\(/,
    description: "eval() and new Function() execute strings as code and can run attacker input.",
    recommendation: "Avoid them. Use JSON.parse for data, or a lookup table of allowed functions.",
  },
  {
    type: "XSS Pattern",
    severity: "High",
    pattern: /\.innerHTML\s*=|\.outerHTML\s*=|document\.write\s*\(|dangerouslySetInnerHTML/,
    description: "Writing untrusted data as HTML can allow script injection.",
    recommendation: "Use textContent, or sanitize with DOMPurify before inserting HTML.",
  },
  {
    type: "Command Injection",
    severity: "Critical",
    // pattern: /child_process|\b(exec|execSync)\s*\(/,
    pattern: /(^|[^.\w])(exec|execSync)\s*\(|child_process\.(exec|execSync)\s*\(/,
    description: "Shell command execution. User input in the command allows arbitrary commands.",
    recommendation: "Use execFile with an argument array and validate input against an allow-list.",
  },
  {
    type: "Insecure Randomness",
    severity: "Medium",
    pattern: /Math\.random\s*\(/,
    description: "Math.random() is predictable and unsuitable for tokens or keys.",
    recommendation: "Use crypto.randomBytes() or crypto.randomUUID().",
  },
  {
    type: "Weak Cryptography",
    severity: "High",
    pattern: /createHash\s*\(\s*["'](md5|sha1)["']\s*\)/i,
    description: "MD5 and SHA-1 are broken for security use.",
    recommendation: "Use SHA-256 or better; use bcrypt or argon2 for passwords.",
  },
  {
    type: "Hardcoded Password",
    severity: "Critical",
    pattern: /(password|passwd|pwd|secret)\w*\s*[:=]\s*["'`][^"'`]+["'`]/i,
    description: "Hardcoded password or secret in source code.",
    recommendation: "Load it from environment variables: process.env.DB_PASSWORD.",
  },
  {
    type: "Prototype Pollution",
    severity: "High",
    // pattern: /__proto__|constructor\s*\.\s*prototype/,
    pattern: /__proto__|constructor\s*\.\s*prototype|\bmerge\s*\([^)]*req\.(body|query|params)|\[\s*req\.(body|query|params)\.\w+\s*\]\s*=/,
    description: "Modifying an object's prototype with user input can alter behaviour application-wide.",
    recommendation: "Reject __proto__ and constructor keys, or use Object.create(null) and safe merge libraries.",
  },
  {
    type: "SQL Injection",
    severity: "Critical",
    pattern: /"[^"]*\b(SELECT|INSERT|UPDATE|DELETE)\b[^"]*"\s*\+|'[^']*\b(SELECT|INSERT|UPDATE|DELETE)\b[^']*'\s*\+|`[^`]*\b(SELECT|INSERT|UPDATE|DELETE)\b[^`]*\$\{/i,
    description: "SQL query built with string concatenation or template literals. User input may reach the query without parameterization.",
    recommendation: "Use parameterized queries: db.query('SELECT * FROM users WHERE name = ?', [name]).",
  },
  {
    type: "Path Traversal",
    severity: "High",
    pattern: /(readFile|readFileSync|createReadStream|writeFile|writeFileSync)\s*\([^)]*(req\.|\+)/,
    description: "File path built from request data. An attacker may use ../ to read or write files outside the intended folder.",
    recommendation: "Resolve the path and check it stays inside an allowed base directory (path.resolve(base, name).startsWith(base)). Never use raw user input as a file name.",
  },
  {
    type: "Hardcoded API Key",
    severity: "Critical",
    pattern: /(api[_-]?key|apikey|api[_-]?secret|access[_-]?token|auth[_-]?token)\w*\s*[:=]\s*["'`][A-Za-z0-9_\-]{16,}["'`]/i,
    description: "Hardcoded API key or token found in source code.",
    recommendation: "Load keys from environment variables: process.env.API_KEY.",
  },
]

// After scaning it collects the data and return after organising
export function scanJavaScriptCode(code: string): ScanResult {
  const lines = getCodeLines(code);
  const found: DetectedVulnerability[] = [];

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    // skip comment lines
    if (trimmed.startsWith("//") || trimmed.startsWith("*") || trimmed.startsWith("/*")) return;

    jsRules.forEach((rule) => {
      if (rule.pattern.test(line)) {
        found.push({
          type: rule.type,
          severity: rule.severity,
          lineNumber: index + 1,
          columnNumber: 0,
          codeSnippet: getCodeSnippet(lines, index + 1),
          description: rule.description,
          recommendation: rule.recommendation,
        });
      }
    });
  });

  // remove duplicates (same line and type)
  const unique = Array.from(
    new Map(found.map((v) => [`${v.lineNumber}-${v.type}`, v])).values()
  );

  return {
    vulnerabilities: unique,
    securityScore: calculateSecurityScore(unique),
    riskLevel: determineRiskLevel(unique),
    vulnerabilityCount: unique.length,
  };
}

// export function scanJCode(code: string, language: "python" | "java"|"javascript"): ScanResult {
//   return language === "" ? scanJavaScriptCode(code) : scanPythonCode(code);
// }


export function scanCode(code:string, language:Language):ScanResult{
  switch(language){
    case "python":
      return scanPythonCode(code)
    case "java":
      return scanJavaCode(code)
    case "javascript":
      return scanJavaScriptCode(code)
  }
}