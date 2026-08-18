export interface RecipeIngredient {
  name: string;
  amount: string;
  inPantry: boolean;
}

export interface Recipe {
  title: string;
  description: string;
  prepTime: string;
  cookTime: string;
  servings: number;
  difficulty: "Easy" | "Medium" | "Hard";
  ingredients: RecipeIngredient[];
  instructions: string[];
  tips?: string;
}

export interface RecipeResponse {
  recipes: Recipe[];
}

export interface GenerateRecipesInput {
  ingredients: string[];
  dietaryPreferences?: string;
  servings?: number;
}

export interface SavedRecipe {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  prep_time: string | null;
  cook_time: string | null;
  servings: number | null;
  difficulty: string | null;
  ingredients: RecipeIngredient[];
  instructions: string[];
  tips: string | null;
  tags: string[];
  source: string;
  created_at: string;
}

export function savedRecipeToRecipe(saved: SavedRecipe): Recipe {
  return {
    title: saved.title,
    description: saved.description ?? "",
    prepTime: saved.prep_time ?? "",
    cookTime: saved.cook_time ?? "",
    servings: saved.servings ?? 0,
    difficulty: (saved.difficulty as Recipe["difficulty"]) ?? "Easy",
    ingredients: saved.ingredients,
    instructions: saved.instructions,
    tips: saved.tips ?? undefined,
  };
}
