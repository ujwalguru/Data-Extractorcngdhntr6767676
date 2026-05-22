import { useState, useCallback } from "react";
import { Sparkle, X, MagicWand } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import type { ZoomDepth, ZoomFocus, ZoomRegion } from "./types";

interface ZoomPromptDialogProps {
  open: boolean;
  onClose: () => void;
  durationMs: number;
  onApplyZooms: (zooms: ZoomRegion[]) => void;
}

const EXAMPLE_PROMPTS = [
  "Zoom in whenever someone clicks a button",
  "Add 3 dramatic zooms spread evenly through the video",
  "Zoom into the top-left menu at the start, then center at the end",
  "Gentle zooms every 10 seconds",
  "Zoom in heavily at the beginning and end",
];

let nextId = Date.now();

export default function ZoomPromptDialog({ open, onClose, durationMs, onApplyZooms }: ZoomPromptDialogProps) {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ZoomRegion[] | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || loading) return;
    setLoading(true);
    setError(null);
    setPreview(null);

    try {
      const res = await fetch("/api/zoom-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: prompt.trim(), durationMs }),
      });

      if (!res.ok) {
        const data = await res.json() as { error?: string };
        throw new Error(data.error ?? "Request failed");
      }

      const data = await res.json() as { zooms: { startMs: number; endMs: number; depth: number; cx: number; cy: number }[] };

      const regions: ZoomRegion[] = data.zooms.map((z) => ({
        id: `zoom-ai-${nextId++}`,
        startMs: z.startMs,
        endMs: z.endMs,
        depth: z.depth as ZoomDepth,
        focus: { cx: z.cx, cy: z.cy } as ZoomFocus,
        mode: "manual" as const,
      }));

      setPreview(regions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [prompt, durationMs, loading]);

  const handleApply = useCallback(() => {
    if (!preview) return;
    onApplyZooms(preview);
    setPrompt("");
    setPreview(null);
    setError(null);
    onClose();
  }, [preview, onApplyZooms, onClose]);

  const handleClose = useCallback(() => {
    setPrompt("");
    setPreview(null);
    setError(null);
    onClose();
  }, [onClose]);

  const formatMs = (ms: number) => {
    const s = ms / 1000;
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return min > 0 ? `${min}:${sec.toFixed(1).padStart(4, "0")}` : `${sec.toFixed(1)}s`;
  };

  const DEPTH_LABELS: Record<number, string> = { 1: "1.25×", 2: "1.5×", 3: "1.8×", 4: "2.2×", 5: "3.5×", 6: "5×" };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl shadow-2xl"
        style={{ background: "hsl(var(--editor-dialog))", border: "1px solid rgba(255,255,255,0.08)" }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ background: "rgba(37,99,235,0.15)" }}>
              <Sparkle className="w-4 h-4 text-blue-400" weight="fill" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">AI Zoom Generator</h2>
              <p className="text-xs text-muted-foreground">Describe where to zoom and AI will place regions</p>
            </div>
          </div>
          <button onClick={handleClose} className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-foreground/5">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4">
          {/* Prompt input */}
          <div className="space-y-2">
            <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Your prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void handleGenerate(); }}
              placeholder="e.g. Zoom in on key moments, add dramatic zooms every 15 seconds…"
              rows={3}
              className="w-full resize-none rounded-xl px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)" }}
              disabled={loading}
            />
          </div>

          {/* Example prompts */}
          <div className="space-y-1.5">
            <p className="text-xs text-muted-foreground/60">Try an example:</p>
            <div className="flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setPrompt(ex)}
                  disabled={loading}
                  className="text-xs px-2.5 py-1 rounded-lg transition-colors hover:text-foreground disabled:opacity-40"
                  style={{ background: "rgba(37,99,235,0.08)", border: "1px solid rgba(37,99,235,0.2)", color: "rgba(147,197,253,0.8)" }}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-xl px-3.5 py-2.5 text-sm text-red-400" style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}>
              {error}
            </div>
          )}

          {/* Preview */}
          {preview && preview.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                {preview.length} zoom region{preview.length !== 1 ? "s" : ""} generated
              </p>
              <div className="space-y-1.5 max-h-44 overflow-y-auto custom-scrollbar">
                {preview.map((z, i) => (
                  <div
                    key={z.id}
                    className="flex items-center justify-between rounded-lg px-3 py-2 text-xs"
                    style={{ background: "rgba(37,99,235,0.07)", border: "1px solid rgba(37,99,235,0.15)" }}
                  >
                    <span className="text-muted-foreground font-mono">
                      {formatMs(z.startMs)} → {formatMs(z.endMs)}
                    </span>
                    <span className="font-semibold text-blue-400">{DEPTH_LABELS[z.depth] ?? `${z.depth}×`}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-5 pb-5 pt-2 gap-3">
          <Button variant="ghost" size="sm" onClick={handleClose} className="text-muted-foreground">
            Cancel
          </Button>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={() => void handleGenerate()}
              disabled={!prompt.trim() || loading}
              className="gap-2"
              style={{ background: "rgba(37,99,235,0.15)", border: "1px solid rgba(37,99,235,0.3)", color: "#93c5fd" }}
            >
              {loading ? (
                <>
                  <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>
                  Generating…
                </>
              ) : (
                <>
                  <Sparkle className="w-3.5 h-3.5" weight="fill" />
                  Generate
                </>
              )}
            </Button>
            {preview && preview.length > 0 && (
              <Button
                size="sm"
                onClick={handleApply}
                className="gap-2 bg-blue-600 hover:bg-blue-500 text-white"
              >
                <MagicWand className="w-3.5 h-3.5" />
                Apply {preview.length} Zoom{preview.length !== 1 ? "s" : ""}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
