"use client";

import { useRef, useState } from "react";
import { downloadFile, readJsonFile } from "@/lib/client/persistent-store";
import { Button } from "./ui";

interface FileActionsProps<T> {
  filename: string;
  data: T;
  /** Returns an error message when the file is not a valid assessment. */
  onLoad: (raw: unknown) => string | null;
  onReset: () => void;
}

/** Save/load the assessment as JSON so the consultant controls where client data lives. */
export function FileActions<T>({ filename, data, onLoad, onReset }: FileActionsProps<T>) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File | undefined): Promise<void> {
    if (!file) return;
    try {
      setError(onLoad(await readJsonFile(file)));
    } catch {
      setError("That file is not valid JSON.");
    }
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <Button variant="secondary" onClick={() => downloadFile(filename, JSON.stringify(data, null, 2))}>
        Save JSON
      </Button>
      <Button variant="secondary" onClick={() => input.current?.click()}>
        Load JSON
      </Button>
      <input
        ref={input}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      <Button variant="secondary" onClick={() => window.print()}>
        Print / PDF
      </Button>
      <Button
        variant="secondary"
        onClick={() => {
          if (window.confirm("Clear this assessment from this browser?")) onReset();
        }}
      >
        New
      </Button>
      {error && <span className="text-sm text-risk-critical">{error}</span>}
    </div>
  );
}
