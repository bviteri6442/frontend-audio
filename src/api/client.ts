const API_BASE = import.meta.env.VITE_API_URL ?? "";
const WS_BASE = import.meta.env.VITE_WS_URL ?? API_BASE;

export type JobStatus = "pending" | "transcribing" | "completed" | "failed";

export interface TranscribeResponse {
  job_id: string;
  status: JobStatus;
}

export interface TranscriptSegment {
  start: number;
  end: number;
  text: string;
}

export interface JobResult {
  job_id: string;
  status: JobStatus;
  progress: number;
  language?: string;
  text?: string;
  segments?: TranscriptSegment[];
  error?: string;
}

export interface ProgressMessage {
  job_id: string;
  status: JobStatus;
  progress: number;
  message?: string;
  language?: string;
}

export async function transcribeFile(
  file: File,
  language?: string,
): Promise<TranscribeResponse> {
  const form = new FormData();
  form.append("file", file);
  if (language) form.append("language", language);

  const res = await fetch(`${API_BASE}/api/transcriptions`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.detail ?? "Error al transcribir");
  }
  return res.json();
}

export async function getJob(jobId: string): Promise<JobResult> {
  const res = await fetch(`${API_BASE}/api/transcriptions/${jobId}`);
  if (!res.ok) throw new Error("Trabajo no encontrado o expirado");
  return res.json();
}

export function connectProgress(
  jobId: string,
  onMessage: (msg: ProgressMessage) => void,
  onError?: (err: Event) => void,
): WebSocket {
  const wsUrl = buildWsUrl(jobId);
  const ws = new WebSocket(wsUrl);
  ws.onmessage = (event) => onMessage(JSON.parse(event.data) as ProgressMessage);
  ws.onerror = (event) => onError?.(event);
  return ws;
}

function buildWsUrl(jobId: string): string {
  if (WS_BASE.startsWith("ws://") || WS_BASE.startsWith("wss://")) {
    return `${WS_BASE.replace(/\/$/, "")}/ws/transcriptions/${jobId}`;
  }
  if (WS_BASE.startsWith("http://") || WS_BASE.startsWith("https://")) {
    const url = new URL(WS_BASE);
    url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
    return `${url.origin}/ws/transcriptions/${jobId}`;
  }
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const host = WS_BASE || window.location.host;
  return `${protocol}//${host}/ws/transcriptions/${jobId}`;
}

export function downloadUrl(jobId: string, format: "txt" | "srt"): string {
  return `${API_BASE}/api/transcriptions/${jobId}/download.${format}`;
}
