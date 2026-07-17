import React from "react";
import styles from "./Spinner.module.css";

export function Spinner({
  size = "md",
  className = "",
}: {
  size?: "sm" | "md";
  className?: string;
}) {
  return <span className={[styles.spinner, styles[size], className].join(" ")} />;
}
