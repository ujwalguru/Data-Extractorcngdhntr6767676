import { MagnifyingGlassPlus, X } from "@phosphor-icons/react";

export interface CinematicPreset {
        id: string;
        label: string;
        scale: number;
        rotateX: number;
        rotateY: number;
        translateY: number;
}

export const CINEMATIC_PRESETS: CinematicPreset[] = [
        { id: "depth",    label: "Depth",      scale: 1.6, rotateX: -8,  rotateY: 0,   translateY: 0   },
        { id: "parallax", label: "Parallax →",  scale: 1.3, rotateX: 0,   rotateY: 20,  translateY: 0   },
        { id: "tilt-up",  label: "Tilt Up",     scale: 1.5, rotateX: -12, rotateY: 0,   translateY: 0   },
        { id: "float",    label: "Float",        scale: 1.2, rotateX: 0,   rotateY: 0,   translateY: -10 },
        { id: "orbit",    label: "Orbit",        scale: 1.4, rotateX: 0,   rotateY: 360, translateY: 0   },
];

export interface CinematicZoomState {
        scale: number;
        preset: string | null;
        rotateX: number;
        rotateY: number;
        translateY: number;
}

export function getDefaultCinematicState(): CinematicZoomState {
        return { scale: 1, preset: null, rotateX: 0, rotateY: 0, translateY: 0 };
}

export function buildCinematicTransform(state: CinematicZoomState): string {
        if (
                state.scale === 1 &&
                state.rotateX === 0 &&
                state.rotateY === 0 &&
                state.translateY === 0
        ) {
                return "none";
        }
        return `perspective(800px) rotateX(${state.rotateX}deg) rotateY(${state.rotateY}deg) translateY(${state.translateY}px) scale(${state.scale})`;
}

interface CinematicZoomPanelProps {
        state: CinematicZoomState;
        onChange: (next: CinematicZoomState) => void;
}

export default function CinematicZoomPanel({ state, onChange }: CinematicZoomPanelProps) {
        const handleScale = (e: React.ChangeEvent<HTMLInputElement>) => {
                const scale = parseFloat(e.target.value);
                onChange({ ...state, scale, preset: null, rotateX: 0, rotateY: 0, translateY: 0 });
        };

        const handlePreset = (preset: CinematicPreset) => {
                if (state.preset === preset.id) {
                        onChange(getDefaultCinematicState());
                } else {
                        onChange({
                                scale: preset.scale,
                                preset: preset.id,
                                rotateX: preset.rotateX,
                                rotateY: preset.rotateY,
                                translateY: preset.translateY,
                        });
                }
        };

        const handleReset = () => onChange(getDefaultCinematicState());

        const isActive = state.scale !== 1 || state.rotateX !== 0 || state.rotateY !== 0 || state.translateY !== 0;

        return (
                <div className="flex flex-col gap-4 p-4 select-none">
                        <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                        <MagnifyingGlassPlus className="w-4 h-4 text-blue-400" />
                                        <span className="font-semibold text-blue-200 text-sm">Cinematic Zoom</span>
                                </div>
                                {isActive && (
                                        <button
                                                onClick={handleReset}
                                                className="flex items-center gap-1 px-2 py-1 rounded text-muted-foreground hover:bg-foreground/10 hover:text-foreground transition-colors text-[11px]"
                                        >
                                                <X className="w-3 h-3" />
                                                Reset
                                        </button>
                                )}
                        </div>

                        {/* Zoom Level Slider */}
                        <div>
                                <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
                                                Zoom Level
                                        </span>
                                        <span className="text-[11px] text-blue-300 font-mono">{state.scale.toFixed(1)}×</span>
                                </div>
                                <input
                                        type="range"
                                        min={1}
                                        max={3}
                                        step={0.1}
                                        value={state.scale}
                                        onChange={handleScale}
                                        className="w-full h-1.5 appearance-none rounded-full bg-blue-950 accent-blue-400 cursor-pointer"
                                />
                                <div className="flex justify-between mt-1">
                                        <span className="text-[10px] text-muted-foreground/50">1×</span>
                                        <span className="text-[10px] text-muted-foreground/50">3×</span>
                                </div>
                        </div>

                        {/* Cinematic Presets */}
                        <div>
                                <p className="text-[11px] font-medium text-muted-foreground mb-2 uppercase tracking-wide">
                                        Cinematic Presets
                                </p>
                                <div className="grid grid-cols-3 gap-1.5">
                                        {CINEMATIC_PRESETS.map((preset) => {
                                                const active = state.preset === preset.id;
                                                return (
                                                        <button
                                                                key={preset.id}
                                                                onClick={() => handlePreset(preset)}
                                                                className={[
                                                                        "flex flex-col items-center justify-center px-2 py-2.5 rounded border text-[11px] font-medium transition-all",
                                                                        active
                                                                                ? "bg-blue-900/60 border-blue-500 text-blue-200 shadow-[0_0_8px_rgba(59,130,246,0.3)]"
                                                                                : "bg-editor-bg border-border text-muted-foreground hover:border-blue-700 hover:text-blue-300",
                                                                ].join(" ")}
                                                        >
                                                                <span>{preset.label}</span>
                                                                <span className="text-[10px] opacity-60 mt-0.5">{preset.scale}×</span>
                                                        </button>
                                                );
                                        })}
                                </div>
                        </div>

                        {/* Transform preview */}
                        <div className="rounded-lg px-3 py-2.5 text-[11px] leading-relaxed border border-blue-950 bg-blue-950/20">
                                <p className="text-muted-foreground/60 font-mono break-all">
                                        {buildCinematicTransform(state) === "none"
                                                ? "No transform applied"
                                                : buildCinematicTransform(state)}
                                </p>
                        </div>

                        <p className="text-[11px] text-muted-foreground/50 leading-relaxed">
                                Zoom + 3D tilt animate together simultaneously with 0.8s ease-in-out.
                                Selecting a preset overrides the slider.
                        </p>
                </div>
        );
}
