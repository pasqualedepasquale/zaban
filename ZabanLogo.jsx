import React from 'react';

// ZABĀN v2.0 Architectural Monogram:
// Precision 100x100 Persian Four-Centered Ogival Arch (Qows-e Chahār-Markazī)
// enclosing a mathematically symmetric 3-tier Planar Muqarnas Vault Graph.
export default function ZabanLogo({ size = 34, dark = false }) {
  const frame = dark ? '#F4F1EA' : '#1A2028';
  const hairline = dark ? 'rgba(244,241,234,0.34)' : 'rgba(26,32,40,0.26)';
  const lapis = dark ? '#5EB5D9' : '#1D5B79';
  const plum = dark ? '#C84E68' : '#6E2C3B';
  const facetA = dark ? 'rgba(94,181,217,0.18)' : 'rgba(29,91,121,0.11)';
  const facetB = dark ? 'rgba(200,78,104,0.18)' : 'rgba(110,44,59,0.10)';

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="ZABĀN">
      {/* Outer precision Persian Ogival Arch (closed architectural molding, crisp mitered apex) */}
      <path
        d="M50 8 C31 19 18 35 18 55 L18 86 L24 86 L24 55 C24 38 35 24 50 14.8 C65 24 76 38 76 55 L76 86 L82 86 L82 55 C82 35 69 19 50 8 Z"
        fill={frame}
      />
      {/* Architectural plinth baseline */}
      <rect x="13" y="89.5" width="74" height="2.6" fill={hairline} />

      {/* Tier 1: Apex Muqarnas Kite (Bādām) — Lapis Blue */}
      <polygon points="50,21 60.5,36 50,47 39.5,36" fill={lapis} />

      {/* Tier 2: Symmetric Shoulder Muqarnas Facets */}
      <polygon points="39.5,36 50,47 37.5,61 28,48.5" fill={facetA} stroke={hairline} strokeWidth="1.4" strokeLinejoin="miter" />
      <polygon points="60.5,36 72,48.5 62.5,61 50,47" fill={facetA} stroke={hairline} strokeWidth="1.4" strokeLinejoin="miter" />

      {/* Tier 3: Central Vault Heart (Shamsa Nuqta) — Persian Plum/Crimson */}
      <polygon points="50,49.5 61.5,63.5 50,77.5 38.5,63.5" fill={plum} />

      {/* Lower Corner Muqarnas Sub-Facets tying vault to arch piers */}
      <polygon points="28,48.5 37.5,61 36,75 24,69" fill={facetB} stroke={hairline} strokeWidth="1.15" strokeLinejoin="miter" />
      <polygon points="72,48.5 76,69 64,75 62.5,61" fill={facetB} stroke={hairline} strokeWidth="1.15" strokeLinejoin="miter" />

      {/* Fine vertical axial construction rib */}
      <line x1="50" y1="21" x2="50" y2="47" stroke={dark ? 'rgba(17,21,28,0.32)' : 'rgba(245,243,238,0.45)'} strokeWidth="1.1" />
    </svg>
  );
}
