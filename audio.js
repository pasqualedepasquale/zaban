// ZABĀN v2.4 Decoupled External Offline Tehran Audio Pack (./zaban-audio-pack.json) + IndexedDB Cache:
// - Keeps index.html ultra-lean (~402 KB) by loading 90 core Tehran MP3 clips lazily from ./zaban-audio-pack.json
// - Persists fetched clips & Live AI clips in IndexedDB on iPhone (0 repeat network or API calls!)
// - Verified fast free-tier models: gemini-3.5-flash-lite, gemini-3.6-flash, gemini-3.8-flash, gemini-3.1-flash-lite
// - 8kHz Mono 16-bit WAV (2x faster mobile upload & lower latency!)

let externalAudioPack = {};
let externalPackStatus = 'loading'; // 'loading' | 'ready' | 'missing'
let externalPackPromise = Promise.resolve();
const PACK_CACHE_KEY = '__zaban_pack_v2__';

export function getOfflinePackStatus() {
  return { status: externalPackStatus, count: Object.keys(externalAudioPack).length };
}

const audioCache = new Map();
const modelCooldowns = new Map();
let activeAudioEl = null;
let sharedAudioEl = null;

const IDB_NAME = 'zaban_audio_cache_v1';
const IDB_STORE = 'clips';
const TTS_COOLDOWN_KEY = 'zaban_tts_429_until';

function openAudioDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no-idb')); return; }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('idb-err'));
  });
}

async function idbGetAudio(key) {
  try {
    const db = await openAudioDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (e) {
    return null;
  }
}

async function idbPutAudio(key, blob) {
  try {
    const db = await openAudioDB();
    await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(blob, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (e) {}
}

export async function getCachedAudioCount() {
  try {
    const db = await openAudioDB();
    return await new Promise((resolve) => {
      let count = 0;
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).openCursor();
      req.onsuccess = (ev) => {
        const cursor = ev.target.result;
        if (!cursor) return resolve(count);
        if (cursor.value instanceof Blob) count += 1;
        cursor.continue();
      };
      req.onerror = () => resolve(0);
    });
  } catch (e) {
    return audioCache.size;
  }
}

export async function exportGeneratedAudioPack() {
  const db = await openAudioDB();
  const records = await new Promise((resolve, reject) => {
    const items = [];
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).openCursor();
    req.onsuccess = (ev) => {
      const cursor = ev.target.result;
      if (!cursor) return resolve(items);
      if (typeof cursor.key === 'string' && cursor.value instanceof Blob) {
        items.push([cursor.key, cursor.value]);
      }
      cursor.continue();
    };
    req.onerror = () => reject(req.error || new Error('audio-export-failed'));
    tx.onerror = () => reject(tx.error || new Error('audio-export-failed'));
  });

  const clips = {};
  for (const [key, blob] of records) {
    try {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let binary = '';
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
      }
      clips[key] = btoa(binary);
    } catch (e) {}
  }
  return { clips, count: Object.keys(clips).length };
}
export function isTtsInCooldown() {
  try {
    const until = Number(localStorage.getItem(TTS_COOLDOWN_KEY) || 0);
    return until > Date.now();
  } catch (e) {
    return false;
  }
}

function setTtsCooldown(minutes = 30) {
  try {
    localStorage.setItem(TTS_COOLDOWN_KEY, String(Date.now() + minutes * 60 * 1000));
  } catch (e) {}
}

export function clearTtsCooldown() {
  try { localStorage.removeItem(TTS_COOLDOWN_KEY); } catch (e) {}
}

export const CHAT_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.6-flash',
  'gemini-3.8-flash',
  'gemini-3.1-flash-lite'
];
export const TTS_MODELS = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];

// Silent 1-sample WAV to unlock iOS Safari audio playback synchronously inside a user tap!
const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function unlockAudioForIOS() {
  try {
    if (!sharedAudioEl) sharedAudioEl = new Audio();
    sharedAudioEl.src = SILENT_WAV;
    const p = sharedAudioEl.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch (e) {}
}

export function stopActiveAudio() {
  if (activeAudioEl) {
    try { activeAudioEl.pause(); activeAudioEl.currentTime = 0; } catch (e) {}
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    } catch (e) {}
  }
}

