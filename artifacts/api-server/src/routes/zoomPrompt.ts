import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/zoom-prompt", async (req, res) => {
  const { prompt, durationMs } = req.body as { prompt?: string; durationMs?: number };

  if (!prompt || typeof prompt !== "string" || prompt.trim().length === 0) {
    res.status(400).json({ error: "prompt is required" });
    return;
  }

  if (!durationMs || typeof durationMs !== "number" || durationMs <= 0) {
    res.status(400).json({ error: "durationMs is required" });
    return;
  }

  const systemPrompt = `You are a video editor AI that creates zoom region plans for screen recordings.
Given a natural language prompt and total video duration, generate a list of zoom regions.
Each zoom region has: startMs, endMs, depth (1-6, where 1=1.25x, 2=1.5x, 3=1.8x, 4=2.2x, 5=3.5x, 6=5x), cx (0-1 horizontal focus), cy (0-1 vertical focus).
- Typical zoom region duration: 2000-5000ms
- Leave at least 500ms gaps between regions
- cx=0.5, cy=0.5 means center. Vary focus based on typical screen recording content (e.g. top-left for menus, center for main content)
- Depth 2 (1.5x) is subtle, depth 4 (2.2x) is dramatic
- Never exceed video duration
- Return ONLY valid JSON, no explanation. Format: {"zooms": [{"startMs": number, "endMs": number, "depth": number, "cx": number, "cy": number}]}`;

  const userMessage = `Video duration: ${durationMs}ms (${(durationMs / 1000).toFixed(1)}s)
Prompt: ${prompt.trim()}
Generate zoom regions for this prompt.`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5-mini",
      max_completion_tokens: 2048,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userMessage },
      ],
    });

    const content = response.choices[0]?.message?.content ?? "";
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      res.status(500).json({ error: "AI returned invalid response" });
      return;
    }

    const parsed = JSON.parse(jsonMatch[0]) as { zooms: { startMs: number; endMs: number; depth: number; cx: number; cy: number }[] };

    if (!Array.isArray(parsed.zooms)) {
      res.status(500).json({ error: "AI returned invalid zoom list" });
      return;
    }

    const validZooms = parsed.zooms
      .filter(
        (z) =>
          typeof z.startMs === "number" &&
          typeof z.endMs === "number" &&
          typeof z.depth === "number" &&
          typeof z.cx === "number" &&
          typeof z.cy === "number" &&
          z.startMs >= 0 &&
          z.endMs > z.startMs &&
          z.endMs <= durationMs &&
          z.depth >= 1 &&
          z.depth <= 6,
      )
      .map((z) => ({
        startMs: Math.round(z.startMs),
        endMs: Math.round(z.endMs),
        depth: Math.round(z.depth) as 1 | 2 | 3 | 4 | 5 | 6,
        cx: Math.max(0, Math.min(1, z.cx)),
        cy: Math.max(0, Math.min(1, z.cy)),
      }));

    res.json({ zooms: validZooms });
  } catch (err) {
    req.log.error({ err }, "zoom-prompt AI error");
    res.status(500).json({ error: "AI request failed" });
  }
});

export default router;
