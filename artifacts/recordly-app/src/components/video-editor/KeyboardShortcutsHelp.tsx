import { X, Gear as Settings2, Question as HelpCircle, Keyboard, MagnifyingGlass } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { useScopedT } from "@/contexts/I18nContext";
import { useShortcuts } from "@/contexts/ShortcutsContext";
import { FIXED_SHORTCUTS, formatBinding, SHORTCUT_ACTIONS, SHORTCUT_LABELS } from "@/lib/shortcuts";
import { formatShortcut } from "@/utils/platformUtils";

export function KeyboardShortcutsHelp() {
        const { shortcuts, isMac, openConfig } = useShortcuts();
        const t = useScopedT("editor");

        const [scrollLabels, setScrollLabels] = useState({
                pan: "Shift + Ctrl + Scroll",
                zoom: "Ctrl + Scroll",
        });

        useEffect(() => {
                Promise.all([
                        formatShortcut(["shift", "mod", "Scroll"]),
                        formatShortcut(["mod", "Scroll"]),
                ]).then(([pan, zoom]) => setScrollLabels({ pan, zoom }));
        }, []);

        return (
                <div className="relative group">
                        <HelpCircle className="w-4 h-4 text-muted-foreground/70 hover:text-[#2563EB] transition-colors cursor-help" />

                        <div className="absolute right-0 top-full mt-2 w-64 bg-editor-dialog border border-foreground/10 rounded-lg p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 shadow-xl z-50">
                                <div className="flex items-center justify-between mb-2">
                                        <span className="text-xs font-semibold text-foreground">
                                                {t("keyboardShortcuts.title")}
                                        </span>
                                        <button
                                                type="button"
                                                onClick={openConfig}
                                                title={t("keyboardShortcuts.customizeTooltip")}
                                                className="flex items-center gap-1 text-[10px] text-muted-foreground/70 hover:text-[#2563EB] transition-colors"
                                        >
                                                <Settings2 className="w-3 h-3" />
                                                {t("keyboardShortcuts.customize")}
                                        </button>
                                </div>

                                <div className="space-y-1.5 text-[10px]">
                                        {SHORTCUT_ACTIONS.map((action) => (
                                                <div key={action} className="flex items-center justify-between">
                                                        <span className="text-muted-foreground">{SHORTCUT_LABELS[action]}</span>
                                                        <kbd className="px-1 py-0.5 bg-foreground/5 border border-foreground/10 rounded text-[#2563EB] font-mono">
                                                                {formatBinding(shortcuts[action], isMac)}
                                                        </kbd>
                                                </div>
                                        ))}

                                        <div className="pt-1 border-t border-foreground/5 mt-1">
                                                <div className="flex items-center justify-between">
                                                        <span className="text-muted-foreground">
                                                                {t("keyboardShortcuts.panTimeline")}
                                                        </span>
                                                        <kbd className="px-1 py-0.5 bg-foreground/5 border border-foreground/10 rounded text-[#2563EB] font-mono">
                                                                {scrollLabels.pan}
                                                        </kbd>
                                                </div>
                                                <div className="flex items-center justify-between mt-1.5">
                                                        <span className="text-muted-foreground">
                                                                {t("keyboardShortcuts.zoomTimeline")}
                                                        </span>
                                                        <kbd className="px-1 py-0.5 bg-foreground/5 border border-foreground/10 rounded text-[#2563EB] font-mono">
                                                                {scrollLabels.zoom}
                                                        </kbd>
                                                </div>
                                                <div className="flex items-center justify-between mt-1.5">
                                                        <span className="text-muted-foreground">
                                                                {t("keyboardShortcuts.cycleAnnotations")}
                                                        </span>
                                                        <kbd className="px-1 py-0.5 bg-foreground/5 border border-foreground/10 rounded text-[#2563EB] font-mono">
                                                                {t("keyboardShortcuts.tab")}
                                                        </kbd>
                                                </div>
                                        </div>
                                </div>
                        </div>
                </div>
        );
}

interface ShortcutsHelpModalProps {
        open: boolean;
        onClose: () => void;
}

