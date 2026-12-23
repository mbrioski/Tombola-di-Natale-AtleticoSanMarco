import React, { useRef } from "react";
import { CircleHelp, ExternalLink, X } from "lucide-react";
import logo from "./assets/shardana-natale.png";

export default function Instructions({ rolling }) {
  const dialog = useRef(null);
  return (
    <>
      <button
        className="help-button"
        aria-label="Istruzioni di gioco"
        title="Istruzioni di gioco"
        aria-haspopup="dialog"
        disabled={rolling}
        onClick={() => dialog.current.showModal()}
      >
        <CircleHelp />
      </button>
      <dialog
        className="instructions"
        ref={dialog}
        aria-labelledby="help-title"
      >
        <header className="row">
          <h2 id="help-title">Come si gioca</h2>
          <button
            aria-label="Chiudi istruzioni"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
        </header>
        <div className="help-content">
          <h3>1. Prepara le cartelle</h3>
          <p>
            Prima di iniziare, scegli <b>Crea cartelle</b>, seleziona 24, 36, 48
            o 72 e premi <b>Genera cartelle</b>. Puoi aggiungere i nomi dei
            giocatori. Anche le cartelle senza nome partecipano. Premi{" "}
            <b>Fine</b>.
          </p>
          <p>
            Per giocare su carta, premi l’icona della stampante accanto a{" "}
            <b>Vedi cartelle</b>. Stampa tutte le cartelle su A4 orizzontale, a
            facciata singola, e ritagliale lungo i tratteggi. Distribuiscile e
            segna i numeri seguendo il tabellone. Mantieni le stesse cartelle
            nel gioco per il controllo automatico delle vincite.
          </p>
          <p>
            Se hai già cartelle di carta diverse, salta la generazione e
            controlla le vincite a mano.
          </p>
          <h3>2. Estrai i numeri</h3>
          <p>
            <b>Inizia partita</b> estrae il primo numero. Premi{" "}
            <b>Estrai numero</b> per proseguire. Il rosso indica l’ultimo
            numero, il verde i precedenti. Con <b>Vedi cartelle</b> puoi cercare
            per nome o numero.
          </p>
          <p>
            Scegli un intervallo di <b>20, 30 o 45 secondi</b> e premi{" "}
            <b>Estrazione automatica</b> per estrarre subito il primo numero.
            Se cambi intervallo, il conteggio riparte da quel momento.
            Il gioco salta le estrazioni mentre una finestra è aperta.
            Premi <b>Ferma estrazione</b> per tornare alla modalità manuale.
          </p>
          <p>
            Con <b>Audio on</b> una voce annuncia il numero e il significato
            in italiano. Tocca la frase sotto la pallina per
            riascoltarla. Alcune espressioni tradizionali sono esplicite.{" "}
            <b>Audio off</b> silenzia voce e suoni.
          </p>
          <h3>3. Controlla le vincite</h3>
          <p>
            Sulla stessa riga, 2 numeri fanno <b>ambo</b>, 3 <b>terno</b>, 4{" "}
            <b>quaterna</b> e 5 <b>cinquina</b>. Con tutti e 15 i numeri della
            cartella fai <b>tombola</b>.
          </p>
          <p>
            Con le cartelle digitali il gioco annuncia ogni premio una sola
            volta, inclusi i pari merito. Premi <b>Continua</b> per chiudere
            l’annuncio. La prima tombola conclude la partita.
          </p>
          <h3>4. Riprendi o ricomincia</h3>
          <p>
            La partita si salva in questo browser. <b>Ricomincia</b> azzera
            le estrazioni e rimuove premi, cartelle e nomi dopo la conferma.
            I premi automatici si attivano solo se generi nuove cartelle.
          </p>
        </div>
        <a
          href="https://www.shardana.ai/it/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img src={logo} width="44" height="44" alt="" />
          shardana.ai <ExternalLink size={17} />
        </a>
      </dialog>
    </>
  );
}
