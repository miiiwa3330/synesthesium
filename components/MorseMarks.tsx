import styles from "./MorseMarks.module.css";

// モールス符号（"." = 短点 / "-" = 長点）を点と線の図形として描く。
// 文字列そのままだと「.」と「-」の判別がカードサイズによっては難しいため、
// 大きさの違う図形にして視覚的に読み取れるようにしている。
export default function MorseMarks({ code }: { code: string }) {
  return (
    <span className={styles.wrap} aria-hidden="true">
      {[...code].map((symbol, index) => (
        <span
          key={index}
          className={symbol === "-" ? styles.dash : styles.dot}
        />
      ))}
    </span>
  );
}
