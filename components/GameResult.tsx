import Link from "next/link";
import React from "react";

export type GameResultProps = {
  elapsedMs: number;
  onRetry: () => void;
  onQuit?: () => void;
  backLink?: string;
};

export default function GameResult({
  elapsedMs,
  onRetry,
  onQuit,
  backLink = "/",
}: GameResultProps) {
  return (
    <div className="result-overlay" role="dialog" aria-modal="true">
      <div className="result-card">
        <p className="result-eyebrow">CLEAR!</p>
        <h2 className="result-title">クリア！おめでとう！</h2>
        <p className="result-time">
          クリアタイム <strong>{(elapsedMs / 1000).toFixed(1)}</strong> 秒
        </p>
        <div className="result-buttons">
          <button type="button" className="start-button" onClick={onRetry}>
            Restart
          </button>
          {onQuit ? (
            <button onClick={onQuit} className="quit-button" style={{ display: "block", textAlign: "center", textDecoration: "none", width: "100%" }}>
              Quit
            </button>
          ) : (
            <Link href={backLink} className="quit-button" style={{ display: "block", textAlign: "center", textDecoration: "none" }}>
              Quit
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
