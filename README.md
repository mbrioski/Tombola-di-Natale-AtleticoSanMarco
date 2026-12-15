# Tombola di Natale

Tabellone React per chi conduce la tombola. Puoi giocare con cartelle digitali oppure usare soltanto il tabellone.

## Cartelle e vincite

1. Prima di iniziare, scegli **Crea cartelle**, seleziona 24, 36, 48 o 72 e premi **Genera cartelle**.
2. Inserisci facoltativamente nome e cognome su ogni cartella. Premi **Fine**, poi **Inizia partita**. Anche le cartelle anonime partecipano.
3. Dopo l’assegnazione premi **Vedi cartelle** e cerca per nome o numero. Durante la partita puoi anche aprire **Vedi cartella** nel riepilogo di un premio per rivedere la cartella al momento della vincita. Le assegnazioni restano bloccate fino al riavvio.
4. Ogni annuncio mostra le cartelle vincenti. La riga premiata è bordata in oro e il numero decisivo è rosso. Premi **Vedi tutte le cartelle** per consultarle e **Chiudi** per tornare all’annuncio. Premi **Continua** per chiuderlo. Audio off disattiva anche la fanfara. La preferenza di sistema per il movimento ridotto disabilita il lampeggio.

In `src/cards.js`, `generate` crea serie di sei cartelle con tutti i 90 numeri. Ogni cartella contiene 3 righe da 5 numeri. La funzione `results` ricava i premi dalla sequenza delle estrazioni. Ambo, terno, quaterna e cinquina richiedono rispettivamente 2, 3, 4 e 5 numeri sulla stessa riga. Una riga può vincere più premi. Ogni premio viene assegnato una sola volta, includendo i pari merito. La partita con cartelle termina alla prima tombola (15 numeri).

**Ricomincia** azzera i premi e le estrazioni, mantenendo le cartelle e i nomi nel browser. Per cancellarli, apri le cartelle prima della prossima estrazione e scegli **Rimuovi tutte** e **Conferma**.

## Avvio con Docker Compose

Con Docker Desktop attivo, apri un terminale nella cartella del progetto ed esegui

```sh
docker compose up
```

Apri [la Tombola](http://127.0.0.1:4180/) quando Nginx è pronto. Al primo avvio Docker scarica le dipendenze, esegue i test e compila il sito. Node e npm sono inclusi nella fase di build. Il container finale serve i file statici con Nginx.

- Premi Ctrl+C per fermare il servizio in primo piano.
- Per avviarlo in background usa `docker compose up -d` e per fermare il servizio usa `docker compose stop`.
- Dopo modifiche al codice esegui `docker compose up --build`.

Usa sempre lo stesso indirizzo per ritrovare la partita. Il browser separa i salvataggi anche quando cambia solo la porta.

## Sviluppo senza Docker con Node.js 22 e npm

- `npm ci` installa le dipendenze dal lockfile.
- `npm run dev` avvia Vite.
- `npm test` controlla estrazioni, riavvio e recupero.
- `npm run build` genera la cartella statica dist.
- `npm run preview` serve la build in locale.

## Pubblicazione su S3

Carica il contenuto di dist nella cartella del bucket servita dal sito. Mantieni index.html e assets allo stesso livello. Usa index.html come documento iniziale. Per un sito con CloudFront e origine S3 privata imposta index.html come oggetto radice predefinito. I percorsi delle risorse sono relativi. Non servono un server Node, API o database in produzione.

Per aggiornare un sito già configurato, con AWS CLI autorizzata, sostituisci NOME-BUCKET e usa i due comandi in ordine.

```sh
aws s3 sync dist/assets/ s3://NOME-BUCKET/assets/
aws s3 cp dist/index.html s3://NOME-BUCKET/index.html --cache-control no-cache
```

## Regole e memoria

In src/game.js, start mescola 1–90 con Fisher–Yates e cambia il primo numero se coincide con quello della partita precedente. draw avanza di una posizione. restore verifica i dati salvati. In src/main.jsx, extract salva ordine e conteggio in localStorage prima dell’animazione. Il pulsante Ricomincia chiede conferma.

Usa una sola scheda per condurre la partita. Lo stato appartiene al browser e all’origine del sito. Cambiare dispositivo, dominio o profilo, oppure cancellare i dati del sito, impedisce di ritrovare la partita. L’ordine è leggibile dal browser e non è pensato per concorsi con premi di valore.

## Test ripetibili

Il parametro random di start permette di simulare due mescolamenti identici. Lo stesso principio è utile nelle eval di sistemi AI con tool calling. Simulando una risposta dello strumento si può verificare una regola dell’applicazione anche quando l’output reale varia.
