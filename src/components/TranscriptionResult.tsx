import { useMemo, useState } from "react";
import { downloadUrl } from "../api/client";

interface Segment {
  start: number;
  end: number;
  text: string;
}

interface Props {
  jobId: string;
  text: string;
  segments?: Segment[];
  language?: string;
}

function formatTimestamp(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return `[${minutes}:${secs.toString().padStart(2, "0")}]`;
}

export function TranscriptionResult({ jobId, text, segments, language }: Props) {
  const [copied, setCopied] = useState(false);

  const displayText = useMemo(() => {
    if (segments && segments.length > 0) {
      return segments
        .map((seg) => `${formatTimestamp(seg.start)} ${seg.text.trim()}`)
        .join("\n");
    }
    return text;
  }, [segments, text]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(displayText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass rounded-2xl p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">Transcripción</h2>
          {language && (
            <p className="text-sm text-white/50">
              Idioma detectado: <span className="font-mono uppercase">{language}</span>
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm transition hover:bg-white/10"
          >
            {copied ? "¡Copiado!" : "Copiar"}
          </button>
          <a
            href={downloadUrl(jobId, "txt")}
            download
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm transition hover:bg-white/10"
          >
            .txt
          </a>
          <a
            href={downloadUrl(jobId, "srt")}
            download
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm transition hover:bg-white/10"
          >
            .srt
          </a>
        </div>
      </div>
      <div className="max-h-[32rem] overflow-y-auto rounded-xl bg-black/30 p-4 font-mono text-sm leading-relaxed text-white/90 whitespace-pre-wrap">
        {segments && segments.length > 0
          ? segments.map((seg, i) => (
              <div key={i} className="py-0.5">
                <span className="text-accent">{formatTimestamp(seg.start)}</span>{" "}
                <span>{seg.text.trim()}</span>
              </div>
            ))
          : displayText}
      </div>
    </div>
  );
}
