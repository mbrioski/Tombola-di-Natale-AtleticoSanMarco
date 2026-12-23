import React, { useEffect, useRef, useState } from "react";
import { X, Ticket, Check } from "lucide-react";
import logo from "./assets/shardana-natale.png";
import { generate, sizes, prizes } from "./cards.js";
import "./cards.css";
import { PrintButton } from "./PrintCards.jsx";

export function PrizeBar({ cards, awards, active, rolling, open }) {
  if (active && !cards.length) return null;
  return (
    <section className="card prizebar">
      <div className="card-actions">
        <button disabled={rolling} onClick={open}>
          <Ticket />
          {cards.length
            ? "Vedi cartelle (" + cards.length + ")"
            : "Crea cartelle"}
        </button>
        {!!cards.length && <PrintButton disabled={rolling} />}
      </div>
      <div>
        {!!cards.length && prizes.map((name) => (
          <span
            key={name}
            className={awards.some((a) => a.name === name) ? "won" : ""}
          >
            {awards.some((a) => a.name === name) && <Check size={14} />}
            {name}
          </span>
        ))}
      </div>
    </section>
  );
}

function Sheet({ rows, drawn, prize }) {
  const last = drawn.at(-1);
  return (
    <div className="sheet">
      {rows.map((row, index) => {
        const winning = prize && (prize === "Tombola" || row.includes(last));
        return (
          <div key={index} className={winning ? "winning-row" : ""}>
            {row.map((n, col) => (
              <span
                key={col}
                className={n === last ? "last" : drawn.includes(n) ? "hit" : ""}
              >
                {n}
              </span>
            ))}
          </div>
        );
      })}
    </div>
  );
}

function Winners({ cards, award, drawn, celebrate }) {
  const atWin = drawn.slice(0, award.turn);
  return award.winners.map((id) => {
    const { owner, rows } = cards[id];
    const title = (
      <>
        <strong>{owner.trim() || "Cartella " + (id + 1)}</strong>
        {owner.trim() && <small>Cartella {id + 1}</small>}
      </>
    );
    const sheet = <Sheet rows={rows} drawn={atWin} prize={award.name} />;
    return celebrate ? (
      <div key={id}>
        {title}
        {sheet}
      </div>
    ) : (
      <details key={id}>
        <summary>{title} · Vedi cartella</summary>
        {sheet}
      </details>
    );
  });
}

export function CardDialog({
  cards,
  drawn,
  awards,
  update,
  close,
  celebrate,
  browse,
}) {
  const [query, setQuery] = useState("");
  const search = query.trim().toLowerCase();
  const matches = (owner, id) =>
    !search ||
    String(id + 1) === search ||
    owner.toLowerCase().includes(search);
  const titleId = celebrate ? "prizeTitle" : "ticketTitle";
  const dialog = useRef(null);
  const [size, setSize] = useState(cards.length || 24);
  const [confirm, setConfirm] = useState(false);
  const active = drawn.length > 0;
  useEffect(() => {
    dialog.current.showModal();
  }, []);
  function replace() {
    if (cards.length && !confirm) {
      setConfirm(true);
      return;
    }
    setQuery("");
    update(size ? generate(size) : []);
    if (!size) setSize(24);
    setConfirm(false);
  }
  return (
    <dialog
      className={celebrate ? "celebrate" : "tickets"}
      ref={dialog}
      onCancel={close}
      aria-labelledby={titleId}
    >
      {celebrate ? (
        <>
          <img src={logo} width="84" height="84" alt="Shardana.ai" />
          <h2 id={titleId}>{awards[0].name}!</h2>
          <div className="winners">
            <Winners cards={cards} award={awards[0]} drawn={drawn} celebrate />
          </div>
          <button className="browse" onClick={browse}>
            <Ticket /> Vedi tutte le cartelle
          </button>
          <button className="primary" onClick={close}>
            Continua
          </button>
        </>
      ) : (
        <>
          <header>
            <div className="row">
              <h2 id={titleId}>
                <Ticket /> {cards.length ? "Le cartelle" : "Crea cartelle"}
              </h2>
              {!!cards.length && <PrintButton />}
              <button onClick={close}>
                {active ? "Chiudi" : "Fine"} <X size={18} />
              </button>
            </div>
            {!!cards.length && (
              <input
                className="lookup"
                type="search"
                aria-label="Cerca per nome o numero"
                placeholder="Cerca per nome o numero"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            )}
          </header>
          {!active && (
            <>
              <p>
                Ogni serie di 6 cartelle contiene tutti i 90 numeri. Puoi
                indicare nome e cognome prima di iniziare.
              </p>
              <div className="options">
                {sizes.map((n) => (
                  <button
                    key={n}
                    aria-pressed={size === n}
                    onClick={() => {
                      setSize(n);
                      setConfirm(false);
                    }}
                  >
                    {n}
                  </button>
                ))}
                <button className="create" disabled={confirm} onClick={replace}>
                  {cards.length ? "Rigenera" : "Genera cartelle"}
                </button>
                {!!cards.length && (
                  <button
                    onClick={() => {
                      setSize(0);
                      setConfirm(true);
                    }}
                  >
                    Rimuovi tutte
                  </button>
                )}
              </div>
              {confirm && (
                <div className="options" role="alert">
                  {size
                    ? "Generare " + size + " nuove cartelle?"
                    : "Rimuovere tutte le cartelle?"}{" "}
                  I nomi e le cartelle attuali saranno cancellati.
                  <button
                    onClick={() => {
                      setSize(cards.length);
                      setConfirm(false);
                    }}
                  >
                    Annulla
                  </button>
                  <button className="create" onClick={replace}>
                    Conferma
                  </button>
                </div>
              )}
            </>
          )}
          {!search && awards.length > 0 && (
            <div className="awards">
              {awards.map((a) => (
                <div key={a.name}>
                  <b>
                    {a.name} · n. {drawn[a.turn - 1]}
                  </b>
                  <Winners award={a} cards={cards} drawn={drawn} />
                </div>
              ))}
            </div>
          )}
          {search && !cards.some((card, id) => matches(card.owner, id)) && (
            <p>Nessuna cartella trovata.</p>
          )}
          <div className="sheets">
            {cards.map(
              ({ owner, rows }, id) =>
                matches(owner, id) && (
                  <section key={id}>
                    <div className="row">
                      <b>Cartella {id + 1}</b>
                      {active && (
                        <span>
                          {rows.flat().filter((n) => drawn.includes(n)).length}{" "}
                          / 15
                        </span>
                      )}
                    </div>
                    {active ? (
                      <strong>{owner.trim() || "Senza nome"}</strong>
                    ) : (
                      <input
                        aria-label={"Nome e cognome cartella " + (id + 1)}
                        placeholder="Nome e cognome (facoltativo)"
                        value={owner}
                        maxLength={80}
                        onChange={(e) =>
                          update(
                            cards.map((c, i) =>
                              i === id ? { ...c, owner: e.target.value } : c,
                            ),
                          )
                        }
                      />
                    )}
                    <Sheet rows={rows} drawn={drawn} />
                  </section>
                ),
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