export function ShortcutsHelpModal({ open, onClose }: ShortcutsHelpModalProps) {
        const { shortcuts, isMac, openConfig } = useShortcuts();
        const [query, setQuery] = useState("");
        const searchRef = useRef<HTMLInputElement>(null);

        useEffect(() => {
                if (open) {
                        setQuery("");
                        setTimeout(() => searchRef.current?.focus(), 50);
                }
        }, [open]);

        useEffect(() => {
                if (!open) return;
                const handler = (e: KeyboardEvent) => {
                        if (e.key === "Escape") {
                                e.preventDefault();
                                onClose();
                        }
                };
                window.addEventListener("keydown", handler, { capture: true });
                return () => window.removeEventListener("keydown", handler, { capture: true });
        }, [open, onClose]);

        if (!open) return null;

        const configurableShortcuts = SHORTCUT_ACTIONS.map((action) => ({
                label: SHORTCUT_LABELS[action],
                display: formatBinding(shortcuts[action], isMac),
                configurable: true,
        }));

        const fixedEntries = FIXED_SHORTCUTS.map((s) => ({
                label: s.label,
                display: s.display,
                configurable: false,
        }));

        const allShortcuts = [...configurableShortcuts, ...fixedEntries];

        const filtered = query.trim()
                ? allShortcuts.filter(({ label, display }) =>
                        label.toLowerCase().includes(query.toLowerCase()) ||
                        display.toLowerCase().includes(query.toLowerCase()),
                  )
                : allShortcuts;

        return (
                <div
                        className="fixed inset-0 z-[9999] flex items-center justify-center"
                        onClick={onClose}
                >
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
                        <div
                                className="relative w-full max-w-md mx-4 bg-editor-dialog border border-foreground/10 rounded-2xl shadow-2xl overflow-hidden"
                                onClick={(e) => e.stopPropagation()}
                        >
                                {/* Header */}
                                <div className="flex items-center justify-between px-5 pt-5 pb-3">
                                        <div className="flex items-center gap-2.5">
                                                <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#2563EB]/15">
                                                        <Keyboard className="w-4 h-4 text-[#2563EB]" />
                                                </div>
                                                <div>
                                                        <h2 className="text-sm font-semibold text-foreground">Keyboard Shortcuts</h2>
                                                        <p className="text-[10px] text-muted-foreground">Press <kbd className="px-1 bg-foreground/5 border border-foreground/10 rounded font-mono">?</kbd> to toggle · <kbd className="px-1 bg-foreground/5 border border-foreground/10 rounded font-mono">Esc</kbd> to close</p>
                                                </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                                <button
                                                        type="button"
                                                        onClick={openConfig}
                                                        className="flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] text-muted-foreground hover:text-[#2563EB] hover:bg-[#2563EB]/10 rounded-lg transition-all"
                                                >
                                                        <Settings2 className="w-3 h-3" />
                                                        Customize
                                                </button>
                                                <button
                                                        type="button"
                                                        onClick={onClose}
                                                        className="flex items-center justify-center w-7 h-7 rounded-lg text-muted-foreground hover:text-foreground hover:bg-foreground/10 transition-all"
                                                >
                                                        <X className="w-4 h-4" />
                                                </button>
                                        </div>
                                </div>

                                {/* Search field */}
                                <div className="px-5 pb-3">
                                        <div className="relative flex items-center">
                                                <MagnifyingGlass className="absolute left-2.5 w-3.5 h-3.5 text-muted-foreground/50 pointer-events-none" />
                                                <input
                                                        ref={searchRef}
                                                        type="text"
                                                        value={query}
                                                        onChange={(e) => setQuery(e.target.value)}
                                                        placeholder="Search shortcuts…"
                                                        className="w-full h-8 pl-8 pr-8 text-xs bg-foreground/5 border border-foreground/10 rounded-lg text-foreground placeholder:text-muted-foreground/40 outline-none focus:border-[#2563EB]/40 focus:bg-[#2563EB]/5 transition-all"
                                                />
                                                {query && (
                                                        <button
                                                                type="button"
                                                                onClick={() => { setQuery(""); searchRef.current?.focus(); }}
                                                                className="absolute right-2.5 text-muted-foreground/50 hover:text-foreground transition-colors"
                                                        >
                                                                <X className="w-3 h-3" />
                                                        </button>
                                                )}
                                        </div>
                                </div>

                                {/* Shortcuts list */}
                                <div className="px-5 pb-5 max-h-72 overflow-y-auto space-y-0.5 scrollbar-thin">
                                        {filtered.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center py-8 gap-2 text-muted-foreground/40">
                                                        <MagnifyingGlass className="w-5 h-5" />
                                                        <span className="text-xs">No shortcuts match &ldquo;{query}&rdquo;</span>
                                                </div>
                                        ) : (
                                                filtered.map(({ label, display, configurable }) => (
                                                        <div
                                                                key={label}
                                                                className="flex items-center justify-between py-1.5 border-b border-foreground/5 last:border-0"
                                                        >
                                                                <span className="text-xs text-muted-foreground">{label}</span>
                                                                <div className="flex items-center gap-1.5">
                                                                        {configurable && (
                                                                                <span className="text-[9px] text-muted-foreground/40 italic">custom</span>
                                                                        )}
                                                                        <kbd className="px-1.5 py-0.5 bg-foreground/5 border border-foreground/10 rounded text-[11px] text-[#2563EB] font-mono min-w-[2rem] text-center">
                                                                                {display}
                                                                        </kbd>
                                                                </div>
                                                        </div>
                                                ))
                                        )}
                                </div>
                        </div>
                </div>
        );
}
