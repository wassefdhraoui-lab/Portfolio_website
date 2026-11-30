"use client";

import { useId, useState } from "react";

export function EmbeddedGame({ src, title }: { src: string; title: string }) {
  const [open, setOpen] = useState(false);
  const playerId = useId();

  return (
    <div className="embedded-game">
      <button
        className="game-toggle"
        type="button"
        aria-expanded={open}
        aria-controls={playerId}
        onClick={() => setOpen(!open)}
      >
        {open ? "Close embedded game" : "Play here"}
      </button>
      <div id={playerId} hidden={!open}>
        {open && <iframe src={src} title={`Play ${title}`} referrerPolicy="no-referrer" />}
      </div>
    </div>
  );
}