async function fetchWithTimeout(url, options, timeoutMs = 15000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

async function callGeminiWithFallback(models, apiKey, body, timeoutMs = 15000) {
  const errs = [];
  const now = Date.now();
  const activeModels = models.filter((m) => (modelCooldowns.get(m) || 0) <= now);
  const candidates = activeModels.length ? activeModels : models;
  for (const model of candidates) {
    try {
      const res = await fetchWithTimeout(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        },
        timeoutMs
      );
      if (res.ok) {
        modelCooldowns.delete(model);
        const data = await res.json();
        return { ok: true, model, data };
      }
      const err = await res.json().catch(() => ({}));
      const msg = `${model} (${res.status}): ${err?.error?.message || 'errore'}`;
      errs.push(msg);
      if (res.status === 429) {
        modelCooldowns.set(model, Date.now() + 60000);
      }
      if (res.status === 401 || res.status === 403 || /api key/i.test(msg)) {
        throw new Error(msg);
      }
    } catch (e) {
      if (e?.name === 'AbortError') {
        errs.push(`${model}: timeout (${Math.round(timeoutMs / 1000)}s)`);
        continue;
      }
      if (/api key|401|403/i.test(e?.message || '')) throw e;
      errs.push(e?.message || `${model}: errore rete`);
    }
  }
  throw new Error(errs[0] || 'Nessun modello Gemini disponibile.');
}

function pcm16ToWavBlob(pcmBytes, sampleRate = 24000) {
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBytes.length;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const writeStr = (off, str) => { for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i)); };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);
  new Uint8Array(buffer, 44).set(pcmBytes);
  return new Blob([buffer], { type: 'audio/wav' });
}

function float32ToPcm16Bytes(float32Array) {
  const out = new Int16Array(float32Array.length);
  for (let i = 0; i < float32Array.length; i++) {
    const s = Math.max(-1, Math.min(1, float32Array[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return new Uint8Array(out.buffer);
}

function downsampleFloat32(buffer, inputRate, targetRate = 8000) {
  if (inputRate <= targetRate) return { data: buffer, rate: inputRate };
  const ratio = inputRate / targetRate;
  const newLen = Math.round(buffer.length / ratio);
  const res = new Float32Array(newLen);
  for (let i = 0; i < newLen; i++) {
    res[i] = buffer[Math.min(buffer.length - 1, Math.floor(i * ratio))];
  }
  return { data: res, rate: targetRate };
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const dataUrl = String(reader.result || '');
      resolve(dataUrl.includes(',') ? dataUrl.split(',')[1] : '');
    };
    reader.onerror = () => reject(new Error('Errore conversione audio.'));
    reader.readAsDataURL(blob);
  });
}

function parseJsonClean(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const textPart =
    [...parts].reverse().find((p) => !p.thought && typeof p.text === 'string' && p.text.trim()) ||
    parts.find((p) => typeof p.text === 'string' && p.text.trim());
  const raw = (textPart?.text || '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  if (!raw) throw new Error('Risposta vuota dal modello.');
  try {
    return JSON.parse(raw);
  } catch (e) {
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error('Formato risposta non valido.');
  }
}

export function getLocalPersianVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  const faVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('fa'));
  if (!faVoices.length) return null;
  return (
    faVoices.find((v) => /enhanced|premium|ottimizz|migliorat/i.test(v.name || '')) ||
    faVoices.find((v) => /dariush/i.test(v.name || '')) ||
    faVoices[0]
  );
}

export function playItalianAudio(itText) {
  if (!itText || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  stopActiveAudio();
  const u = new SpeechSynthesisUtterance(itText);
  u.lang = 'it-IT';
  u.rate = 0.96;
  const voices = window.speechSynthesis.getVoices() || [];
  const itV = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('it'));
  if (itV) u.voice = itV;
  window.speechSynthesis.speak(u);
}

export async function testGeminiKey(apiKey) {
  if (!apiKey) return { ok: false, message: 'Inserisci prima una API Key.' };
  try {
    const { model } = await callGeminiWithFallback(CHAT_MODELS, apiKey, {
      contents: [{ parts: [{ text: 'Rispondi solo: OK' }] }]
    }, 10000);
    return { ok: true, message: `✓ Connesso a ${model}!` };
  } catch (e) {
    return { ok: false, message: e.message || 'Chiave non valida' };
  }
}

