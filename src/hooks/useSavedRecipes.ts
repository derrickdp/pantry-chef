import { useCallback, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "./useAuth";
import type { Recipe, SavedRecipe } from "../types";

interface SaveRecipeMeta {
  dietaryPreferences?: string;
}

export function useSavedRecipes() {
  const { user } = useAuth();
  const [savedRecipes, setSavedRecipes] = useState<SavedRecipe[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const listSavedRecipes = useCallback(async () => {
    if (!user) {
      setSavedRecipes([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    const { data, error: fetchError } = await supabase
      .from("saved_recipes")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError);
    } else {
      setSavedRecipes((data ?? []) as SavedRecipe[]);
    }
    setIsLoading(false);
  }, [user]);

  const saveRecipe = useCallback(
    async (recipe: Recipe, meta: SaveRecipeMeta = {}) => {
      if (!user) throw new Error("Must be signed in to save a recipe.");

      const tags = [meta.dietaryPreferences, recipe.difficulty].filter(
        (t): t is string => Boolean(t)
      );

      const { data, error: insertError } = await supabase
        .from("saved_recipes")
        .insert({
          user_id: user.id,
          title: recipe.title,
          description: recipe.description,
          prep_time: recipe.prepTime,
          cook_time: recipe.cookTime,
          servings: recipe.servings,
          difficulty: recipe.difficulty,
          ingredients: recipe.ingredients,
          instructions: recipe.instructions,
          tips: recipe.tips ?? null,
          tags,
          source: "ai_generated",
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const saved = data as SavedRecipe;
      setSavedRecipes((prev) => [saved, ...prev]);
      return saved;
    },
    [user]
  );

  const deleteSavedRecipe = useCallback(async (id: string) => {
    const { error: deleteError } = await supabase.from("saved_recipes").delete().eq("id", id);
    if (deleteError) throw deleteError;
    setSavedRecipes((prev) => prev.filter((r) => r.id !== id));
  }, []);

  return { savedRecipes, isLoading, error, listSavedRecipes, saveRecipe, deleteSavedRecipe };
}
