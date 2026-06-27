import { useCallback, useRef, useState } from "react";

interface Props {
  onFileSelect: (file: File) => void;
  disabled?: boolean;
}

const AUDIO_ACCEPT = ".mp3,.wav,.m4a,.ogg,.flac,.aac,.wma,.webm,.opus,.mp4,.mkv";

export function FileDropzone({ onFileSelect, disabled }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (file && !disabled) onFileSelect(file);
    },
    [onFileSelect, disabled],
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => e.key === "Enter" && !disabled && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files[0]);
      }}
      className={`glass cursor-pointer rounded-2xl p-12 text-center transition-all ${
        dragOver ? "border-accent bg-accent/10" : "hover:border-white/20"
      } ${disabled ? "pointer-events-none opacity-50" : ""}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={AUDIO_ACCEPT}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-accent/20">
        <svg className="h-8 w-8 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
          />
        </svg>
      </div>
      <p className="text-lg font-medium">Arrastra un archivo de audio aquí</p>
      <p className="mt-2 text-sm text-white/50">o haz clic para seleccionar</p>
      <p className="mt-4 text-xs text-white/30">MP3, WAV, M4A, OGG, FLAC y más</p>
    </div>
  );
}