export async function chatWithGemini(promptText, apiKey) {
  const { data } = await callGeminiWithFallback(CHAT_MODELS, apiKey, {
    contents: [{ parts: [{ text: promptText }] }],
    generationConfig: { responseMimeType: 'application/json' }
  }, 15000);
  return parseJsonClean(data);
}

export async function audioTurnWithGemini(base64, mimeType, systemContext, conversationHistory, apiKey) {
  const prompt = `${systemContext}

Conversazione finora:
${conversationHistory}

Ascolta l'audio dell'utente (studente italiano): può parlare in Farsi, in ITALIANO, oppure mescolare italiano e Farsi!
- Se parla in italiano (o misto), capiscilo perfettamente, trascrivi fedelmente ciò che ha detto in "user_trans", continua il dialogo rispondendo in modo breve e naturale in persiano parlato di Teheran (گفتاری تهرانی), e in "corr" scrivigli come avrebbe potuto dire quella stessa frase in Farsi di Teheran (con pronuncia sillabata).
- Se parla in Farsi, trascrivi in "user_trans", rispondi in Farsi di Teheran, e usa "corr" solo se c'è un piccolo suggerimento di pronuncia o grammatica.

Restituisci SEMPRE e SOLO JSON valido:
{"user_trans":"ciò che l'utente ha detto (in Farsi o in italiano)","fa":"tua risposta breve e naturale in persiano parlato di Teheran (گفتاری تهرانی)","trans":"traslitterazione tehraniana","phon":"pronuncia sillabata per italiani","it":"traduzione italiana","corr":"come dirlo in Farsi di Teheran (se ha parlato in italiano) oppure micro-correzione (vuoto se perfetto)"}`;

  const { data } = await callGeminiWithFallback(CHAT_MODELS, apiKey, {
    contents: [{ parts: [{ text: prompt }, { inlineData: { mimeType, data: base64 } }] }],
    generationConfig: { responseMimeType: 'application/json' }
  }, 18000);
  return parseJsonClean(data);
}

export async function lookupWordWithGemini({ queryText, base64, mimeType, apiKey }) {
  const basePrompt = `Sei un dizionario di persiano parlato contemporaneo di Teheran (گفتاری تهرانی) per uno studente italiano.
L'utente cerca una parola o frase in italiano OPPURE pronuncia/scrive approssimativamente una parola persiana.
Restituisci SOLO JSON valido:
{"heard":"cosa hai capito","candidates":[{"spoken":"traslitterazione tehraniana","fa":"persiano parlato","phon":"pronuncia sillabata italiana","it":"significato italiano","lit":"breve nota d'uso colloquiale","ctx":"slang|cibo|luoghi|affetto|lavoro|verbi"}]}
Fornisci 1-3 proposte autentiche di Teheran.`;

  const parts = base64
    ? [{ text: `${basePrompt}\n\nAscolta l'audio dell'utente:` }, { inlineData: { mimeType, data: base64 } }]
    : [{ text: `${basePrompt}\n\nRichiesta: "${queryText}"` }];

  const { data } = await callGeminiWithFallback(CHAT_MODELS, apiKey, {
    contents: [{ parts }],
    generationConfig: { responseMimeType: 'application/json' }
  }, 16000);
  return parseJsonClean(data);
}

export async function transcribeWithGemini(base64, mimeType, apiKey) {
  const { data } = await callGeminiWithFallback(CHAT_MODELS, apiKey, {
    contents: [
      {
        parts: [
          { text: 'Ascolta questo audio in Farsi parlato di Teheran. Restituisci SOLO JSON: {"trans":"traslitterazione latina","fa":"scrittura persiana"}.' },
          { inlineData: { mimeType, data: base64 } }
        ]
      }
    ],
    generationConfig: { responseMimeType: 'application/json' }
  }, 15000);
  return parseJsonClean(data);
}

let activeUtterance = null;

