# Changelog · ZABĀN (زبان)

Tutte le principali evoluzioni progettuali, didattiche e tecniche realizzate finora.

---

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
