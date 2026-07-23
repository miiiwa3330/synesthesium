"use client";

import { ReactNode } from "react";
import Image from "next/image";
import styles from "./Card.module.css";

export type CardData = {
  uid: number;
  id: string;
  file?: string;
  hex?: string;
  text?: string;
  name?: string;
};

type CardProps = {
  card: CardData;
  flipped: boolean;
  matched: boolean;
  onClick: (uid: number) => void;
  // false の場合、めくった直後（flipped）はまだ中身を見せず、
  // 揃った（matched）時にだけ中身を表示する。音を聴き分けるゲーム
  // （音階・リズム）のように、見た目で正解が分かってしまうと
  // ゲーム性が崩れるモード向け。既定は true（従来どおり即座に表示）。
  revealOnFlip?: boolean;
  // 裏面（伏せた状態）に表示するアイコン。既定は "?"
  frontIcon?: ReactNode;
};

export default function Card({
  card,
  flipped,
  matched,
  onClick,
  revealOnFlip = true,
  frontIcon = "?",
}: CardProps) {
  const isFaceUp = flipped || matched;
  const showContent = matched || (flipped && revealOnFlip);
  const label = card.name || card.text || "カード";

  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onClick(card.uid)}
      aria-label={showContent ? label : flipped ? "めくり中" : "裏向きのカード"}
    >
      <div className={`${styles.inner} ${isFaceUp ? styles.isFlipped : ""}`}>
        <div className={styles.front}>
          <span className={styles.questionMark}>{frontIcon}</span>
        </div>
        <div className={styles.back}>
          {showContent ? (
            <div className={styles.imageWrap}>
              {card.file && (
                <Image
                  src={`/images/${card.file}`}
                  alt={label}
                  fill
                  sizes="(max-width: 480px) 22vw, 120px"
                  className={styles.image}
                />
              )}
              {card.hex && (
                <div className={styles.colorBox} style={{ backgroundColor: card.hex }}></div>
              )}
              {card.text && (
                <div className={styles.textWrap}>
                  <span className={styles.textContent}>
                    {card.text}
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.listeningWrap} aria-hidden="true">
              <span className={styles.listeningWave}>
                <i />
                <i />
                <i />
              </span>
            </div>
          )}
          {matched && card.name && <span className={styles.name}>{card.name}</span>}
        </div>
      </div>
    </button>
  );
}