// Restore generated clips and the shared pack. v2 prevents stale IndexedDB pack copies.
externalPackPromise = (async function hydrateAudioCache() {
  let currentPackFound = false;
  let legacyPack = null;
  try {
    const db = await openAudioDB();
    await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).openCursor();
      req.onsuccess = (ev) => {
        const cursor = ev.target.result;
        if (!cursor) return resolve();
        if (cursor.key === PACK_CACHE_KEY && cursor.value && typeof cursor.value === 'object') {
          externalAudioPack = cursor.value;
          externalPackStatus = 'ready';
          currentPackFound = true;
        } else if (cursor.key === '__zaban_pack_v1__' && cursor.value && typeof cursor.value === 'object') {
          legacyPack = cursor.value;
        } else if (!audioCache.has(cursor.key) && cursor.value instanceof Blob) {
          audioCache.set(cursor.key, URL.createObjectURL(cursor.value));
        }
        cursor.continue();
      };
      req.onerror = () => resolve();
    });
  } catch (e) {}

  // Keep the previous offline pack available while refreshing it for this cache version.
  if (!currentPackFound && legacyPack) {
    externalAudioPack = legacyPack;
    externalPackStatus = 'ready';
  }
  if (currentPackFound || typeof fetch === 'undefined') return;

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeout = controller ? setTimeout(() => controller.abort(), 8000) : null;
  try {
    const res = await fetch('./zaban-audio-pack.json', {
      cache: 'no-cache',
      ...(controller ? { signal: controller.signal } : {})
    });
    if (res.ok) {
      const data = await res.json();
      if (data && typeof data === 'object' && Object.keys(data).length > 0) {
        externalAudioPack = data;
        externalPackStatus = 'ready';
        await idbPutAudio(PACK_CACHE_KEY, data);
        return;
      }
    }
    if (!legacyPack) externalPackStatus = 'missing';
  } catch (e) {
    if (!legacyPack) externalPackStatus = 'missing';
  } finally {
    if (timeout) clearTimeout(timeout);
  }
})();
export function speakLocalPersian(cleanFa, localVoice, onPlayState) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return { ok: false, mode: 'no-speech-synth' };
  }
  const synth = window.speechSynthesis;
  try {
    if (synth.paused) synth.resume();
  } catch (e) {}
  const u = new SpeechSynthesisUtterance(cleanFa);
  if (localVoice) u.voice = localVoice;
  u.lang = 'fa-IR';
  u.rate = 0.86;
  u.volume = 1;
  activeUtterance = u; // prevent iOS WebKit garbage-collecting the utterance!
  if (onPlayState) onPlayState(true);
  u.onend = () => {
    if (activeUtterance === u) activeUtterance = null;
    onPlayState && onPlayState(false);
  };
  u.onerror = () => {
    if (activeUtterance === u) activeUtterance = null;
    onPlayState && onPlayState(false);
  };
  synth.speak(u);
  return { ok: true, mode: 'local-tts' };
}

