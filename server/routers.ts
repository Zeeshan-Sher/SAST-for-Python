// server/routers.ts
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { scanCode } from "./scanner";
import { LANGUAGES } from "@shared/languages";
import { ragAnswer } from "./rag/ragAnswer";

// In-memory storage for scans (replace with database in production)
const scansStore = new Map();
const vulnerabilitiesStore = new Map();
let scanIdCounter = 1;
const languageSchema = z.enum(LANGUAGES).default("python");

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query(opts => {
      if (opts.ctx.user) return opts.ctx.user;
      // Default user for standalone mode
      return {
        id: 1,
        openId: "standalone-user",
        name: "Security Engineer",
        email: "security@local.test",
        loginMethod: "standalone",
        role: "admin" as const,
        createdAt: new Date(),
        updatedAt: new Date(),
        lastSignedIn: new Date(),
      };
    }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  /**
   * Code scanning procedures
   */
  scan: router({
    /**
     * Analyze code for vulnerabilities
     */
    analyze: publicProcedure
      .input(
        z.object({
          fileName: z.string().min(1),
          sourceCode: z.string().min(1),
          language: languageSchema,
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Run static analysis
        // const scanResult = scanPythonCode(input.sourceCode);
        const scanResult = scanCode(input.sourceCode, input.language);

        // Store scan in memory
        const scanId = scanIdCounter++;
        const codeScan = {
          id: scanId,
          userId: ctx.user?.id || 1,
          fileName: input.fileName,
          sourceCode: input.sourceCode,
          securityScore: scanResult.securityScore,
          riskLevel: scanResult.riskLevel,
          vulnerabilityCount: scanResult.vulnerabilityCount,
          createdAt: new Date(),
        };

        scansStore.set(scanId, codeScan);

        // Store vulnerabilities
        const vulnRecords = scanResult.vulnerabilities.map(v => ({
          id: Math.random(),
          scanId: scanId,
          type: v.type,
          severity: v.severity,
          lineNumber: v.lineNumber,
          columnNumber: v.columnNumber,
          codeSnippet: v.codeSnippet,
          description: v.description,
          recommendation: v.recommendation,
        }));

        vulnerabilitiesStore.set(scanId, vulnRecords);

        return {
          scanId: codeScan.id,
          fileName: codeScan.fileName,
          securityScore: codeScan.securityScore,
          riskLevel: codeScan.riskLevel,
          vulnerabilityCount: codeScan.vulnerabilityCount,
          vulnerabilities: scanResult.vulnerabilities,
          language: input.language,
        };
      }),

    /**
     * Get scan results with vulnerabilities
     */
    getResults: publicProcedure
      .input(z.object({ scanId: z.number() }))
      .query(async ({ input }) => {
        const scan = scansStore.get(input.scanId);

        if (!scan) {
          throw new Error("Scan not found");
        }

        const vulns = vulnerabilitiesStore.get(input.scanId) || [];

        return {
          scan,
          vulnerabilities: vulns,
        };
      }),

    /**
     * Get user's scan history
     */
    history: publicProcedure.query(async ({ ctx }) => {
      const userScans = Array.from(scansStore.values()).filter(
        scan => scan.userId === (ctx.user?.id || 1)
      );
      return userScans;
    }),

    /**
     * Generate AI explanation for a vulnerability (RAG)
     */
    explainVulnerability: publicProcedure
      .input(
        z.object({
          type: z.string(),
          codeSnippet: z.string().optional(),
          description: z.string().optional(),
          language: z.enum(LANGUAGES),
        })
      )
      .mutation(async ({ input }) => {
        const builtIn =
          input.description ?? "No explanation available for this finding.";
        try {
          const question =
            `Explain the "${input.type}" vulnerability in this ${input.language} code: what the risk is, why this pattern is dangerous, and how to fix it.` +
            (input.description ? `\n\nInitial finding: ${input.description}` : "") +
            (input.codeSnippet ? `\n\nCode:\n${input.codeSnippet}` : "");

          const r = await ragAnswer({
            searchQuery: `${input.type} ${input.language} ${(input.description ?? "").slice(0, 150)} vulnerability prevention`,
            question,
            language: input.language,
          });

          if (!r.found) {
            return { explanation: builtIn, sources: [], fallback: true };
          }
          return {
            explanation: r.explanation,
            sources: r.sources,
            fallback: false,
          };
        } catch (error: any) {
          console.error("Failed to generate explanation:", error);
          return { explanation: builtIn, sources: [], fallback: true };
        }
      }),

    /**
     * Generate remediation recommendations for a vulnerability (RAG)
     */
    generateRecommendations: publicProcedure
      .input(
        z.object({
          type: z.string(),
          codeSnippet: z.string(),
          recommendation: z.string(),
          language: z.enum(LANGUAGES),
        })
      )
      .mutation(async ({ input }) => {
        const builtIn = input.recommendation;
        try {
          const question =
            `Provide step-by-step remediation for the "${input.type}" vulnerability in this ${input.language} code.` +
            `\n\nVulnerable code:\n${input.codeSnippet}` +
            `\n\nInitial recommendation: ${input.recommendation}`;

          const r = await ragAnswer({
            // searchQuery: `${input.type} ${input.language} how to fix remediation`,
            searchQuery: `${input.type} ${input.language} ${input.recommendation.slice(0, 150)} how to fix remediation`,
            question,
            language: input.language,
            system:
              "You are a security expert. Provide practical, code-focused remediation advice. Follow the rules in the user message exactly.",
          });

          if (!r.found) {
            return { recommendations: builtIn, sources: [], fallback: true };
          }
          return {
            recommendations: r.explanation,
            sources: r.sources,
            fallback: false,
          };
        } catch (error: any) {
          console.error("Failed to generate recommendations:", error);
          return { recommendations: builtIn, sources: [], fallback: true };
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;