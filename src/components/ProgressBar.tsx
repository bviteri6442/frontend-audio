interface Props {
  label: string;
  progress: number;
  detail?: string | null;
}

export function ProgressBar({ label, progress, detail }: Props) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-white/70">{label}</span>
        <span className="font-mono text-accent">{progress}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent to-blue-400 transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
      {detail && <p className="text-xs text-white/40">{detail}</p>}
    </div>
  );
}
