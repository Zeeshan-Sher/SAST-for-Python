import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Streamdown } from "streamdown";
import { trpc } from "@/lib/trpc";
import { CheckCircle } from "lucide-react";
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

interface RecommendationsPanelProps {
  vulnerability: Vulnerability;
  language: Language;
}

export default function RecommendationsPanel({ vulnerability, language }: RecommendationsPanelProps) {
  const recommendMutation = trpc.scan.generateRecommendations.useMutation();

  const handleGenerate = () => {
    recommendMutation.mutate({
      type: vulnerability.type,
      codeSnippet: vulnerability.codeSnippet,
      recommendation: vulnerability.recommendation,
      language,
    });
  };

  return (
    <Card className="border-slate-700 bg-slate-800/50">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-500" />
          Remediation Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="bg-slate-900 rounded border border-slate-700 p-4">
            <h3 className="text-sm font-semibold text-slate-300 mb-2">Vulnerable Code:</h3>
            <pre className="text-slate-300 text-xs font-mono whitespace-pre-wrap break-words overflow-auto max-h-32">
              {vulnerability.codeSnippet}
            </pre>
          </div>

          <div className="bg-blue-500/10 border border-blue-500/30 rounded p-4">
            <h3 className="text-sm font-semibold text-blue-400 mb-2">Quick Reference:</h3>
            <p className="text-slate-300 text-sm">{vulnerability.recommendation}</p>
          </div>

          {!recommendMutation.data && !recommendMutation.isPending && !recommendMutation.isError && (
            <Button onClick={handleGenerate}>Get AI recommendation</Button>
          )}

          {recommendMutation.isPending && (
            <div className="flex items-center py-4">
              <Spinner className="h-6 w-6 mr-2" />
              <span className="text-slate-400">Generating recommendations...</span>
            </div>
          )}

          {recommendMutation.isError && (
            <div className="bg-red-500/10 border border-red-500/30 rounded p-4 text-red-400 text-sm">
              AI is unavailable right now. Please try again in a minute.
              <div className="mt-2">
                <Button variant="outline" onClick={handleGenerate}>Try again</Button>
              </div>
            </div>
          )}

          {recommendMutation.data && !recommendMutation.data.fallback && (
            <div className="bg-green-500/10 border border-green-500/30 rounded p-4">
              <h3 className="text-sm font-semibold text-green-400 mb-3">How to Fix:</h3>
              <div className="text-slate-300 text-sm prose prose-invert max-w-none">
                <Streamdown>{recommendMutation.data.recommendations}</Streamdown>
              </div>
              <Sources sources={recommendMutation.data.sources} />
            </div>
          )}

          {recommendMutation.data?.fallback && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded p-4 text-amber-300 text-sm">
              No AI guidance available for this finding. The Quick Reference above is the built-in recommendation.
              <div className="mt-2">
                <Button variant="outline" onClick={handleGenerate}>Try again</Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}