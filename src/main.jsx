import React, { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Grid3x3,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Shuffle,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource/playfair-display/latin-700.css";
import "@fontsource/playfair-display/latin-700-italic.css";
import { numbers, key, start, draw, restore } from "./game";
import { PrintCards } from "./PrintCards.jsx";
import Pine from "./Pine";
import Shardana from "./Shardana.jsx";
import Instructions from "./Instructions.jsx";
import "./style.css";

import { PrizeBar, CardDialog } from "./Cards.jsx";
import { results } from "./cards.js";

let sound;
function chime(party = false) {
  if (!sound) return;
  (party
    ? [523, 659, 784, 1047, 784, 1047, 1318, 1568, 2093]
    : [659, 988, 1318]
  ).forEach((frequency, i) => {
    const tone = sound.createOscillator(),
      gain = sound.createGain();
    const time = sound.currentTime + i * 0.095;
    if (party) tone.type = "triangle";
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
  const cards = game?.cards || [];
  const active = drawn.length > 0;
  const awards = results(cards, drawn);
  const done = drawn.length === 90 || awards.some((a) => a.name === "Tombola");
  const celebration =
    game?.pending && awards.filter((a) => a.turn === drawn.length);
  function save(next) {
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setError(false);
    } catch {
      setError(true);
    }
  }
  function commit(next) {
    save(next);
    setGame(next);
  }
  function setup(newCards) {
    commit({ deck: game?.deck || [], count: 0, cards: newCards });
  }
  useEffect(() => {
    function sync(event) {
      if (event.key === key) setGame(restore(event.newValue));
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function extract(fresh) {
    if (rolling || celebration?.length) return;
    if (done) {
      setup(cards);
      return;
    }
    const next = fresh ? start(game) : draw(game);
    next.cards = cards;
    next.pending = results(cards, next.deck.slice(0, next.count)).some(
      (a) => a.turn === next.count,
    );
    if (audio && window.AudioContext) {
      try {
        sound ??= new AudioContext();
        sound.resume();
      } catch {}
    }
    setRolling(true);
    save(next);
    setTimeout(
      () => {
        setGame(next);
        setRolling(false);
        if (audio) chime(next.pending);
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 1100,
    );
  }
  return (
    <>
      <Pine />
      <PrintCards cards={cards} />
      <main>
        <div className="game-title">
          <h1>
            Tombola di <em>Natale</em>
          </h1>
          <Instructions rolling={rolling} />
        </div>
        {error && (
          <p>
            Salvataggio locale non disponibile. La partita potrebbe andare persa
            ricaricando la pagina.
          </p>
        )}
        <PrizeBar
          cards={cards}
          awards={awards}
          active={active}
          rolling={rolling}
          open={() => setModal("cards")}
        />
        <div className="layout">
          <section className="machine">
            <Ornament rolling={rolling} value={latest} />
            <div className="status" role="status">
              {rolling
                ? "Estrazione in corso…"
                : done
                  ? "Partita conclusa!"
                  : active
                    ? "Numero estratto"
                    : "Pronti a giocare?"}
              {latest && !rolling && <span className="sr"> {latest}</span>}
            </div>
            <button
              className="primary"
              disabled={rolling}
              onClick={() => extract(!active || done)}
            >
              {!active ? (
                <Play fill="currentColor" />
              ) : done ? (
                <RotateCcw />
              ) : (
                <Shuffle />
              )}
              {!active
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
              <button
                disabled={!active || rolling}
                onClick={() => dialog.current.showModal()}
              >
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
        </div>
      </main>
      <Shardana rolling={rolling} audio={audio} />
      {!!celebration?.length && (
        <CardDialog
          celebrate
          browse={() => setModal("cards")}
          drawn={drawn}
          cards={cards}
          awards={celebration}
          close={() => commit({ ...game, pending: false })}
        />
      )}
      {modal === "cards" && (
        <CardDialog
          cards={cards}
          awards={awards}
          drawn={drawn}
          update={setup}
          close={() => setModal("")}
        />
      )}
      <dialog ref={dialog} aria-labelledby="modal-heading">
        <div className="row">
          <h2 id="modal-heading">Ricominciare?</h2>
          <button aria-label="Chiudi" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        <p>
          Le estrazioni e i premi saranno azzerati. Potrai preparare le cartelle
          prima di iniziare di nuovo.
        </p>
        <div className="row">
          <button onClick={() => dialog.current.close()}>Annulla</button>
          <button
            className="confirm"
            onClick={() => {
              dialog.current.close();
              setup(cards);
            }}
          >
            Nuova partita
          </button>
        </div>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
