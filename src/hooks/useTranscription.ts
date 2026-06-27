import { useCallback, useEffect, useRef, useState } from "react";
import {
  connectProgress,
  getJob,
  transcribeFile,
  type JobResult,
  type ProgressMessage,
} from "../api/client";

export type TranscribePhase = "idle" | "uploading" | "transcribing" | "complete" | "error";

export function useTranscription() {
  const [phase, setPhase] = useState<TranscribePhase>("idle");
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [result, setResult] = useState<JobResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filename, setFilename] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const cleanup = useCallback(() => {
    wsRef.current?.close();
    wsRef.current = null;
  }, []);

  useEffect(() => cleanup(), [cleanup]);

  const transcribe = useCallback(
    async (file: File, language?: string) => {
      cleanup();
      setPhase("uploading");
      setProgress(0);
      setStatusMessage("Enviando audio...");
      setResult(null);
      setError(null);
      setFilename(file.name);

      try {
        const { job_id } = await transcribeFile(file, language);
        setPhase("transcribing");
        setStatusMessage("Transcribiendo...");

        wsRef.current = connectProgress(
          job_id,
          (msg: ProgressMessage) => {
            setProgress(Math.round(msg.progress));
            if (msg.message) setStatusMessage(msg.message);
            if (msg.status === "completed" || msg.status === "failed") {
              getJob(job_id).then((job) => {
                setResult(job);
                setPhase(job.status === "completed" ? "complete" : "error");
                if (job.error) setError(job.error);
              });
            }
          },
        );
      } catch (err) {
        setPhase("error");
        setError(err instanceof Error ? err.message : "Error desconocido");
      }
    },
    [cleanup],
  );

  const reset = useCallback(() => {
    cleanup();
    setPhase("idle");
    setProgress(0);
    setStatusMessage(null);
    setResult(null);
    setError(null);
    setFilename(null);
  }, [cleanup]);

  return { phase, progress, statusMessage, result, error, filename, transcribe, reset };
}
