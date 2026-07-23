"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import styles from "./Header.module.css";
import { GAMES } from "@/lib/gameMeta";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const wasOpenRef = useRef(false);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => !prev);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  // 開いたら最初のリンクへ、閉じたらトリガーボタンへフォーカスを移す
  // （初回マウント時に閉じた状態から始まるため、実際に閉じた場合のみ戻す）
  useEffect(() => {
    if (menuOpen) {
      wasOpenRef.current = true;
      firstLinkRef.current?.focus();
    } else if (wasOpenRef.current) {
      wasOpenRef.current = false;
      burgerRef.current?.focus();
    }
  }, [menuOpen]);

  // Escapeキーでメニューを閉じる
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen, closeMenu]);

  // メニュー内でTabキーがループするようにする（フォーカストラップ）
  const handleMenuKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !menuRef.current) return;
    const focusable = menuRef.current.querySelectorAll<HTMLElement>("a[href]");
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo} onClick={closeMenu}>
          <span className={styles.logoIcon}>🃏</span>
          <span className={styles.logoText}>Synesthesium</span>
        </Link>

        {/* ハンバーガーボタン */}
        <button
          ref={burgerRef}
          className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ""}`}
          onClick={toggleMenu}
          aria-label={menuOpen ? "メニューを閉じる" : "メニューを開く"}
          aria-expanded={menuOpen}
        >
          <span className={styles.burgerLine} />
          <span className={styles.burgerLine} />
          <span className={styles.burgerLine} />
        </button>
      </div>

      {/* ドロップダウンメニュー */}
      {menuOpen && (
        <>
          <div className={styles.overlay} onClick={closeMenu} />
          <nav className={styles.menu} ref={menuRef} onKeyDown={handleMenuKeyDown}>
            <p className={styles.menuTitle}>ゲーム一覧</p>
            <ul className={styles.menuList}>
              {GAMES.map((game, i) => (
                <li key={game.slug}>
                  <Link
                    href={`/${game.slug}`}
                    className={styles.menuLink}
                    onClick={closeMenu}
                    ref={i === 0 ? firstLinkRef : undefined}
                  >
                    {game.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}
