import Link from "next/link";
import React from "react";

export type GameHeaderProps = {
  matchesFound: number;
  totalPairs: number;
  elapsedMs: number;
  paused?: boolean;
  onTogglePause?: () => void;
  onQuit?: () => void;
  onRestart?: () => void;
  backLink?: string;
};

export default function GameHeader({
  matchesFound,
  totalPairs,
  elapsedMs,
  paused = false,
  onTogglePause,
  onQuit,
  onRestart,
  backLink = "/",
}: GameHeaderProps) {
  return (
    <div className="game-header">
      <div className="game-header-inner">
        <div className="game-info">
          <span aria-label={`そろえたペア ${matchesFound} / ${totalPairs}`}>
            {matchesFound}/{totalPairs}
          </span>
          <span aria-label={`経過時間 ${(elapsedMs / 1000).toFixed(1)}秒`}>
            <span className="game-info-label">TIME</span>
            <span className="game-info-value">{(elapsedMs / 1000).toFixed(1)}s</span>
          </span>
        </div>
        <div className="game-controls">
          {onTogglePause && (
            <button
              onClick={onTogglePause}
              className="stop-button--header"
              aria-pressed={paused}
            >
              {paused ? "RESUME" : "STOP"}
            </button>
          )}
          {onRestart && (
            <button onClick={onRestart} className="restart-button--header">
              Restart
            </button>
          )}
          {onQuit ? (
            <button onClick={onQuit} className="quit-button--header" style={{ textDecoration: "none" }}>
              Quit
            </button>
          ) : (
            <Link href={backLink} className="quit-button--header" style={{ textDecoration: "none" }}>
              Quit
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