export async function playPersianAudio(faText, apiKey, onStatus, onError, onPlayState, isAutoPlay = false, preferLocal = false) {
  if (!faText) return { ok: false, mode: 'empty' };
  const cleanFa = faText.trim();
  stopActiveAudio();

  if (externalPackStatus === 'loading') {
    if (!isAutoPlay && onStatus) onStatus('Caricamento del pacchetto audio…');
    await externalPackPromise;
  }

  const playUrl = async (wavUrl, mode) => {
    const audio = sharedAudioEl || new Audio();
    audio.src = wavUrl;
    activeAudioEl = audio;
    if (onPlayState) onPlayState(true);
    audio.onended = () => { if (activeAudioEl === audio) activeAudioEl = null; onPlayState && onPlayState(false); };
    audio.onerror = () => { if (activeAudioEl === audio) activeAudioEl = null; onPlayState && onPlayState(false); };
    await audio.play();
    return { ok: true, mode };
  };

  // 0. PRIORITY 0: Decoupled External Offline Tehran MP3 Pack (./zaban-audio-pack.json -> IndexedDB, 0 API calls!)
  const strippedFa = cleanFa.replace(/[.!؟،]+$/g, '').trim();
  const embeddedB64 = externalAudioPack[cleanFa] || externalAudioPack[strippedFa];
  if (embeddedB64) {
    try {
      let embUrl = audioCache.get(cleanFa);
      if (!embUrl) {
        const bin = atob(embeddedB64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        embUrl = URL.createObjectURL(new Blob([bytes], { type: 'audio/mpeg' }));
        audioCache.set(cleanFa, embUrl);
      }
      return await playUrl(embUrl, 'external-offline');
    } catch (err) {
      if (onPlayState) onPlayState(false);
      if (err?.name === 'NotAllowedError' || /not allowed by the user agent/i.test(err?.message || '')) {
        if (!isAutoPlay && onStatus) onStatus('Tocca di nuovo 🔊 Farsi per avviare l’audio.');
        return { ok: false, mode: 'autoplay-blocked' };
      }
    }
  }

  // 1. SYNCHRONOUS RAM cache check (pre-hydrated from IndexedDB at startup — 0 API calls!)
  const ramUrl = audioCache.get(cleanFa);
  if (ramUrl) {
    try {
      return await playUrl(ramUrl, 'offline-cache');
    } catch (err) {
      if (onPlayState) onPlayState(false);
      if (err?.name === 'NotAllowedError' || /not allowed by the user agent/i.test(err?.message || '')) {
        if (!isAutoPlay && onStatus) onStatus('Tocca di nuovo 🔊 Farsi per avviare l’audio.');
        return { ok: false, mode: 'autoplay-blocked' };
      }
    }
  }

  // 2. Async IndexedDB check (for clips saved during this session before hydration)
  try {
    const savedBlob = await idbGetAudio(cleanFa);
    if (savedBlob) {
      const cachedUrl = URL.createObjectURL(savedBlob);
      audioCache.set(cleanFa, cachedUrl);
      return await playUrl(cachedUrl, 'offline-cache');
    }
  } catch (e) {}

  // 3. Gemini Neural TTS (ONLY for brand-new Live AI sentences / custom words not in the 90-word offline pack!)
  const hasSpeechSynth = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const localVoice = getLocalPersianVoice();
  if (apiKey && !isTtsInCooldown()) {
    try {
      if (onStatus && !isAutoPlay) onStatus('Voce in arrivo (salvata offline)…');
      const { data } = await callGeminiWithFallback(TTS_MODELS, apiKey, {
        contents: [{ parts: [{ text: cleanFa }] }],
        generationConfig: {
          responseModalities: ['AUDIO'],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Aoede' } } }
        }
      }, 16000);
      const part = data?.candidates?.[0]?.content?.parts?.find((p) => p.inlineData?.data);
      if (!part) throw new Error('Nessun audio restituito dal modello TTS.');
      const b64 = part.inlineData.data;
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const mime = part.inlineData.mimeType || '';
      const blob = mime.includes('wav') || mime.includes('mpeg')
        ? new Blob([bytes], { type: mime })
        : pcm16ToWavBlob(bytes, 24000);
      const wavUrl = URL.createObjectURL(blob);
      audioCache.set(cleanFa, wavUrl);
      idbPutAudio(cleanFa, blob); // persist forever on iPhone!
      return await playUrl(wavUrl, 'gemini-tts');
    } catch (err) {
      if (onPlayState) onPlayState(false);
      const msg = err?.message || '';
      if (err?.name === 'NotAllowedError' || /not allowed by the user agent/i.test(msg)) {
        if (!isAutoPlay && onStatus) onStatus('Tocca di nuovo 🔊 Farsi per avviare l’audio.');
        return { ok: false, mode: 'autoplay-blocked' };
      }
      if (/429|quota|limit/i.test(msg)) {
        setTtsCooldown(45);
        if (hasSpeechSynth) {
          if (onStatus) onStatus('Quota TTS esaurita → uso voce locale iOS (fa-IR)');
          return speakLocalPersian(cleanFa, localVoice, onPlayState);
        }
        if (onStatus) onStatus('Limite 10 audio/giorno Gemini TTS raggiunto.');
      } else if (onError) {
        onError('Audio Gemini: ' + (msg || 'errore'));
      }
    }
  }

  // 5. Final local iOS Persian voice fallback
  if (hasSpeechSynth) {
    return speakLocalPersian(cleanFa, localVoice, onPlayState);
  }

  return {
    ok: false,
    mode: isTtsInCooldown() ? 'tts-quota-exceeded' : 'needs-setup',
    fallbackUrl: `https://translate.google.com/?sl=fa&tl=it&text=${encodeURIComponent(cleanFa)}&op=translate`
  };
}

// ============================================================================
// Native iOS Audio Recorder with Acoustic Filters + Optional VAD + Live RMS
// ============================================================================
let activeRecorder = null;
let activeStream = null;
let recordedChunks = [];
let chosenMime = '';
let vadTimer = null;
let vadCtx = null;

function stopVad() {
  if (vadTimer) { clearInterval(vadTimer); vadTimer = null; }
  if (vadCtx) { try { vadCtx.close(); } catch (e) {} vadCtx = null; }
}

function pickRecorderMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
  for (const c of candidates) {
    try { if (MediaRecorder.isTypeSupported(c)) return c; } catch (e) {}
  }
  return '';
}

