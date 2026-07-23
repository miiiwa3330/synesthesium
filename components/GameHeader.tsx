import Link from "next/link";
import React from "react";

export type GameHeaderProps = {
  matchesFound: number;
  totalPairs: number;
  elapsedMs: number;
  onQuit?: () => void;
  backLink?: string;
};

export default function GameHeader({
  matchesFound,
  totalPairs,
  elapsedMs,
  onQuit,
  backLink = "/",
}: GameHeaderProps) {
  return (
    <div className="game-header">
      <div className="game-header-inner">
        <div className="game-info">
          <span>
            そろえた: {matchesFound}/{totalPairs}
          </span>
          <span>タイム: {(elapsedMs / 1000).toFixed(1)}秒</span>
        </div>
        <div className="game-controls">
          {onQuit ? (
            <button onClick={onQuit} className="quit-button--header" style={{ textDecoration: "none" }}>
              やめる
            </button>
          ) : (
            <Link href={backLink} className="quit-button--header" style={{ textDecoration: "none" }}>
              やめる
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
