export type Source = { id: number; source: string; heading: string; url: string };

export function Sources({ sources }: { sources?: Source[] }) {
  if (!sources || sources.length === 0) return null;

  return (
    <div className="mt-3 border-t border-slate-700 pt-3">
      <h4 className="text-xs font-semibold text-slate-400 mb-2">Sources</h4>
      <ul className="space-y-1">
        {sources.map((s) => (
          <li key={s.id} className="text-xs">
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sky-400 underline hover:text-sky-300 break-words"
            >
              [{s.id}] {s.source} › {s.heading}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}