export async function startMicRecording(onAutoSilence, onLevel) {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    throw new Error('Microfono non accessibile in questo browser.');
  }
  stopActiveAudio();
  stopVad();
  activeStream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: true
    }
  });
  chosenMime = pickRecorderMime();
  recordedChunks = [];
  activeRecorder = chosenMime
    ? new MediaRecorder(activeStream, { mimeType: chosenMime })
    : new MediaRecorder(activeStream);
  activeRecorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
  };
  activeRecorder.start(200);

  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    vadCtx = new AudioCtx();
    const src = vadCtx.createMediaStreamSource(activeStream);
    const analyser = vadCtx.createAnalyser();
    analyser.fftSize = 1024;
    src.connect(analyser);
    const buf = new Uint8Array(analyser.fftSize);

    const startedAt = Date.now();
    let hasSpoken = false;
    let silenceStart = null;

    vadTimer = setInterval(() => {
      if (!activeRecorder) { stopVad(); return; }
      analyser.getByteTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) {
        const v = (buf[i] - 128) / 128;
        sum += v * v;
      }
      const rms = Math.sqrt(sum / buf.length);
      if (onLevel) onLevel(Math.min(1, rms * 6.5));
      const now = Date.now();

      if (rms > 0.022) {
        hasSpoken = true;
        silenceStart = null;
      } else if (hasSpoken && onAutoSilence) {
        if (!silenceStart) silenceStart = now;
        if (now - silenceStart > 1600) {
          stopVad();
          if (onLevel) onLevel(0);
          onAutoSilence();
        }
      } else if (now - startedAt > 11000 && onAutoSilence) {
        stopVad();
        if (onLevel) onLevel(0);
        onAutoSilence();
      }
    }, 80);
  } catch (e) {}
}

export function stopMicRecording() {
  stopVad();
  return new Promise((resolve, reject) => {
    if (!activeRecorder) { reject(new Error('Nessuna registrazione attiva.')); return; }
    const rec = activeRecorder;
    const stream = activeStream;
    rec.onstop = async () => {
      try {
        if (stream) stream.getTracks().forEach((t) => t.stop());
        const rawMime = (rec.mimeType || chosenMime || 'audio/mp4').split(';')[0];
        const rawBlob = new Blob(recordedChunks, { type: rawMime });
        activeRecorder = null; activeStream = null; recordedChunks = [];

        if (rawBlob.size < 350) {
          reject(new Error('Audio troppo breve: parla per almeno 1 secondo.'));
          return;
        }
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          const ctx = new AudioCtx();
          const arr = await rawBlob.arrayBuffer();
          const decoded = await ctx.decodeAudioData(arr);
          const ch0 = decoded.getChannelData(0);
          // 8kHz mono 16-bit WAV = 2x smaller & faster upload on mobile networks!
          const { data, rate } = downsampleFloat32(ch0, decoded.sampleRate, 8000);
          const pcmBytes = float32ToPcm16Bytes(data);
          const wavBlob = pcm16ToWavBlob(pcmBytes, rate);
          if (ctx.close) ctx.close().catch(() => {});
          const base64 = await blobToBase64(wavBlob);
          resolve({ base64, mimeType: 'audio/wav' });
          return;
        } catch (decodeErr) {
          const safeMime = rawMime === 'audio/mp4' ? 'audio/aac' : rawMime;
          const base64 = await blobToBase64(rawBlob);
          resolve({ base64, mimeType: safeMime });
        }
      } catch (e) { reject(e); }
    };
    if (rec.state === 'inactive') {
      rec.onstop();
    } else {
      rec.stop();
    }
  });
}
