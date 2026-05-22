import type { Motion3dPreset } from "../types";

export function computeMotion3dPreset(
	preset: Motion3dPreset,
	intensity: number,
	tSec: number,
): { rx: number; ry: number; rs: number } {
	const i = Math.max(0, Math.min(1, intensity));
	switch (preset) {
		case "center-float":
			return {
				rx: Math.sin(tSec * 0.8) * 3 * i,
				ry: Math.sin(tSec * 0.55 + 0.8) * 2.5 * i,
				rs: 1 + Math.sin(tSec * 0.6) * 0.015 * i,
			};
		case "left-parallax":
			return {
				rx: Math.sin(tSec * 0.4) * 2 * i,
				ry: -(6 + Math.sin(tSec * 0.3) * 1.5) * i,
				rs: 1,
			};
		case "right-parallax":
			return {
				rx: Math.sin(tSec * 0.4) * 2 * i,
				ry: (6 + Math.sin(tSec * 0.3) * 1.5) * i,
				rs: 1,
			};
		case "top-tilt":
			return {
				rx: (7 + Math.sin(tSec * 0.35) * 1.5) * i,
				ry: Math.sin(tSec * 0.45) * 2 * i,
				rs: 1,
			};
		case "bottom-depth":
			return {
				rx: -(7 + Math.sin(tSec * 0.35) * 1.5) * i,
				ry: Math.sin(tSec * 0.45) * 2 * i,
				rs: 1,
			};
		case "dynamic-follow":
			return {
				rx: Math.sin(tSec * 1.1) * 5 * i,
				ry: Math.cos(tSec * 0.9 + 0.5) * 5 * i,
				rs: 1 + Math.abs(Math.sin(tSec * 0.7)) * 0.02 * i,
			};
		case "orbit":
			return {
				rx: Math.sin(tSec * 0.5) * 7 * i,
				ry: Math.cos(tSec * 0.5) * 7 * i,
				rs: 1,
			};
		case "depth-pulse":
			return {
				rx: 0,
				ry: 0,
				rs: 1 + Math.sin(tSec * 1.8) * 0.05 * i,
			};
		case "auto-drift":
			return {
				rx: Math.sin(tSec * 0.3 + 1.0) * 4 * i,
				ry: Math.sin(tSec * 0.45 + 2.1) * 5 * i,
				rs: 1 + Math.sin(tSec * 0.25) * 0.01 * i,
			};
		default:
			return { rx: 0, ry: 0, rs: 1 };
	}
}
