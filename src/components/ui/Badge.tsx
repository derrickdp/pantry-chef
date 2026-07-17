import React from "react";
import styles from "./Badge.module.css";

type Variant = "solid" | "outline" | "secondary";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: Variant;
}

export function Badge({ variant = "solid", className = "", children, ...rest }: BadgeProps) {
  return (
    <span className={[styles.badge, styles[variant], className].join(" ")} {...rest}>
      {children}
    </span>
  );
}
