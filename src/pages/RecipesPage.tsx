import React, { useState } from "react";
import { useGenerateRecipes } from "../hooks/useGenerateRecipes";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { Skeleton } from "../components/ui/Skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/Select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../components/ui/Accordion";
import { Spinner } from "../components/ui/Spinner";
import styles from "./RecipesPage.module.css";

const QUICK_CATEGORIES: Record<string, string[]> = {
  "Pantry Staples": ["Olive Oil", "Garlic", "Onion", "Rice", "Pasta", "Flour"],
  Proteins: ["Chicken Breast", "Eggs", "Tofu", "Ground Beef", "Canned Beans"],
  Vegetables: ["Tomatoes", "Spinach", "Bell Peppers", "Broccoli", "Potatoes"],
};

export default function RecipesPage() {
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [dietaryPreferences, setDietaryPreferences] = useState<string>("_empty");
  const [servings, setServings] = useState<string>("2");
  const [notice, setNotice] = useState<string | null>(null);

  const { mutate, data, isPending } = useGenerateRecipes({
    onError: (error) => {
      setNotice(error instanceof Error ? error.message : "Something went wrong.");
    },
  });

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

            {data.recipes.map((recipe) => (
              <div key={recipe.title} className={styles.recipeCard}>
                <div className={styles.recipeHeader}>
                  <h3 className={styles.recipeTitle}>{recipe.title}</h3>
                  <div className={styles.recipeMeta}>
                    <Badge variant="outline">{recipe.prepTime} prep</Badge>
                    <Badge variant="outline">{recipe.cookTime} cook</Badge>
                    <Badge variant="secondary">{recipe.difficulty}</Badge>
                    <Badge variant="outline">{recipe.servings} servings</Badge>
                  </div>
                </div>

                <p className={styles.recipeDesc}>{recipe.description}</p>

                <div className={styles.ingredientsBox}>
                  <h4 className={styles.boxTitle}>Ingredients</h4>
                  <ul className={styles.ingredientList}>
                    {recipe.ingredients.map((ing, i) => (
                      <li key={i} className={styles.ingredientRow}>
                        <span className={ing.inPantry ? styles.ingIconPantry : styles.ingIconBuy}>
                          {ing.inPantry ? "✓" : "🛒"}
                        </span>
                        <span className={styles.ingAmount}>{ing.amount}</span>
                        <span className={ing.inPantry ? styles.ingName : `${styles.ingName} ${styles.ingMissingText}`}>
                          {ing.name}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.instructionsBox}>
                  <Accordion type="single" collapsible>
                    <AccordionItem value="instructions">
                      <AccordionTrigger>View Step-by-Step Instructions</AccordionTrigger>
                      <AccordionContent>
                        <ol className={styles.instructionList}>
                          {recipe.instructions.map((step, i) => (
                            <li key={i} className={styles.instructionStep}>
                              <span className={styles.stepNum}>{i + 1}</span>
                              <span>{step}</span>
                            </li>
                          ))}
                        </ol>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>
                </div>

                {recipe.tips && (
                  <div className={styles.chefTip}>
                    <strong>Chef's tip:</strong> {recipe.tips}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
