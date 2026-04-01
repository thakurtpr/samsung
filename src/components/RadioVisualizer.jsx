import React from 'react';

const RadioVisualizer = ({ isPlaying = false }) => {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '24px',
      margin: '20px 0',
      width: '100%'
    }}>
      {/* --- SPINNING VINYL DISC --- */}
      <div style={{
        width: '220px',
        height: '220px',
        borderRadius: '50%',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 0 60px rgba(34, 197, 94, 0.25)',
        animation: isPlaying ? 'vinyl-spin 6s linear infinite' : 'none',
        background: 'conic-gradient(from 0deg, #1a3a1a 0%, #2d5c20 15%, #8aaa30 28%, #c8d840 35%, #a0c030 42%, #4a7a20 55%, #1e4018 70%, #2a5020 85%, #1a3a1a 100%)',
        border: '2px solid rgba(255,255,255,0.08)',
      }}>
        {/* Glossy sheen overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse at 35% 30%, rgba(255,255,255,0.18) 0%, transparent 60%)',
          pointerEvents: 'none'
        }} />

        {/* Center hub */}
        <div style={{
          width: '90px',
          height: '90px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, #0d2010 0%, #081808 100%)',
          border: '1px solid rgba(255,255,255,0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1,
          position: 'relative',
          boxShadow: 'inset 0 0 20px rgba(0,0,0,0.8)'
        }}>
          {/* Mic/Radio SVG icon */}
          <svg width="52" height="52" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Mic body */}
            <rect x="9" y="2" width="6" height="11" rx="3" fill="#d4e870" />
            {/* Mic arc */}
            <path d="M5 11c0 3.866 3.134 7 7 7s7-3.134 7-7" stroke="#d4e870" strokeWidth="2" strokeLinecap="round" />
            {/* Stand */}
            <line x1="12" y1="18" x2="12" y2="21" stroke="#d4e870" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="21" x2="16" y2="21" stroke="#d4e870" strokeWidth="2" strokeLinecap="round" />
            {/* Sound waves */}
            <path d="M18.5 8.5c1 1.2 1.5 2.7 1.5 4" stroke="#d4e870" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
            <path d="M20.5 6.5c1.8 2 2.5 4.5 2.5 7" stroke="#d4e870" strokeWidth="1.8" strokeLinecap="round" opacity="0.4" />
          </svg>
        </div>
      </div>

      {/* --- SIGNAL BARS --- */}
      <div style={{
        display: 'flex',
        alignItems: 'flex-end',
        gap: '8px',
        height: '48px',
        marginTop: '-10px'
      }}>
        {[14, 22, 30, 40, 48].map((baseH, i) => (
          <div key={i} style={{
            width: '10px',
            background: 'linear-gradient(to bottom, #d4e870, #22C55E)',
            borderRadius: '3px 3px 2px 2px',
            height: isPlaying ? `${baseH}px` : `${baseH * 0.5}px`,
            animation: isPlaying ? `bar-dance-${i} ${0.6 + i * 0.1}s ease-in-out infinite` : 'none',
            animationDelay: `${i * 0.1}s`,
            boxShadow: '0 0 10px rgba(34, 197, 94, 0.35)',
            transition: 'height 0.3s ease'
          }} />
        ))}
      </div>

      <style>{`
        @keyframes vinyl-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes bar-dance-0 { 0%, 100% { height: 14px; } 50% { height: 28px; } }
        @keyframes bar-dance-1 { 0%, 100% { height: 22px; } 50% { height: 38px; } }
        @keyframes bar-dance-2 { 0%, 100% { height: 30px; } 50% { height: 48px; } }
        @keyframes bar-dance-3 { 0%, 100% { height: 40px; } 50% { height: 56px; } }
        @keyframes bar-dance-4 { 0%, 100% { height: 48px; } 50% { height: 62px; } }
      `}</style>
    </div>
  );
};

export default RadioVisualizer;
