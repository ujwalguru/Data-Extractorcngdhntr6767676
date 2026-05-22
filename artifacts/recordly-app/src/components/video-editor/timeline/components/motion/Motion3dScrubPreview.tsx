import type { MotionRegion } from "@/components/video-editor/types";

interface Motion3dScrubPreviewProps {
	activeRegion: MotionRegion | null;
	hoverMs: number;
	offsetPx: number;
	direction: string;
	visible: boolean;
}

export default function Motion3dScrubPreview({
	visible,
	offsetPx,
	direction,
}: Motion3dScrubPreviewProps) {
	if (!visible) return null;

	return (
		<div
			className="absolute top-0 bottom-0 pointer-events-none z-10"
			style={
				direction === "rtl"
					? { right: `${offsetPx}px` }
					: { left: `${offsetPx}px` }
			}
		>
			<div className="h-full w-0.5 bg-white/30" />
		</div>
	);
}
