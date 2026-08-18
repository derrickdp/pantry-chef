import { useCallback, useState } from "react";
import type { RecipeResponse, GenerateRecipesInput } from "../types";

interface UseGenerateRecipesOptions {
  onError?: (error: unknown) => void;
}

// A small dependency-free stand-in for the React Query mutation hook used
// in the original prototype. Swap this out for `useMutation` from
// @tanstack/react-query if/when you add it — the call sites (`mutate`,
// `data`, `isPending`) already match its shape.
export function useGenerateRecipes(options: UseGenerateRecipesOptions = {}) {
  const [data, setData] = useState<RecipeResponse | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const mutate = useCallback(
    async (input: GenerateRecipesInput) => {
      setIsPending(true);
      setError(null);
      try {
        const res = await fetch("/.netlify/functions/generate-recipes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input),
        });

        const json = await res.json();

        if (!res.ok) {
          throw new Error(json?.error ?? "Failed to generate recipes.");
        }

        setData(json as RecipeResponse);
      } catch (err) {
        setError(err);
        options.onError?.(err);
      } finally {
        setIsPending(false);
      }
    },
    [options]
  );

  return { mutate, data, setData, isPending, error };
}
