import React, { useEffect, useRef, useState } from "react";
import anthem from "./assets/inno-san-marco.mp3";
import { X } from "lucide-react";
import "./collage.css";

const photos = [
  ["gruppo", "Foto di gruppo al San Marco", -7, 1.6],
  ["staff", "Lo staff sul campo", 8, 1],
  ["giocatori", "Due giocatori in campo", -4, 0.4],
  ["squadra", "La squadra in rosso", 3, 0],
  ["tribuna", "Il gruppo in tribuna", 3, 1.9],
  ["selfie", "Selfie dello staff", 6, 1.3],
  ["campo", "I bambini sul campo", 4, 0.8],
  ["stadio", "A bordo campo allo stadio", -5, 0.2],
  ["festa", "Festa al San Marco", -3, 0.1],
].map(([name, label, tilt, delay]) => ({
  src: new URL(`./assets/collage/${name}.jpg`, import.meta.url).href,
  label, tilt, delay,
}));

export default function PhotoCollage({ audio }) {
  const dialog = useRef(null);
  const [selected, setSelected] = useState(null);

  const skipped = useRef(false);
  const gallery = useRef(null);
  const landed = useRef(0);
  const player = useRef(null);
  const [finished, setFinished] = useState(false);
  const [playing, setPlaying] = useState(false);
  const blocked = useRef(false);

  function playAnthem() {
    player.current.play().catch((error) => {
      blocked.current = error.name === "NotAllowedError";
    });
  }

  const soundButton = audio && !finished && (
    <button
      className="anthem"
      onClick={(event) => {
        event.stopPropagation();
        if (playing) player.current.pause();
        else playAnthem();
      }}
    >
      {playing ? "Silenzia inno" : "Ascolta inno"}
    </button>
  );

  useEffect(() => {
    const music = player.current;
    playAnthem();
    function skip(event) {
      if (gallery.current.open || event.target.closest?.(".anthem") || event.key === "Tab") return;
      if (
        blocked.current && !music.muted &&
        !event.target.closest?.("button, a, input, select, textarea, dialog") &&
        (event.type === "click" || event.key === "Enter" || event.key === " ")
      ) {
        playAnthem();
        return;
      }
      skipped.current = true;
    }
    window.addEventListener("click", skip);
    window.addEventListener("keydown", skip);
    return () => {
      music.pause();
      window.removeEventListener("click", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  function onLanding(event) {
    if (event.animationName !== "photo-fall") return;
    if (++landed.current !== photos.length) return;
    if (skipped.current || document.querySelector("dialog[open]")) return;

    const album = gallery.current;
    album.showModal();
    const tiles = event.currentTarget.children;
    const frames = album.querySelectorAll("figure");
    const openMs = 550;
    const holdMs = 3000;
    const step = openMs + holdMs + 650;
    const returnAt = photos.length * step + 1400;
    const duration = returnAt + 2400;
    album.style.setProperty("--return-at", returnAt + "ms");
    album.style.setProperty("--return-duration", (duration - returnAt) + "ms");

    frames.forEach((frame, index) => {
      const tile = tiles[index].getBoundingClientRect();
      const rect = frame.getBoundingClientRect();
      const x = rect.x + rect.width / 2;
      const y = rect.y + rect.height / 2;
      const home = `translate(${tile.x + tile.width / 2 - x}px, ${tile.y + tile.height / 2 - y}px) scale(${Math.min(tile.width / rect.width, tile.height / rect.height)})`;
      const zoom = Math.min(innerWidth * 0.9 / rect.width, innerHeight * 0.82 / rect.height);
      const center = `translate(${innerWidth / 2 - x}px, ${innerHeight / 2 - y}px) scale(${zoom}) rotate(-1deg)`;
      const settled = `rotate(${photos[index].tilt}deg)`;
      const start = index * step;
      const motion = frame.animate([
        { offset: start / duration, transform: home, opacity: 0, easing: "ease-out" },
        { offset: (start + openMs) / duration, transform: center, opacity: 1 },
        { offset: (start + openMs + holdMs) / duration, transform: center, opacity: 1, easing: "ease-in-out" },
        { offset: (start + step) / duration, transform: settled, opacity: 1 },
        { offset: returnAt / duration, transform: settled, opacity: 1, easing: "ease-in-out" },
        { offset: 1, transform: home, opacity: 0 },
      ], duration);
      if (index === photos.length - 1) motion.onfinish = () => album.close();
    });
  }

  function openPhoto(photo) {
    setSelected(photo);
    dialog.current.showModal();
  }

  return (
    <>
      <audio
        ref={player}
        src={anthem}
        autoPlay
        muted={!audio}
        preload="auto"
        onEnded={() => setFinished(true)}
        onPlaying={() => {
          blocked.current = false;
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
      />
      {soundButton}
      <div className="photo-collage" onAnimationEnd={onLanding}>
        {photos.map((photo, index) => (
          <button
            key={photo.src}
            aria-label={`Ingrandisci foto: ${photo.label}`}
            aria-haspopup="dialog"
            onClick={() => openPhoto(photo)}
            style={{
              "--index": index,
              "--row": Math.floor(index / 2),
              "--tilt": `${photo.tilt}deg`,
              "--delay": `${photo.delay}s`,
            }}
          >
            <img src={photo.src} alt="" />
          </button>
        ))}
      </div>
      <dialog
        ref={gallery}
        className="photo-album"
        aria-label="Foto del San Marco"
        onClick={(event) => {
          if (audio && blocked.current && !event.target.closest("button")) playAnthem();
          else gallery.current.close();
        }}
        onClose={() => {
          gallery.current.getAnimations({ subtree: true }).forEach((a) => a.cancel());
        }}
      >
        {photos.map((photo) => (
          <figure key={photo.src}>
            <img src={photo.src} alt={photo.label} />
          </figure>
        ))}
        {soundButton}
        <button aria-label="Salta presentazione"><X /></button>
      </dialog>
      <dialog
        className="polaroid"
        ref={dialog}
        aria-label="Foto ingrandita"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current.close();
        }}
      >
        <figure>
          {selected && <img src={selected.src} alt={selected.label} />}
          <button aria-label="Chiudi foto" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </figure>
      </dialog>
    </>
  );
}
