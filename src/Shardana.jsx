import React, { useRef } from "react";
import { CirclePlay, ExternalLink, X } from "lucide-react";
import logo from "./assets/shardana-natale.png";
import presentation from "./assets/shardana-natale.mp4";
import "./shardana.css";

export default function Shardana({ rolling, audio }) {
  const dialog = useRef(null);
  const player = useRef(null);

  function showPresentation() {
    dialog.current.showModal();
    const video = player.current;
    video.muted = !audio;
    video.currentTime = 0;
    // I controlli restano disponibili se il browser blocca l’avvio automatico.
    video.play().catch(() => {});
  }

  return (
    <footer className="shardana">
      <button
        className="brand"
        aria-label="Guarda la presentazione di shardana.ai"
        aria-haspopup="dialog"
        disabled={rolling}
        onClick={showPresentation}
      >
        <img src={logo} width="46" height="46" alt="" />
        shardana.ai
        <CirclePlay />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="shardana-title"
        onClose={() => player.current.pause()}
      >
        <header className="row">
          <h2 id="shardana-title">shardana.ai</h2>
          <button
            aria-label="Chiudi presentazione"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </header>
        <video
          ref={player}
          src={presentation}
          preload="none"
          controls
          playsInline
          aria-label="Presentazione natalizia di shardana.ai e dei corsi aziendali con testi in italiano e musica strumentale"
        />
        <a
          href="https://www.shardana.ai/it/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Scopri di più su shardana.ai <ExternalLink size={17} />
        </a>
      </dialog>
    </footer>
  );
}
