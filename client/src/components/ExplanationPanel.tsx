import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Streamdown } from "streamdown";
import { trpc } from "@/lib/trpc";
import { Sources } from "@/components/Sources";
import type { Language } from "@shared/languages";

interface Vulnerability {
  type: string;
  severity: "Critical" | "High" | "Medium" | "Low";
  lineNumber: number;
  columnNumber: number;
  codeSnippet: string;
  description: string;
  recommendation: string;
}

interface ExplanationPanelProps {
  vulnerability: Vulnerability;
  language: Language;
}

export default function ExplanationPanel({ vulnerability, language }: ExplanationPanelProps) {
  const explainMutation = trpc.scan.explainVulnerability.useMutation();

  const handleExplain = () => {
    explainMutation.mutate({
      type: vulnerability.type,
      codeSnippet: vulnerability.codeSnippet,
      description: vulnerability.description,
      language,
    });
  };

  return (
    <Card className="border-slate-700 bg-slate-800/50">
      <CardHeader>
        <CardTitle className="text-white">
          {vulnerability.type} - Detailed Explanation
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-slate-900 rounded border border-slate-700 p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-2">Code Snippet:</h3>
            <pre className="text-slate-300 text-xs font-mono whitespace-pre-wrap break-words overflow-auto max-h-32">
              {vulnerability.codeSnippet}
            </pre>
          </div>

          <div className="bg-slate-900 rounded border border-slate-700 p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-2">Description:</h3>
            <p className="text-slate-300 text-sm">{vulnerability.description}</p>
          </div>

          {!explainMutation.data && !explainMutation.isPending && !explainMutation.isError && (
            <Button onClick={handleExplain}>Get AI explanation</Button>
          )}

          {explainMutation.isPending && (
            <div className="flex items-center py-4">
              <Spinner className="h-6 w-6 mr-2" />
              <span className="text-slate-400">Generating explanation...</span>
            </div>
          )}

          {explainMutation.isError && (
            <div className="bg-red-500/10 border border-red-500/30 rounded p-4 text-red-400 text-sm">
              AI is unavailable right now. Please try again in a minute.
              <div className="mt-2">
                <Button variant="outline" onClick={handleExplain}>Try again</Button>
              </div>
            </div>
          )}

          {explainMutation.data && !explainMutation.data.fallback && (
            <div className="bg-slate-900 rounded border border-slate-700 p-4">
              <h3 className="text-sm font-semibold text-slate-300 mb-2">AI Explanation:</h3>
              <div className="text-slate-300 text-sm prose prose-invert max-w-none">
                <Streamdown>{explainMutation.data.explanation}</Streamdown>
              </div>
              <Sources sources={explainMutation.data.sources} />
            </div>
          )}

          {explainMutation.data?.fallback && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded p-4 text-amber-300 text-sm">
              No AI guidance available for this finding. The description above is the built-in explanation.
              <div className="mt-2">
                <Button variant="outline" onClick={handleExplain}>Try again</Button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-red-500/10 border border-red-500/30 rounded p-3">
              <h4 className="text-xs font-semibold text-red-400 mb-1">Severity</h4>
              <p className="text-sm text-red-300">{vulnerability.severity}</p>
            </div>
            <div className="bg-blue-500/10 border border-blue-500/30 rounded p-3">
              <h4 className="text-xs font-semibold text-blue-400 mb-1">Line Number</h4>
              <p className="text-sm text-blue-300">{vulnerability.lineNumber}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}