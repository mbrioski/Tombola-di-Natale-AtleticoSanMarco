import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Grid3x3,
  History,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  ChevronRight,
  X,
  Shuffle,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource/playfair-display/latin-700.css";
import "@fontsource/playfair-display/latin-700-italic.css";
import { numbers, key, start, draw, restore } from "./game";
import Pine from "./Pine";
import "./style.css";

let sound;
function chime() {
  if (!sound) return;
  [659, 988, 1318].forEach((frequency, i) => {
    const tone = sound.createOscillator(),
      gain = sound.createGain();
    const time = sound.currentTime + i * 0.095;
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.8);
    tone.connect(gain).connect(sound.destination);
    tone.start(time);
    tone.stop(time + 0.81);
  });
}

function Ornament({ value, rolling }) {
  return (
    <div className="scene" aria-hidden="true">
      {Array.from({ length: 26 }, (_, i) => (
        <i
          key={i}
          style={{
            left:
              (i % 2 ? 80 : 20) + (i % 2 ? 1 : -1) * Math.sin(i * 9) * 13 + "%",
            top: 8 + ((i * 37) % 88) + "%",
            fontSize: i % 3 ? 9 + (i % 7) : 20 + (i % 10),
          }}
        >
          {i % 4 ? "✦" : "·"}
        </i>
      ))}
      <div className={"string " + (rolling ? "swing" : "")}>
        <div className="cap" />
        <div className="ball">
          <div className="face" key={value}>
            {value || "?"}
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  const [game, setGame] = useState(() => {
    try {
      return restore(localStorage.getItem(key));
    } catch {
      return null;
    }
  });
  const [rolling, setRolling] = useState(false);
  const [audio, setAudio] = useState(true);
  const [error, setError] = useState(false);
  const [modal, setModal] = useState("");
  const dialog = useRef(null);
  const drawn = game?.deck.slice(0, game.count) || [];
  const latest = drawn.at(-1);
  const done = drawn.length === 90;
  useEffect(() => {
    function sync(event) {
      if (event.key === key) setGame(restore(event.newValue));
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function extract(fresh) {
    if (rolling) return;
    const next = fresh ? start(game) : draw(game);
    if (audio && window.AudioContext) {
      try {
        sound ??= new AudioContext();
        sound.resume();
      } catch {}
    }
    setRolling(true);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setError(false);
    } catch {
      setError(true);
    }
    setTimeout(
      () => {
        setGame(next);
        setRolling(false);
        if (audio) chime();
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 1100,
    );
  }
  function open(type) {
    setModal(type);
    dialog.current.showModal();
  }
  return (
    <>
      <Pine />
      <main>
        <h1>
          Tombola di <em>Natale</em>
        </h1>
        {error && (
          <p>
            Salvataggio locale non disponibile. La partita potrebbe andare persa
            ricaricando la pagina.
          </p>
        )}
        <div className="layout">
          <section className="machine">
            <Ornament rolling={rolling} value={latest} />
            <div className="status" role="status">
              {rolling
                ? "Estrazione in corso…"
                : done
                  ? "Partita conclusa!"
                  : game
                    ? "Numero estratto"
                    : "Pronti a giocare?"}
              {latest && !rolling && <span className="sr"> {latest}</span>}
            </div>
            <button
              className="primary"
              disabled={rolling}
              onClick={() => extract(!game || done)}
            >
              {!game ? (
                <Play fill="currentColor" />
              ) : done ? (
                <RotateCcw />
              ) : (
                <Shuffle />
              )}
              {!game
                ? "Inizia partita"
                : done
                  ? "Nuova partita"
                  : "Estrai numero"}
            </button>
            <div className="controls">
              <button
                disabled={rolling}
                aria-pressed={audio}
                onClick={() => setAudio(!audio)}
              >
                {audio ? <Volume2 /> : <VolumeX />} Audio {audio ? "on" : "off"}
              </button>
              <button disabled={!game || rolling} onClick={() => open("reset")}>
                <RotateCcw /> Ricomincia
              </button>
            </div>
          </section>
          <section className="card board">
            <div className="row">
              <h2>
                <Grid3x3 />
                Tabellone
              </h2>
              <span className="count">{drawn.length} / 90 estratti</span>
            </div>
            <div className="grid">
              {numbers.map((n) => (
                <div
                  key={n}
                  className={
                    latest === n ? "current" : drawn.includes(n) ? "marked" : ""
                  }
                >
                  {n}
                  {drawn.includes(n) && <span className="sr"> estratto</span>}
                </div>
              ))}
            </div>
          </section>
          <section className="card recent">
            <h2>
              <History />
              Ultimi estratti
            </h2>
            <div className="list">
              {Array.from({ length: 8 }, (_, i) => (
                <span
                  key={i}
                  className={drawn.at(-1 - i) ? (i ? "marked" : "current") : ""}
                >
                  {drawn.at(-1 - i)}
                </span>
              ))}
            </div>
            <button disabled={!game} onClick={() => open("history")}>
              Vedi tutti <ChevronRight />
            </button>
          </section>
        </div>
      </main>
      <dialog ref={dialog} aria-labelledby="modal-heading">
        <div className="row">
          <h2 id="modal-heading">
            {modal === "reset" ? "Ricominciare?" : "Numeri estratti"}
          </h2>
          <button aria-label="Chiudi" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        {modal === "reset" ? (
          <>
            <p>
              Perderai i numeri della partita in corso. Vuoi iniziarne una
              nuova?
            </p>
            <div className="row">
              <button onClick={() => dialog.current.close()}>Annulla</button>
              <button
                className="confirm"
                onClick={() => {
                  dialog.current.close();
                  extract(true);
                }}
              >
                Nuova partita
              </button>
            </div>
          </>
        ) : (
          <>
            <p>Dal primo all’ultimo estratto</p>
            <div className="list">
              {drawn.map((n) => (
                <span className={n === latest ? "current" : "marked"} key={n}>
                  {n}
                </span>
              ))}
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
