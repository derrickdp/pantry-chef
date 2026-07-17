import React from "react";
import styles from "./Select.module.css";

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
}

// A thin wrapper around a native <select>. Mirrors the shape of the
// Radix-style Select used in the original prototype (Select / SelectTrigger
// / SelectContent / SelectItem) so the page code above doesn't need to
// change, but keeps things dependency-free and fully accessible/native.
export function Select({ value, onValueChange, children }: SelectProps) {
  const items: { value: string; label: React.ReactNode }[] = [];

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement(child)) return;
    // child is SelectContent
    const contentChildren = (child.props as { children?: React.ReactNode }).children;
    React.Children.forEach(contentChildren, (item) => {
      if (!React.isValidElement(item)) return;
      const itemProps = item.props as { value: string; children: React.ReactNode };
      items.push({ value: itemProps.value, label: itemProps.children });
    });
  });

  return (
    <select
      className={styles.select}
      value={value}
      onChange={(e) => onValueChange(e.target.value)}
    >
      {items.map((item) => (
        <option key={item.value} value={item.value}>
          {typeof item.label === "string" ? item.label : item.value}
        </option>
      ))}
    </select>
  );
}

export function SelectTrigger({ children }: { children?: React.ReactNode }) {
  return <>{children}</>;
}
export function SelectValue({ placeholder }: { placeholder?: string }) {
  return <>{placeholder}</>;
}
export function SelectContent({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
export function SelectItem({ value, children }: { value: string; children: React.ReactNode }) {
  return <option value={value}>{children}</option>;
}
