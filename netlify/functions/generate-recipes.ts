import type { Handler } from "@netlify/functions";
import Anthropic from "@anthropic-ai/sdk";

const SYSTEM_PROMPT = `You are a professional chef. The user will provide a list of ingredients they have, and optionally their dietary preferences and desired number of servings.
Your task is to generate exactly 3 recipe suggestions that use as many of the provided ingredients as possible.
You MUST return the output ONLY as a valid JSON object matching this schema:
{
  "recipes": [
    {
      "title": "Recipe Title",
      "description": "1-2 sentences describing the dish.",
      "prepTime": "15 min",
      "cookTime": "30 min",
      "servings": 2,
      "difficulty": "Easy", // Must be "Easy", "Medium", or "Hard"
      "ingredients": [
        { "name": "Ingredient name", "amount": "quantity", "inPantry": true }
      ],
      "instructions": ["Step 1", "Step 2"],
      "tips": "Chef's tip"
    }
  ]
}

Ensure "inPantry" is true ONLY if the ingredient closely matches what the user provided in their list.
Do not output any markdown formatting like \`\`\`json, just the raw JSON object.`;

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

interface RequestBody {
  ingredients?: unknown;
  dietaryPreferences?: unknown;
  servings?: unknown;
}

function jsonResponse(statusCode: number, body: unknown) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return jsonResponse(405, { error: "Method not allowed." });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return jsonResponse(503, {
      error: "AI features are not configured. Set ANTHROPIC_API_KEY in your environment.",
    });
  }

  let body: RequestBody;
  try {
    body = JSON.parse(event.body ?? "{}");
  } catch {
    return jsonResponse(400, { error: "Invalid JSON body." });
  }

  const ingredients = Array.isArray(body.ingredients)
    ? body.ingredients.filter((i): i is string => typeof i === "string" && i.trim().length > 0)
    : [];

  if (ingredients.length === 0) {
    return jsonResponse(400, { error: "Please provide at least one ingredient." });
  }

  const dietaryPreferences = typeof body.dietaryPreferences === "string" ? body.dietaryPreferences : undefined;
  const servingsNum = typeof body.servings === "number" ? body.servings : undefined;

  let userPrompt = `I have these ingredients: ${ingredients.join(", ")}.`;
  if (dietaryPreferences) userPrompt += ` Dietary preferences: ${dietaryPreferences}.`;
  if (servingsNum) userPrompt += ` Please make it for ${servingsNum} servings.`;

  try {
    const response = await anthropic.messages.create({
      model: "claude-sonnet-5",
      max_tokens: 4096,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: userPrompt }],
    });

    const textBlock = response.content.find((b) => b.type === "text");
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No valid text response from the AI.");
    }

    let rawText = textBlock.text.trim();
    if (rawText.startsWith("```json")) {
      rawText = rawText.replace(/^```json/, "").replace(/```$/, "");
    } else if (rawText.startsWith("```")) {
      rawText = rawText.replace(/^```/, "").replace(/```$/, "");
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(rawText.trim());
    } catch {
      throw new Error("Failed to parse the AI's response as JSON.");
    }

    return jsonResponse(200, parsed);
  } catch (err) {
    return jsonResponse(400, {
      error: err instanceof Error ? err.message : "Unknown error occurred.",
    });
  }
};
