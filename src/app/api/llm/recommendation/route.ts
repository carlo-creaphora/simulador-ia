import { NextResponse } from "next/server";
import {
  buildRecommendationPrompt,
  createLocalRecommendationNarratives,
  type RecommendationNarrativeInput,
} from "@/lib/llm/recommendation-narrative";
import type { LlmRecommendationNarrative } from "@/lib/simulator/types";

export async function POST(request: Request) {
  const input = (await request.json()) as RecommendationNarrativeInput;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const model = process.env.ANTHROPIC_MODEL;

  if (!apiKey || !model) {
    return NextResponse.json(createLocalRecommendationNarratives(input));
  }

  try {
    const prompt = buildRecommendationPrompt(input);
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 2400,
        temperature: 0.25,
        system: prompt.system,
        messages: [{ role: "user", content: prompt.user }],
      }),
    });

    if (!response.ok) {
      return NextResponse.json(createLocalRecommendationNarratives(input), { status: 200 });
    }

    const payload = await response.json();
    const text = payload?.content?.find((item: { type?: string }) => item.type === "text")?.text;
    const parsed = JSON.parse(text);
    const generatedAt = Date.now();
    const narratives = Object.fromEntries(
      Object.entries(parsed.narratives ?? {}).map(([id, narrative]) => {
        const value = narrative as Omit<LlmRecommendationNarrative, "provider" | "generatedAt">;
        return [
          id,
          {
            ...value,
            provider: "anthropic",
            generatedAt,
          },
        ];
      }),
    );

    return NextResponse.json({ narratives });
  } catch {
    return NextResponse.json(createLocalRecommendationNarratives(input));
  }
}
