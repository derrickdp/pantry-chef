import React from "react";
import { Link } from "react-router-dom";
import styles from "./LandingPage.module.css";

const STEPS = [
  {
    title: "Add your ingredients",
    body: "Glance at your fridge and pantry, then type in what's there — a couple of odds and ends or a fully stocked kitchen.",
  },
  {
    title: "Let the AI chef work",
    body: "It reads your ingredient list and any dietary preferences, then puts together three recipes built around what you already have.",
  },
  {
    title: "Cook and enjoy",
    body: "Follow clear, step-by-step instructions with a chef's tip on each recipe to help it come out right. Save your favorites to cook again later.",
  },
];

const FEATURES = [
  {
    title: "Built around what you have",
    body: "No endless scrolling through recipe blogs — recipes are generated to match your current ingredients.",
  },
  {
    title: "Dietary preferences respected",
    body: "Vegetarian, vegan, keto, gluten-free, dairy-free — tell it once per search and it adapts.",
  },
  {
    title: "Less food wasted",
    body: "Use up what's about to turn before it does. Better for your kitchen, better for your budget.",
  },
  {
    title: "Clear, no-fluff instructions",
    body: "Numbered steps and a practical tip — nothing to scroll past to get to the recipe.",
  },
  {
    title: "Save your favorites",
    body: "Sign in with Google and hit Save on any recipe — it's waiting for you next time, searchable by title or ingredient.",
  },
];

export default function LandingPage() {
  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>AI-powered meal planner</p>
        <h1 className={styles.heroTitle}>Turn your pantry into dinner.</h1>
        <p className={styles.heroSub}>
          Tell us what you've got sitting in the fridge and cupboard. We'll turn it into three real
          recipes, with steps you can actually follow.
        </p>
        <Link to="/recipes" className={styles.cta}>
          Start Cooking Now
        </Link>
      </section>

      <section className={styles.steps}>
        <h2 className={styles.sectionTitle}>How it works</h2>
        <div className={styles.stepGrid}>
          {STEPS.map((step, i) => (
            <div key={step.title} className={styles.stepCard}>
              <span className={styles.stepIndex}>{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.features}>
        <h2 className={styles.sectionTitle}>Why it helps</h2>
        <div className={styles.featureGrid}>
          {FEATURES.map((f) => (
            <div key={f.title} className={styles.featureCard}>
              <h3>{f.title}</h3>
              <p>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.footerCta}>
        <h2>What's for dinner?</h2>
        <p>Grab a few ingredients from your kitchen and let's get started.</p>
        <Link to="/recipes" className={styles.cta}>
          Start Cooking
        </Link>
      </section>
    </div>
  );
}
