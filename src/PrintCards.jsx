import React from "react";
import { Printer, Snowflake } from "lucide-react";
import "./print.css";

export function PrintButton({ disabled = false }) {
  return (
    <button
      className="print-button"
      title="Stampa tutte le cartelle"
      aria-label="Stampa tutte le cartelle"
      disabled={disabled}
      onClick={() => window.print()}
    >
      <Printer />
    </button>
  );
}

const perPage = 6;

export const PrintCards = React.memo(function PrintCards({ cards }) {
  if (!cards.length) return null;
  return (
    <div className="print-cards">
      {Array.from({ length: cards.length / perPage }, (_, page) => {
        const first = page * perPage;
        return (
          <section className="print-page" key={page}>
            {cards
              .slice(first, first + perPage)
              .map(({ rows, owner }, index) => (
                <article key={index}>
                  <header>
                    <Snowflake /> Tombola di Natale
                    <b>Cartella {first + index + 1}</b>
                  </header>
                  <div className="paper-grid">
                    {rows.flat().map((number, cell) => (
                      <span key={cell}>{number}</span>
                    ))}
                  </div>
                  <div className="paper-owner">
                    Nome <strong>{owner.trim()}</strong>
                  </div>
                </article>
              ))}
          </section>
        );
      })}
    </div>
  );
});
