import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useSavedRecipes } from "../hooks/useSavedRecipes";
import { savedRecipeToRecipe } from "../types";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Spinner } from "../components/ui/Spinner";
import { RecipeCard } from "../components/RecipeCard";
import styles from "./SavedRecipesPage.module.css";

export default function SavedRecipesPage() {
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const { savedRecipes, isLoading, listSavedRecipes, deleteSavedRecipe } = useSavedRecipes();
  const [search, setSearch] = useState("");
  const [activeTags, setActiveTags] = useState<Set<string>>(new Set());
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [signInError, setSignInError] = useState<string | null>(null);

  const handleSignIn = async () => {
    setSignInError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setSignInError(err instanceof Error ? err.message : "Failed to sign in.");
    }
  };

  useEffect(() => {
    if (user) listSavedRecipes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    savedRecipes.forEach((r) => r.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort();
  }, [savedRecipes]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return savedRecipes.filter((r) => {
      const matchesSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.ingredients.some((ing) => ing.name.toLowerCase().includes(q));
      const matchesTags = Array.from(activeTags).every((t) => r.tags.includes(t));
      return matchesSearch && matchesTags;
    });
  }, [savedRecipes, search, activeTags]);

  const toggleTag = (tag: string) => {
    setActiveTags((prev) => {
      const next = new Set(prev);
      if (next.has(tag)) next.delete(tag);
      else next.add(tag);
      return next;
    });
  };

  const handleRemove = async (id: string) => {
    setRemovingId(id);
    try {
      await deleteSavedRecipe(id);
    } finally {
      setRemovingId(null);
    }
  };

  if (!authLoading && !user) {
    return (
      <div className={styles.pageContainer}>
        <div className={styles.signedOutState}>
          <h2 className={styles.signedOutTitle}>Sign in to see your saved recipes</h2>
          <p className={styles.signedOutDesc}>
            Save any recipe from the <Link to="/recipes">recipe generator</Link> and it'll show up
            here, searchable any time you want to cook it again.
          </p>
          <Button size="lg" onClick={handleSignIn}>
            Sign in with Google
          </Button>
          {signInError && <p className={styles.signInError}>{signInError}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageContainer}>
      <div className={styles.listHeader}>
        <h2 className={styles.listTitle}>Your Saved Recipes</h2>
        <p className={styles.listDesc}>Search and filter the recipes you've saved.</p>
      </div>

      {(authLoading || isLoading) && savedRecipes.length === 0 ? (
        <div className={styles.loadingState}>
          <Spinner size="md" />
        </div>
      ) : (
        <>
          <div className={styles.filters}>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title or ingredient..."
              className={styles.searchInput}
            />
            {allTags.length > 0 && (
              <div className={styles.tagChips}>
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={activeTags.has(tag) ? styles.tagChipActive : styles.tagChip}
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {savedRecipes.length === 0 ? (
            <div className={styles.emptyState}>
              <h3 className={styles.emptyTitle}>No saved recipes yet</h3>
              <p className={styles.emptyDesc}>
                Head to the <Link to="/recipes">recipe generator</Link> and hit Save on anything you
                like.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyDesc}>No saved recipes match your search or filters.</p>
            </div>
          ) : (
            <div className={styles.recipesList}>
              {filtered.map((saved) => (
                <RecipeCard
                  key={saved.id}
                  recipe={savedRecipeToRecipe(saved)}
                  actions={
                    <Button
                      variant="ghost"
                      disabled={removingId === saved.id}
                      onClick={() => handleRemove(saved.id)}
                    >
                      {removingId === saved.id ? <Spinner size="sm" /> : "Remove"}
                    </Button>
                  }
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
