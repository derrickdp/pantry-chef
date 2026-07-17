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
