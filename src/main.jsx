import React, { useState, useRef, useEffect, useEffectEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  Grid3x3,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Speech,
  X,
  Shuffle,
  Timer,
  CircleStop,
} from "lucide-react";
import "@fontsource-variable/dm-sans";
import "@fontsource/playfair-display/latin-700.css";
import "@fontsource/playfair-display/latin-700-italic.css";
import { numbers, key, start, draw, restore } from "./game";
import { PrintCards } from "./PrintCards.jsx";
import smorfia from "./smorfia.json";
import { prepareAnnouncement, stopAnnouncement } from "./announcer.js";
import clubLogo from "./assets/atletico-san-marco.jpg";
import Pine from "./Pine";
import PhotoCollage from "./PhotoCollage";
import Shardana from "./Shardana.jsx";
import Instructions from "./Instructions.jsx";
import "./style.css";

import { PrizeBar, CardDialog } from "./Cards.jsx";
import { results } from "./cards.js";

function ClubEmblem({ value, rolling }) {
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
        <div className="club-emblem">
          <img src={clubLogo} alt="Atletico San Marco Cabras" />
          {value && !rolling && <span className="draw-number">{value}</span>}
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
  const [intervalSeconds, setIntervalSeconds] = useState(45);
  const [automatic, setAutomatic] = useState(false);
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
    setAutomatic(false);
    stopAnnouncement();
    commit({ deck: game?.deck || [], count: 0, cards: newCards });
  }
  useEffect(() => {
    function sync(event) {
      if (event.key !== key) return;
      setAutomatic(false);
      setGame(restore(event.newValue));
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const autoDraw = useEffectEvent(() => {
    if (!done && !document.querySelector("dialog[open]")) extract(!active);
  });
  useEffect(() => {
    if (!automatic) return;
    if (done) {
      setAutomatic(false);
      return;
    }
    const timer = setInterval(autoDraw, intervalSeconds * 1000);
    return () => clearInterval(timer);
  }, [automatic, done, intervalSeconds]);

  function extract(fresh) {
    if (rolling || celebration?.length) return;
    if (done) {
      if (cards.length) dialog.current.showModal();
      else setup([]);
      return;
    }
    const next = fresh ? start(game) : draw(game);
    next.cards = cards;
    next.pending = results(cards, next.deck.slice(0, next.count)).some(
      (a) => a.turn === next.count,
    );
    const announce =
      audio &&
      prepareAnnouncement(next.deck[next.count - 1], {
        draw: true,
        prize: next.pending,
      });
    setRolling(true);
    save(next);
    setTimeout(
      () => {
        setGame(next);
        setRolling(false);
        if (announce) announce();
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 50 : 1100,
    );
  }
  return (
    <>
      <Pine />
      <PhotoCollage audio={audio} />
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
            <ClubEmblem rolling={rolling} value={latest} />
            <div className="status" role="status">
              {rolling ? (
                "Estrazione in corso…"
              ) : latest ? (
                <button
                  className="smorfia"
                  disabled={!audio}
                  aria-label={`Riascolta il ${latest}. ${smorfia[latest].join(" ")}`}
                  onClick={() => prepareAnnouncement(latest)()}
                >
                  <span>
                    {smorfia[latest][0]}{" "}
                    {audio && <Speech aria-hidden="true" />}
                  </span>
                  {smorfia[latest][1] && <small>{smorfia[latest][1]}</small>}
                  {done && <small>Partita conclusa!</small>}
                </button>
              ) : (
                "Pronti a giocare?"
              )}
            </div>
            <button
              className="primary"
              disabled={rolling || automatic}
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
            <button
              className="auto-draw"
              disabled={!automatic && (rolling || done)}
              onClick={() => {
                setAutomatic(!automatic);
                if (!automatic) extract(!active);
              }}
            >
              {automatic ? <CircleStop /> : <Timer />}
              {automatic ? "Ferma estrazione" : "Estrazione automatica"}
            </button>
            <div className="draw-interval" role="group" aria-label="Intervallo di estrazione automatica">
              {[20, 30, 45].map((seconds) => (
                <button
                  key={seconds}
                  aria-label={`${seconds} secondi`}
                  aria-pressed={intervalSeconds === seconds}
                  onClick={() => setIntervalSeconds(seconds)}
                >
                  {seconds} s
                </button>
              ))}
            </div>
            <div className="controls">
              <button
                disabled={rolling}
                aria-pressed={audio}
                onClick={() => {
                  stopAnnouncement();
                  setAudio(!audio);
                }}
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
            <div className="board-numbers">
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
          Le estrazioni saranno azzerate.{" "}
          {!!cards.length && "Le cartelle, i nomi e i premi saranno rimossi. "}
          Se usi cartelle esterne, inizia senza generarne di nuove e controlla
          le vincite a mano.
        </p>
        <div className="row">
          <button onClick={() => dialog.current.close()}>Annulla</button>
          <button
            className="confirm"
            onClick={() => {
              dialog.current.close();
              setup([]);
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
