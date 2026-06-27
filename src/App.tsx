import { useState } from "react";
import { FileDropzone } from "./components/FileDropzone";
import { ProgressBar } from "./components/ProgressBar";
import { TranscriptionResult } from "./components/TranscriptionResult";
import { useTranscription } from "./hooks/useTranscription";

const LANGUAGES = [
  { value: "", label: "Detección automática" },
  { value: "es", label: "Español" },
  { value: "en", label: "Inglés" },
  { value: "fr", label: "Francés" },
  { value: "de", label: "Alemán" },
  { value: "it", label: "Italiano" },
  { value: "pt", label: "Portugués" },
  { value: "ca", label: "Catalán" },
];

export default function App() {
  const [language, setLanguage] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const transcription = useTranscription();

  const isBusy = transcription.phase === "uploading" || transcription.phase === "transcribing";

  const handleFile = (file: File) => {
    transcription.reset();
    setSelectedFile(file);
  };

  const handleTranscribe = () => {
    if (selectedFile) {
      transcription.transcribe(selectedFile, language || undefined);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    transcription.reset();
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-950/40 via-ink-950 to-ink-950">
      <header className="border-b border-white/5">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">LocalScribe</h1>
            <p className="text-sm text-white/50">Transcripción de audio a texto</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-6 py-10">
        {transcription.phase === "idle" && (
          <>
            <FileDropzone onFileSelect={handleFile} disabled={isBusy} />
            {selectedFile && (
              <div className="glass space-y-4 rounded-2xl p-6">
                <p className="font-medium text-emerald-400">Archivo: {selectedFile.name}</p>
                <div>
                  <label className="mb-2 block text-sm text-white/70">Idioma del audio</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-black/30 px-3 py-2 text-sm outline-none focus:border-accent"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang.value} value={lang.value}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleTranscribe}
                  className="w-full rounded-xl bg-accent py-3 font-medium transition hover:bg-accent-hover"
                >
                  Transcribir audio
                </button>
              </div>
            )}
          </>
        )}

        {(transcription.phase === "uploading" || transcription.phase === "transcribing") && (
          <div className="glass space-y-4 rounded-2xl p-6">
            <p className="font-medium">{transcription.filename}</p>
            <ProgressBar
              label={transcription.phase === "uploading" ? "Enviando audio" : "Transcribiendo"}
              progress={transcription.progress}
              detail={transcription.statusMessage}
            />
          </div>
        )}

        {transcription.phase === "complete" && transcription.result?.text && (
          <>
            <TranscriptionResult
              jobId={transcription.result.job_id}
              text={transcription.result.text ?? ""}
              segments={transcription.result.segments}
              language={transcription.result.language}
            />
            <button
              onClick={handleReset}
              className="w-full rounded-xl border border-white/10 py-3 text-sm text-white/70 transition hover:bg-white/5"
            >
              Transcribir otro archivo
            </button>
          </>
        )}

        {transcription.error && (
          <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {transcription.error}
          </div>
        )}
      </main>

      <footer className="border-t border-white/5 py-6 text-center text-xs text-white/30">
        El audio no se guarda. Se procesa y se elimina de inmediato.
      </footer>
    </div>
  );
}
