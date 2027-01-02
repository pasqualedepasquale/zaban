# ZABĀN · زبان

**Laboratorio interattivo di Persiano parlato contemporaneo (Farsi di Teheran · گفتاری تهرانی)** progettato come Progressive Web App (PWA) mobile-first per iPhone e desktop.

👉 **App live:** [https://pasqualedepasquale.github.io/zaban/](https://pasqualedepasquale.github.io/zaban/)

---

## Aggiornamento v2.8 · Esperienza di apprendimento

- **Lettura e Scrittura separate**: la prima è dedicata al riconoscimento delle parole; la seconda raccoglie famiglie, forme contestuali delle lettere e una lettera del giorno.
- **Lessico personale**: raccoglie parole, espressioni e frasi; indice alfabetico laterale per raggiungere rapidamente i gruppi.
- **Dialoghi attivi**: ascolto consecutivo delle due battute, traduzione italiana, risposta rivelata su richiesta, registrazione e feedback AI sulla pronuncia.
- **Progressi**: dashboard dedicata, con impostazioni tecniche raccolte in un livello separato.
- **Backup per AI**: esportazione e ripristino di un JSON portabile con stato didattico e riepilogo per assistenti esterni; la chiave API è esclusa.

---

## Visione del progetto

La maggior parte delle risorse per imparare il persiano si concentra sulla lingua formale/letteraria (*ketābī*). **ZABĀN** (*زبان*, “lingua”) è costruito fin dall’inizio intorno al **persiano colloquiale parlato quotidianamente a Teheran** (*گفتاری تهرانی* — es. `خونه` *khūneh*, `نون` *nūn*, `می‌رم` *mīram*, `می‌خوام` *mikhām*, `باشه` *bāshe*), combinando:

- **Dialogo vocale Live AI** con tutor madrelingua di Teheran (bilingue Farsi/Italiano).
- **Apprendimento visuale dell’alfabeto persiano** per famiglie di forma con spiegazioni contestuali sugli omofoni e ascolto fonetico 1-click.
- **Costruttore grammaticale SOV** interattivo con diagnostica degli errori.
- **Architettura offline-first** per studiare senza attrito e senza sprecare chiamate API.

---

## Funzionalità principali (`v2.8`)

### 1 · Live AI Voice Stage (Modalità Notte)
- **Portale di apertura *Iwan*** con transizione animata sul monogramma ad arco ogivale e *muqarnas*.
- **Stage immersivo dark zero-scroll** con sfondo generativo geometrico persiano (*Girih / Shamseh* su Canvas a 60fps) reattivo al livello della voce.
- **Microfono ibrido *tocca / tieni premuto*** con interruzione immediata (*barge-in*), filtri acustici iOS e conversione client-side in **WAV mono 8kHz** per ridurre la latenza mobile.
- **Dialogo bilingue naturale**: se ti blocchi in Farsi puoi rispondere in italiano (o misto); il tutor continua la conversazione in persiano parlato di Teheran mostrandoti come esprimere quella frase con traslitterazione e fonetica sillabata.
- **Feed conversazione scorrevole** con riascolto Farsi / Italiano su ogni turno e input testuale a scomparsa.

### 2 · Lettura & Alfabeto
- **Palco di pratica Lettura** adattivo organizzato per contesti reali (*Cibi & Colazione*, *Luoghi & Città*, *Modi di dire & Slang*, *Affetto & Relazioni*, *Lavoro & Routine*, *Verbi d’azione*) con scomposizione in singole lettere.
- **32 lettere organizzate in 7 famiglie grafiche** (*Non-connettori*, *Barca*, *Gancio*, *Denti*, *Occhiello & Asta*, *Occhio & Cerchio*, *Alta Frequenza*).
- **Popup contestuale ancorato al carattere**: toccando una lettera si apre una scheda ancorata sotto la sua riga con le 4 forme (*Isolata, Iniziale, Mediana, Finale*) e la spiegazione di **quando e perché** si usa ciascuna lettera omofona (es. `س` vs `ص` vs `ث`, `ز` vs `ذ` vs `ض` vs `ظ`, `ت` vs `ط`, `ه` vs `ح`, `ق` vs `غ`) oltre alle 4 lettere esclusivamente persiane (`پ چ ژ گ`).
- **Parole d’esempio interattive 1-click**: ogni parola evidenzia il carattere studiato, mostra la fonetica sillabata italiana, si ascolta con un tap e permette il **salto diretto alla scheda nel Lessico Vivo**.

### 3 · Costruttore SOV, Sfida & Errori
- **Costruttore di frasi Soggetto–Oggetto–Verbo** con selezione di registro (*parlato di Teheran* vs *standard*), soggetto, tempo (*presente / passato*), polarità (*affermativo / negativo*, inclusa la regola di `dāshtan` senza `mi-`), marcatore temporale, verbo e complemento oggetto.
- **Sfida SOV** con composizione a tessere o digitazione libera e **correttore diagnostico** che evidenzia esattamente dove si trova l’errore e la regola da applicare.
- **Registro Errori** persistente per il ripasso mirato.

### 4 · Lessico Vivo & Dizionario Offline-First
- **Dizionario locale-first (0 crediti API)**: cerca prima algoritmicamente nell’intero corpus locale (Lessico, Reading Drills, Verbi, Oggetti, Marcatori temporali, Esempi Alfabeto) e offre la ricerca **AI online vocale o testuale** (*“Come si dice…?”*) solo quando serve per espressioni nuove.
- **Proposte da allenare** filtrate per livello (*01 Fondamenta*, *02 Quotidiano*, *03 Colloquiale*) e stato di padronanza (*Da ripassare / In corso / Acquisito*).
- **Archivio salvato** con ricerca interna, cattura rapida di nuove espressioni ed export **CSV**.

### 5 · Diario, Progressione & Backup Sicuro
- **KPI di studio** (livello, sessioni, accuratezza, lettere esplorate) con suggerimenti proattivi di avanzamento di livello.
- **Generatore di prompt di handover** per proseguire sessioni di conversazione su LLM esterni con il proprio stato di apprendimento.
- **Export / Import JSON sicuro**: la **Gemini API Key** resta salvata solo in locale sul dispositivo e viene **sempre esclusa** dal file di backup `zaban_backup.json`.

---

## Architettura Tecnica & Audio Offline-First

ZABĀN è costruito in **React** (compilato con **esbuild** tramite `build.py`) con un’architettura disaccoppiata per mantenere `index.html` leggero (~403 KB) e ridurre al minimo le chiamate API:

```text
/
├── index.html             # App React compilata (~403 KB, zero audio incorporato)
├── zaban-audio-pack.json  # Pacchetto esterno di 90 clip MP3 neurali di Teheran (~355 KB)
├── zaban-manifest.json    # Manifest PWA (standalone, tema Tehran Night #11151C)
├── apple-touch-icon.png   # Icona Home Screen iOS 180×180 PNG (arco ogivale + muqarnas)
├── README.md              # Documentazione del progetto
└── CHANGELOG.md           # Cronologia delle versioni (v1.0 → v2.4)
```

### Pipeline Audio a 3 Livelli (`audio.js`)
1. **Pacchetto esterno offline (`./zaban-audio-pack.json`)**: 90 parole e frasi del corpus base pre-generate con voce neurale persiana di Teheran (MP3 mono 16kHz 24kbps). Viene scaricato **una sola volta in background** al primo avvio e salvato in **IndexedDB** sul dispositivo → **0 chiamate API** e funzionamento completo anche offline su iOS Safari.
2. **Cache IndexedDB permanente (`zaban_audio_cache_v1`)**: ogni frase nuova generata da Live AI o aggiunta al Lessico viene salvata sul dispositivo per il riascolto a 0 crediti.
3. **Gemini API (BYOK — Bring Your Own Key)**:
   - **Live AI / Audio-Direct / Dizionario online**: `gemini-3.5-flash-lite` (con fallback automatico su modelli Flash veloci e cooldown sui `429`).
   - **TTS neurale per frasi inedite**: `gemini-3.8-flash-lite-tts` / `gemini-3.8-flash-tts`, con sblocco sincrono del player su iOS Safari.

---

## Identità Visiva & Design System
- **Palette calda desaturata** ispirata all’architettura iraniana contemporanea: carta calda (`#F5F3EE`), inchiostro scuro (`#1E252D`), accento **Prugna** (`#6E2C3B`), segnale funzionale **Blu Lapislazzuli** (`#1D5B79`), **Ocra** (`#9C6B53`) e palchi d’azione **Cremisi profondo** con motivo *muqarnas*.
- **Tipografia**: *Space Grotesk* (UI), *Lora* (accenti editoriali), *Space Mono* (etichette tecniche e fonetica) e **Vazirmatn** ad alta leggibilità per la scrittura persiana (con opzione *Caratteri persiani ampi*).
- **Layout editoriale aperto**: niente card scatolate invasive; netta distinzione cromatica tra sezioni di consultazione (chiare) e palchi d’azione interattivi (cremisi/notte).

---

## Installazione su iPhone (PWA)
1. Apri **[https://pasqualedepasquale.github.io/zaban/](https://pasqualedepasquale.github.io/zaban/)** in **Safari** su iPhone.
2. Tocca **Condividi** → **Aggiungi alla schermata Home**.
3. Apri ZABĀN dalla Home: Alfabeto, Lettura, Costruttore SOV, Dizionario locale e i 90 audio di base funzionano **subito senza configurazione**.
4. *(Opzionale, per Live AI e parole nuove)*: tocca **⚙** in alto a destra e inserisci una **Gemini API Key** gratuita da [Google AI Studio](https://aistudio.google.com/apikey).

---

## Roadmap
- Espansione del corpus offline (nuovi verbi composti, dialoghi guidati e frasi quotidiane).
- Sincronizzazione automatica multi-file dello zip di deploy verso GitHub Pages.
- Supporto opzionale a provider AI alternativi nelle Impostazioni (BYOK multi-provider).


## ZABĀN 2.9 · Adaptive learning and guided experience

- The learning map has six areas: Reading, Writing, Personal Lexicon, Grammar, Dialogues and Live Speaking. Review is integrated into learning activities rather than presented as a separate destination.
- A learning assistant explains the purpose of each step, offers short language notes and highlights the current guided stage.
- Adaptive recommendations use recent errors, exercise accuracy and scheduled lexical encounters to suggest the next useful activity.
- Personal-lexicon practice records the last encounter and schedules the next one at an increasing interval.
- Reading remains on the completed exercise and explains why Personal Lexicon is the next guided step; progression is explicit.
- Grammar controls are grouped into compact accordions, with the sentence preview kept visible while composing.
- AI setup is visible from Progress and Dialogues; microphone access remains subject to Safari/iOS permission.
