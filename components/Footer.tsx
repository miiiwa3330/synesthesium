import Link from "next/link";
import styles from "./Footer.module.css";
import { GAMES } from "@/lib/gameMeta";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        {/* ── Brand ── */}
        <div className={styles.brand}>
          <span className={styles.brandIcon}>🃏</span>
          <span className={styles.brandName}>Synesthesium</span>
          <p className={styles.brandDesc}>
            インストール不要・登録不要。
            <br />
            ブラウザだけで楽しめる無料カードゲーム集。
          </p>
          <nav className={styles.socialLinks} aria-label="リンク">
            <a
              href="https://coffee.miiiwa.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="coffee"
              title="coffee"
              className={styles.socialLink}
            >
              <svg viewBox="2 1 64 64" width="20" height="20" aria-hidden="true" focusable="false">
                <g transform="translate(12.4 -1.5) scale(0.55)">
                  <g transform="translate(17.6 1.2)" fill="none" strokeWidth="8" strokeLinecap="butt">
                    <path d="M 2.60 19.00 C 2.21 17.63, 1.62 16.27, 0.96 14.90 C 0.29 13.53, -0.45 12.17, -1.10 10.80" stroke="#FF6400" />
                    <path d="M 0.76 52.50 C -0.49 49.98, -1.92 47.45, -2.62 44.92 C -3.31 42.40, -3.22 39.88, -2.40 37.35 C -1.58 34.83, -0.09 32.30, 1.11 29.77 C 2.32 27.25, 3.16 24.72, 3.10 22.20" stroke="currentColor" />
                  </g>
                  <g transform="translate(32.0 0)" fill="none" strokeWidth="8" strokeLinecap="butt">
                    <path d="M 2.60 19.00 C 2.21 17.63, 1.62 16.27, 0.96 14.90 C 0.29 13.53, -0.45 12.17, -1.10 10.80" stroke="#FF6400" />
                    <path d="M 0.76 52.50 C -0.49 49.98, -1.92 47.45, -2.62 44.92 C -3.31 42.40, -3.22 39.88, -2.40 37.35 C -1.58 34.83, -0.09 32.30, 1.11 29.77 C 2.32 27.25, 3.16 24.72, 3.10 22.20" stroke="currentColor" />
                  </g>
                  <g transform="translate(46.4 -1.2)" fill="none" strokeWidth="8" strokeLinecap="butt">
                    <path d="M 2.60 19.00 C 2.21 17.63, 1.62 16.27, 0.96 14.90 C 0.29 13.53, -0.45 12.17, -1.10 10.80" stroke="#FF6400" />
                    <path d="M 0.76 52.50 C -0.49 49.98, -1.92 47.45, -2.62 44.92 C -3.31 42.40, -3.22 39.88, -2.40 37.35 C -1.58 34.83, -0.09 32.30, 1.11 29.77 C 2.32 27.25, 3.16 24.72, 3.10 22.20" stroke="currentColor" />
                  </g>
                </g>
                <g transform="translate(34.5 32) scale(1.1) translate(-34.5 -32)" fill="none" stroke="currentColor" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
                  <path d="M14 32 H46 V44 C46 52 40 57 33 57 H27 C20 57 14 52 14 44 Z" />
                  <path d="M46 36 H49 C52.3 36 55 38.2 55 41.5 C55 44.8 52.3 47 49 47 H46" />
                </g>
              </svg>
            </a>
            <a
              href="https://x.com/miiiwa3330"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
              title="X"
              className={styles.socialLink}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false">
                <path
                  fill="currentColor"
                  d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
                />
              </svg>
            </a>
            <a
              href="https://miiiwa.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Miiiwa"
              title="Miiiwa"
              className={styles.socialLink}
            >
              <svg viewBox="0 0 512 512" width="20" height="20" aria-hidden="true" focusable="false">
                <g fill="#ff6400">
                  <rect x="112.88" y="71.68" width="65.05" height="65.05" />
                  <rect x="223.47" y="71.68" width="65.05" height="65.05" />
                  <rect x="334.06" y="71.68" width="65.05" height="65.05" />
                </g>
                <g fill="currentColor">
                  <rect x="115.41" y="181.55" width="59.99" height="258.77" />
                  <rect x="226" y="181.55" width="59.99" height="258.77" />
                  <rect x="336.59" y="181.55" width="59.99" height="258.77" />
                </g>
              </svg>
            </a>
          </nav>
        </div>

        {/* ── Game Links ── */}
        <div className={styles.linksSection}>
          <h3 className={styles.linksTitle}>ゲーム一覧</h3>
          <ul className={styles.linksList}>
            {GAMES.map((game) => (
              <li key={game.slug}>
                <Link href={`/${game.slug}`} className={styles.link}>
                  {game.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ── Copyright ── */}
      <div className={styles.bottom}>
        <p className={styles.copyright}>
          &copy; {currentYear} Synesthesium. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
