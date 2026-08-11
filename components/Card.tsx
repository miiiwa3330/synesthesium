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
  // 画像・色・テキストでは表せない中身（モールスの点と線など）を
  // ゲーム側から差し込むための描画内容。指定時は file/hex/text より優先する。
  content?: ReactNode;
  // ペアの「どちら側」のカードかを表す任意のラベル。
  // 例: 言語神経衰弱なら "ja" / "en"、モールス神経衰弱なら "morse" / "char"。
  // めくった時に鳴らす音をゲーム側で出し分けるために使う。
  side?: string;
  // 揃ったあとタップしても音が鳴らないカードは false にする。
  // （モールス神経衰弱の日本語側のように、片側だけ無音のゲーム向け）
  replayable?: boolean;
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
  // 揃ったあとでもタップで音を鳴らせるカードかどうか。
  // true のときはスピーカーの目印を出して、押せることを示す。
  replayable?: boolean;
};

export default function Card({
  card,
  flipped,
  matched,
  onClick,
  revealOnFlip = true,
  frontIcon = "?",
  replayable = false,
}: CardProps) {
  const isFaceUp = flipped || matched;
  const showContent = matched || (flipped && revealOnFlip);
  const label = card.name || card.text || "カード";
  const canReplay = matched && replayable;

  const ariaLabel = canReplay
    ? `${label}（もう一度聞く）`
    : showContent
      ? label
      : flipped
        ? "めくり中"
        : "裏向きのカード";

  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onClick(card.uid)}
      aria-label={ariaLabel}
    >
      <div className={`${styles.inner} ${isFaceUp ? styles.isFlipped : ""}`}>
        <div className={styles.front}>
          <span className={styles.questionMark}>{frontIcon}</span>
        </div>
        <div className={styles.back}>
          {showContent ? (
            <div className={styles.imageWrap}>
              {card.content}
              {!card.content && card.file && (
                <Image
                  src={`/images/${card.file}`}
                  alt={label}
                  fill
                  sizes="(max-width: 480px) 22vw, 120px"
                  className={styles.image}
                />
              )}
              {!card.content && card.hex && (
                <div className={styles.colorBox} style={{ backgroundColor: card.hex }}></div>
              )}
              {!card.content && card.text && (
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
          {canReplay && (
            <span className={styles.replayBadge} aria-hidden="true">
              🔊
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
