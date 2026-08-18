import React from "react";
import type { Recipe } from "../types";
import { Badge } from "./ui/Badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/Accordion";
import styles from "./RecipeCard.module.css";

interface RecipeCardProps {
  recipe: Recipe;
  actions?: React.ReactNode;
}

export function RecipeCard({ recipe, actions }: RecipeCardProps) {
  return (
    <div className={styles.recipeCard}>
      <div className={styles.recipeHeader}>
        <div className={styles.recipeHeaderTop}>
          <h3 className={styles.recipeTitle}>{recipe.title}</h3>
          {actions && <div className={styles.recipeActions}>{actions}</div>}
        </div>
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
  );
}
