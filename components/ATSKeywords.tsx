export function ATSKeywords({ keywords }: { keywords: string[] }) {
  if (!keywords.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {keywords.map(kw => (
        <span key={kw} className="px-2 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
          + {kw}
        </span>
      ))}
    </div>
  );
}
