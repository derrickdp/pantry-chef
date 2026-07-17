import React from "react";
import { Link, useLocation } from "react-router-dom";
import styles from "./SiteLayout.module.css";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={styles.brandIcon}
          >
            <path d="M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z"></path>
            <path d="M6 17h12"></path>
          </svg>
          <span>
            Pantry Chef <span className={styles.brandAuthor}>by Derrick D Patton</span>
          </span>
        </Link>
        <nav className={styles.nav}>
          <Link
            to="/recipes"
            className={location.pathname === "/recipes" ? styles.navActive : styles.navLink}
          >
            Start Cooking
          </Link>
        </nav>
      </header>
      <main>{children}</main>
      <footer className={styles.footer}>
        <p>© {new Date().getFullYear()} Pantry Chef. Turning everyday ingredients into extraordinary meals.</p>
        <p className={styles.footerText}>
          by{" "}
          <a
            href="https://linkedin.com/in/derrickdp"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
          >
            Derrick D Patton
          </a>{" "}
          of{" "}
          <a
            href="https://sitecraft-studio.com"
            target="_blank"
            rel="noopener noreferrer"
            className={styles.footerLink}
          >
            SiteCraft Studio, LLC
          </a>
        </p>
      </footer>
    </div>
  );
}
