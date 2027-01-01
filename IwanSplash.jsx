import React, { useEffect, useState } from 'react';
import ZabanLogo from './ZabanLogo';

// Architectural "Iwan" Opening Portal (1.15s) that unveils the Voice Stage on app launch.
// Runs once per session and can be skipped instantly with a single tap.
export default function IwanSplash({ onDone }) {
  const [phase, setPhase] = useState('enter'); // 'enter' | 'open'

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('open'), 720);
    const t2 = setTimeout(() => onDone(), 1250);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  return (
    <div
      className={`iwan-splash ${phase}`}
      onClick={onDone}
      role="presentation"
      aria-label="Apertura portale ZABĀN"
    >
      <div className="iwan-portal-mark">
        <ZabanLogo size={88} dark />
        <div className="iwan-title">ZABĀN <span className="fa-mark">زبان</span></div>
        <div className="iwan-sub">TEHRAN SPOKEN LAB</div>
      </div>
    </div>
  );
}
