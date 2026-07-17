import React, { createContext, useContext, useState } from "react";
import styles from "./Accordion.module.css";

interface AccordionCtx {
  openValue: string | null;
  toggle: (value: string) => void;
}
const Ctx = createContext<AccordionCtx | null>(null);

export function Accordion({
  children,
  defaultOpen = null,
}: {
  type?: "single";
  collapsible?: boolean;
  defaultOpen?: string | null;
  children: React.ReactNode;
}) {
  const [openValue, setOpenValue] = useState<string | null>(defaultOpen);
  const toggle = (value: string) => setOpenValue((cur) => (cur === value ? null : value));
  return <Ctx.Provider value={{ openValue, toggle }}>{children}</Ctx.Provider>;
}

const ItemCtx = createContext<string>("");

export function AccordionItem({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <ItemCtx.Provider value={value}>
      <div className={styles.item}>{children}</div>
    </ItemCtx.Provider>
  );
}

export function AccordionTrigger({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ctx = useContext(Ctx)!;
  const value = useContext(ItemCtx);
  const open = ctx.openValue === value;
  return (
    <button
      type="button"
      className={[styles.trigger, className, open ? styles.open : ""].join(" ")}
      onClick={() => ctx.toggle(value)}
      aria-expanded={open}
    >
      {children}
      <span className={styles.chevron}>{open ? "\u2212" : "+"}</span>
    </button>
  );
}

export function AccordionContent({ children }: { children: React.ReactNode }) {
  const ctx = useContext(Ctx)!;
  const value = useContext(ItemCtx);
  const open = ctx.openValue === value;
  if (!open) return null;
  return <div className={styles.content}>{children}</div>;
}
