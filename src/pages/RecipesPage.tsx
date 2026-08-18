import React, { useEffect, useState } from "react";
import type { Recipe, RecipeResponse } from "../types";
import { useGenerateRecipes } from "../hooks/useGenerateRecipes";
import { useAuth } from "../hooks/useAuth";
import { useSavedRecipes } from "../hooks/useSavedRecipes";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Skeleton } from "../components/ui/Skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/Select";
import { Spinner } from "../components/ui/Spinner";
import { RecipeCard } from "../components/RecipeCard";
import styles from "./RecipesPage.module.css";

const QUICK_CATEGORIES: Record<string, string[]> = {
  "Pantry Staples": ["Olive Oil", "Garlic", "Onion", "Rice", "Pasta", "Flour"],
  Proteins: ["Chicken Breast", "Eggs", "Tofu", "Ground Beef", "Canned Beans"],
  Vegetables: ["Tomatoes", "Spinach", "Bell Peppers", "Broccoli", "Potatoes"],
};

const PENDING_SAVE_KEY = "pc_pending_save";

interface PendingSave {
  ingredients: string[];
  dietaryPreferences: string;
  servings: string;
  data: RecipeResponse;
  pendingSaveTitle: string;
}

export default function RecipesPage() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [dietaryPreferences, setDietaryPreferences] = useState<string>("_empty");
  const [servings, setServings] = useState<string>("2");
  const [notice, setNotice] = useState<string | null>(null);
  const [savedTitles, setSavedTitles] = useState<Set<string>>(new Set());
  const [savingTitle, setSavingTitle] = useState<string | null>(null);
  const [pendingResumeTitle, setPendingResumeTitle] = useState<string | null>(null);

  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const { saveRecipe } = useSavedRecipes();

  const { mutate, data, setData, isPending } = useGenerateRecipes({
    onError: (error) => {
      setNotice(error instanceof Error ? error.message : "Something went wrong.");
    },
  });

  // Resume state stashed before a Save-triggered Google redirect (see handleSave).
  useEffect(() => {
    const raw = sessionStorage.getItem(PENDING_SAVE_KEY);
    if (!raw) return;
    sessionStorage.removeItem(PENDING_SAVE_KEY);
    try {
      const pending = JSON.parse(raw) as PendingSave;
      setIngredients(pending.ingredients);
      setDietaryPreferences(pending.dietaryPreferences);
      setServings(pending.servings);
      setData(pending.data);
      setPendingResumeTitle(pending.pendingSaveTitle);
    } catch {
      // Malformed/expired stash — ignore.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Once auth resolves after a redirect, finish the save the user asked for.
  useEffect(() => {
    if (!pendingResumeTitle || authLoading) return;
    if (!user) {
      setPendingResumeTitle(null);
      return;
    }
    const recipe = data?.recipes.find((r) => r.title === pendingResumeTitle);
    if (!recipe) {
      setPendingResumeTitle(null);
      return;
    }
    setPendingResumeTitle(null);
    void handleSave(recipe);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingResumeTitle, authLoading, user, data]);

  const handleSave = async (recipe: Recipe) => {
    if (!user) {
      const pending: PendingSave = {
        ingredients,
        dietaryPreferences,
        servings,
        data: data!,
        pendingSaveTitle: recipe.title,
      };
      sessionStorage.setItem(PENDING_SAVE_KEY, JSON.stringify(pending));
      try {
        await signInWithGoogle();
      } catch (err) {
        sessionStorage.removeItem(PENDING_SAVE_KEY);
        setNotice(err instanceof Error ? err.message : "Failed to sign in.");
      }
      return;
    }

    setSavingTitle(recipe.title);
    try {
      await saveRecipe(recipe, {
        dietaryPreferences: dietaryPreferences !== "_empty" ? dietaryPreferences : undefined,
      });
      setSavedTitles((prev) => new Set(prev).add(recipe.title));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Failed to save recipe.");
    } finally {
      setSavingTitle(null);
    }
  };

  const handleAddIngredient = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const val = inputValue.trim();
    if (val && !ingredients.map((i) => i.toLowerCase()).includes(val.toLowerCase())) {
      setIngredients([...ingredients, val]);
    }
    setInputValue("");
  };

  const handleQuickAdd = (item: string) => {
    if (!ingredients.map((i) => i.toLowerCase()).includes(item.toLowerCase())) {
      setIngredients([...ingredients, item]);
    }
  };

  const removeIngredient = (itemToRemove: string) => {
    setIngredients(ingredients.filter((item) => item !== itemToRemove));
  };

  const handleGenerate = () => {
    if (ingredients.length === 0) {
      setNotice("Add at least one ingredient to generate recipes.");
      return;
    }
    setNotice(null);
    mutate({
      ingredients,
      dietaryPreferences: dietaryPreferences !== "_empty" ? dietaryPreferences : undefined,
      servings: servings ? parseInt(servings, 10) : undefined,
    });
  };

  return (
    <div className={styles.pageContainer}>
      <aside className={styles.sidebar}>
        <div className={styles.sidebarSection}>
          <h2 className={styles.sidebarTitle}>Your Pantry</h2>
          <p className={styles.sidebarDesc}>
            Add what you have on hand. The more accurate, the better the recipes.
          </p>

          <form onSubmit={handleAddIngredient} className={styles.inputGroup}>
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="e.g. Cherry tomatoes"
            />
            <Button type="submit" disabled={!inputValue.trim()}>
              Add
            </Button>
          </form>

          <div className={styles.activeIngredients}>
            {ingredients.length === 0 ? (
              <p className={styles.emptyPantryText}>No ingredients added yet.</p>
            ) : (
              ingredients.map((ing) => (
                <div key={ing} className={styles.chip}>
                  <span>{ing}</span>
                  <button
                    type="button"
                    onClick={() => removeIngredient(ing)}
                    aria-label={`Remove ${ing}`}
                    className={styles.chipRemove}
                  >
                    ×
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <h3 className={styles.subhead}>Quick Add</h3>
          <div className={styles.quickCategories}>
            {Object.entries(QUICK_CATEGORIES).map(([catName, items]) => (
              <div key={catName} className={styles.quickCategory}>
                <h4 className={styles.catLabel}>{catName}</h4>
                <div className={styles.quickList}>
                  {items.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleQuickAdd(item)}
                      className={styles.quickBtn}
                    >
                      + {item}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.sidebarSection}>
          <h3 className={styles.subhead}>Preferences (optional)</h3>
          <div className={styles.preferencesGroup}>
            <div className={styles.prefRow}>
              <label>Dietary need</label>
              <Select value={dietaryPreferences} onValueChange={setDietaryPreferences}>
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_empty">None</SelectItem>
                  <SelectItem value="Vegetarian">Vegetarian</SelectItem>
                  <SelectItem value="Vegan">Vegan</SelectItem>
                  <SelectItem value="Gluten-Free">Gluten-Free</SelectItem>
                  <SelectItem value="Dairy-Free">Dairy-Free</SelectItem>
                  <SelectItem value="Keto">Keto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className={styles.prefRow}>
              <label>Servings</label>
              <Input
                type="number"
                min="1"
                max="12"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
              />
            </div>
          </div>
        </div>

        {notice && <p className={styles.notice}>{notice}</p>}

        <div className={styles.actionSticky}>
          <Button
            size="lg"
            onClick={handleGenerate}
            disabled={ingredients.length === 0 || isPending}
            className={styles.generateBtn}
          >
            {isPending ? (
              <>
                <Spinner size="sm" /> Consulting AI chef...
              </>
            ) : (
              <>Generate Recipes</>
            )}
          </Button>
        </div>
      </aside>

      <main className={styles.mainContent}>
        {!data && !isPending && (
          <div className={styles.emptyState}>
            <h2 className={styles.emptyTitle}>What's for dinner?</h2>
            <p className={styles.emptyDesc}>
              Fill your pantry on the left, then generate to see three recipes built around exactly
              what you have.
            </p>
          </div>
        )}

        {isPending && (
          <div className={styles.recipesList}>
            <div className={styles.listHeader}>
              <div className={styles.loadingMessage}>
                <Spinner size="md" />
                <h2>Crafting your menu...</h2>
              </div>
              <p className={styles.listDesc}>Our AI chef is cooking up recipes.</p>
            </div>
            {[1, 2, 3].map((i) => (
              <div key={i} className={styles.recipeCardSkeleton}>
                <Skeleton className={styles.skelTitle} />
                <div className={styles.skelBadges}>
                  <Skeleton className={styles.skelBadge} />
                  <Skeleton className={styles.skelBadge} />
                  <Skeleton className={styles.skelBadge} />
                </div>
                <Skeleton className={styles.skelDesc} />
                <Skeleton className={styles.skelIng} />
                <Skeleton className={styles.skelIng} />
              </div>
            ))}
          </div>
        )}

        {data && !isPending && (
          <div className={styles.recipesList}>
            <div className={styles.listHeader}>
              <h2 className={styles.listTitle}>Your Custom Recipes</h2>
              <p className={styles.listDesc}>Three options tailored to your pantry.</p>
            </div>

            {data.recipes.map((recipe) => {
              const isSaved = savedTitles.has(recipe.title);
              const isSaving = savingTitle === recipe.title;
              return (
                <RecipeCard
                  key={recipe.title}
                  recipe={recipe}
                  actions={
                    <Button
                      variant={isSaved ? "outline" : "primary"}
                      disabled={isSaved || isSaving}
                      onClick={() => handleSave(recipe)}
                    >
                      {isSaving ? (
                        <>
                          <Spinner size="sm" /> Saving...
                        </>
                      ) : isSaved ? (
                        "Saved ✓"
                      ) : (
                        "Save"
                      )}
                    </Button>
                  }
                />
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
