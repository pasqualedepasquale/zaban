# Changelog · ZABĀN (زبان)

Tutte le principali evoluzioni progettuali, didattiche e tecniche realizzate finora.

---

## `v2.8` — Learning Experience, Scrittura & Dialoghi Attivi
- **Navigazione più essenziale**: rimosso il doppio accesso rapido a cattura e impostazioni dall’header; le impostazioni sono raggiungibili dalla dashboard Progressi.
- **Progressi come dashboard**: la pagina mostra livello, sessioni, accuratezza, lettere esplorate, lessico personale e ripasso; i dettagli tecnici sono raccolti nelle impostazioni avanzate.
- **Lettura e Scrittura separate**: la Lettura diventa una sequenza di esercizi di comprensione; la Scrittura ospita le famiglie alfabetiche, le quattro forme contestuali e una lettera del giorno.
- **Percorso guidato con completamento**: le parole riconosciute vengono memorizzate; dopo aver completato il set si passa automaticamente al Lessico, con possibilità esplicita di saltare la tappa.
- **Lessico personale**: parole, espressioni e frasi; indice alfabetico laterale per saltare direttamente ai gruppi di iniziale e schede più compatte.
- **Dialoghi attivi**: ascolto consecutivo di domanda e risposta, traduzione italiana, rivelazione della risposta, registrazione della propria voce e feedback AI su trascrizione e pronuncia.
- **Backup per strumenti AI**: esportazione portabile `zaban-conoscenza-ai.json` con stato completo e riepilogo `ai_handover`, senza API key; ripristino con unione del lessico.
- **Versione applicativa**: `2.8.0`.


## `v2.4` — Architettura Audio Separata & Sicurezza Backup
- **Pacchetto audio esterno disaccoppiato (`zaban-audio-pack.json`)**: separati i 90 clip MP3 neurali di Teheran dal bundle principale, riportando `index.html` a **~403 KB**; il pacchetto viene caricato in background una sola volta e salvato offline in **IndexedDB**.
- **Backup JSON sicuro**: `exportJSON` esclude sempre la `apiKey` dal file `zaban_backup.json` e `importJSON` preserva la chiave locale del dispositivo.
- **Versionamento visibile nell’header**: badge di versione aggiornato a ogni rilascio (`v2.4`) e stato del pacchetto audio esterno visibile in **⚙ Impostazioni**.

## `v2.3` — Pacchetto Audio Neurale Offline (90 parole/frasi)
- Pre-generazione con voce neurale di Teheran di tutte le **90 parole e frasi del corpus base** (Alfabeto, esempi contestuali, Reading Drills, Lessico Vivo e Marcatori temporali) per bypassare il limite di WebKit/iOS Safari su `speechSynthesis` (`fa-IR`) e azzerare il consumo della quota gratuita di Gemini TTS sullo studio base.

## `v2.2` — Offline-First, Cache IndexedDB & Dizionario Algoritmico
- **Cache audio persistente su iPhone (`IndexedDB`)** per salvare automaticamente ogni frase sintetizzata.
- **Dizionario locale-first (0 crediti API)**: ricerca algoritmica istantanea su Lessico, Drills, Verbi, Oggetti, Marcatori temporali ed Esempi Alfabeto prima di proporre la ricerca AI online.
- **Gestione intelligente dei `429`**: cooldown sui modelli e protezione della quota giornaliera TTS.

## `v2.1` — Alfabeto Contestuale & Esempi Cliccabili
- **Popup contestuale ancorato alla lettera** nella propria famiglia grafica (con freccia allineata al carattere toccato), sostituendo la scheda fissa in alto.
- **Parole d’esempio interattive 1-click**: evidenziazione del carattere studiato, fonetica sillabata italiana, ascolto immediato e salto diretto alla parola nel **Lessico Vivo** con evidenziazione animata.
- **Ripristino completo `LiveStage.jsx`**: sincronizzazione della modalità microfono ibrida *tocca / tieni premuto* e chat Live scorrevole.

## `v2.0` — Portale *Iwan*, Palchi Cremisi & Voice Engine Mobile
- **Portale di apertura *Iwan*** (3s, saltabile al tap) e icona Home Screen iOS **180×180 PNG** supersampled.
- **Palchi d’azione cremisi** con motivo geometrico *muqarnas* su Alfabeto, SOV, Lessico e Diario.
- **Lessico a 3 zone**: Dizionario AI vocale/testuale nel palco cremisi, *Proposte da allenare* separate e archivio ricercabile.
- **Voice Engine ottimizzato per iPhone**: registrazione WAV mono 8kHz, single-shot Audio-Direct su `gemini-3.5-flash-lite`, dialogo bilingue Farsi/Italiano e sblocco sincrono audio su iOS Safari.

## `v1.0 – v1.7` — Fondamenta & Identità Visiva
- App React modulare (*Live*, *Lettura & Alfabeto*, *Costruttore SOV*, *Lessico Vivo*, *Diario*) con pipeline `build.py` + `esbuild` e auto-deploy su GitHub Pages.
- Identità visiva editoriale iraniana contemporanea (palette calda desaturata, Prugna, Blu Lapislazzuli, tipografia *Vazirmatn* + *Space Grotesk* + *Lora*), monogramma ad arco ogivale e sfondo generativo *Girih* animato in modalità Live.


## 2.9.0 — Adaptive learning and guided experience
- Removed the standalone Review destination and the separate “words to review” dashboard metric; retrieval practice is integrated across learning.
- Added a learning assistant with guided-step highlighting, explanations, language curiosities and adaptive next-activity suggestions.
- Added scheduled lexical encounters using progressively spaced intervals.
- Refined Home cards, compacted Personal Lexicon cards, reduced Reading exercise height and made completion progression explicit.
- Reworked Grammar into collapsible groups with a persistent sentence composer.
- Made Gemini setup and microphone guidance discoverable from Dialogues and Progress.
