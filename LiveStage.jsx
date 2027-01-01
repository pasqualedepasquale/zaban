import React, { useState, useRef, useEffect } from 'react';
import { Mic, MicOff, Keyboard, Volume2, RotateCcw, Send, Plus } from 'lucide-react';
import PersianGirihCanvas from './PersianGirihCanvas';

export default function LiveStage({
  msgs,
  sending,
  isRecording,
  isSpeaking,
  voiceLevel,
  autoSpeak,
  onToggleAutoSpeak,
  hasApiKey,
  onStartVoice,
  onStopVoice,
  onSendText,
  onPlayFa,
  onPlayIt,
  onReset,
  onOpenCapture,
  onOpenSettings
}) {
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const endRef = useRef(null);
  const holdTimerRef = useRef(null);
  const isHoldRef = useRef(false);
  const recStateRef = useRef(false);

  useEffect(() => {
    recStateRef.current = isRecording;
  }, [isRecording]);

  const canvasMode = isRecording ? 'listening' : (sending ? 'thinking' : (isSpeaking ? 'speaking' : 'idle'));

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [msgs, sending]);

  const submitDraft = () => {
    if (!draft.trim() || sending) return;
    onSendText(draft.trim());
    setDraft('');
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    if (sending) return;
    if (recStateRef.current) {
      onStopVoice();
      return;
    }
    isHoldRef.current = false;
    onStartVoice();
    holdTimerRef.current = setTimeout(() => {
      isHoldRef.current = true;
    }, 420);
  };

  const handlePointerUp = (e) => {
    e.preventDefault();
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (isHoldRef.current && recStateRef.current) {
      isHoldRef.current = false;
      onStopVoice();
    }
  };

  const statusText = isRecording
    ? 'Ti ascolto… parla in Farsi o italiano'
    : sending
      ? 'Rispondo in Farsi di Teheran…'
      : isSpeaking
        ? 'Parlo (tocca il microfono per interrompere)'
        : (hasApiKey ? 'Parla in Farsi o italiano · Tocca o tieni premuto' : 'Modalità guidata · Tocca ⚙ per Live AI');

  return (
    <div className="live-stage">
      <PersianGirihCanvas voiceLevel={voiceLevel} mode={canvasMode} />

      <div className="live-foreground">
        {/* Subtle Top Utility Row */}
        <div className="live-top-meta">
          <button
            type="button"
            className="dark-pill"
            onClick={() => (hasApiKey ? onToggleAutoSpeak() : onOpenSettings())}
          >
            <span className={`live-dot ${hasApiKey ? 'on' : ''}`} />
            <span>{hasApiKey ? `Auto-voce ${autoSpeak ? 'ON' : 'OFF'}` : 'Collega AI Live'}</span>
          </button>

          <button type="button" className="dark-pill" onClick={onReset} title="Nuova conversazione">
            <RotateCcw size={13} />
            <span>Nuova</span>
          </button>
        </div>

        {/* Scrollable Live Chat Feed */}
        <div className="live-middle-scroll">
          <div className="live-chat-feed">
            {msgs.map((m, idx) => {
              const isLatest = idx === msgs.length - 1;
              return (
                <div key={idx} className={`dark-turn ${m.who} ${isLatest ? 'latest' : ''}`}>
                  {m.who === 'user' ? (
                    <div className="dark-user-txt">{m.text}</div>
                  ) : (
                    <div>
                      {m.fa && <div className={isLatest ? 'live-fa-msg' : 'dark-fa-sm'}>{m.fa}</div>}
                      {m.trans && <div className={isLatest ? 'live-trans-msg' : 'dark-trans-sm'}>{m.trans}</div>}
                      {m.phon && <div className="live-phon" style={{ marginTop: 3 }}>{m.phon}</div>}
                      {m.it && <div className="dark-it-sm" style={{ marginTop: 4 }}>{m.it}</div>}
                      {m.corr && <div className="dark-corr">{m.corr}</div>}
                      <div className="row" style={{ gap: 10, marginTop: 8 }}>
                        {m.fa && (
                          <button type="button" className="dark-audio-btn" onClick={() => onPlayFa(m.fa)}>
                            <Volume2 size={13} /> Farsi
                          </button>
                        )}
                        {m.it && (
                          <button type="button" className="dark-audio-btn muted" onClick={() => onPlayIt(m.it)}>
                            IT
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {sending && (
              <div className="dark-turn ai latest">
                <div className="dark-it-sm">Sto elaborando la risposta in Farsi…</div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        </div>

        {/* Optional Keyboard Drawer */}
        {keyboardOpen && (
          <div className="dark-composer">
            <input
              type="text"
              className="dark-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitDraft()}
              placeholder="Scrivi in Farsi..."
              autoFocus
            />
            <button type="button" className="dark-send" onClick={submitDraft} disabled={sending}>
              <Send size={15} />
            </button>
          </div>
        )}

        {/* Bottom Central Voice Orb Control Dock (Hybrid Tap + Hold-to-Talk) */}
        <div className="orb-dock">
          <div className="orb-status">
            {isRecording ? (
              <button type="button" className="send-now-pill" onClick={onStopVoice}>
                <Send size={12} /> Invia ora
              </button>
            ) : statusText}
          </div>
          <div className="orb-row">
            <button
              type="button"
              className={`orb-side ${keyboardOpen ? 'active' : ''}`}
              onClick={() => setKeyboardOpen((v) => !v)}
              aria-label="Scrivi con tastiera"
              title="Scrivi con tastiera"
            >
              <Keyboard size={18} />
            </button>

            <button
              type="button"
              className={`voice-orb ${canvasMode}`}
              onPointerDown={handlePointerDown}
              onPointerUp={handlePointerUp}
              onContextMenu={(e) => e.preventDefault()}
              aria-label={isRecording ? 'Ferma e invia' : 'Parla in Farsi'}
            >
              <span className="orb-ring" style={{ transform: `scale(${1 + voiceLevel * 0.55})` }} />
              {isRecording ? <MicOff size={28} /> : <Mic size={28} />}
            </button>

            <button
              type="button"
              className="orb-side"
              onClick={onOpenCapture}
              aria-label="Salva nuova espressione"
              title="Salva nuova espressione"
            >
              <Plus size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
