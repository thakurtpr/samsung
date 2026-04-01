import React, { useEffect, useRef } from 'react';
import { Play } from 'lucide-react';

const VideoCard = ({ item, isFocused, onEnter }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    if (!isFocused) return;

    const handleEnter = () => {
      if (onEnter) onEnter(item);
    };

    document.addEventListener('remote-enter', handleEnter);
    return () => document.removeEventListener('remote-enter', handleEnter);
  }, [isFocused, onEnter, item]);

  return (
    <div
      ref={cardRef}
      style={{
        background: "linear-gradient(145deg, #020408, #0a1520)",
        borderRadius: "16px",
        overflow: "hidden",
        padding: "16px",
        minHeight: "220px",
        border: isFocused ? "1px solid rgba(34,197,94,0.5)" : "1px solid rgba(34,197,94,0.1)",
        transition: "all 250ms cubic-bezier(0.33, 1, 0.68, 1)",
        transform: isFocused ? "scale(1.08)" : "scale(1)",
        boxShadow: isFocused ? "0 8px 32px rgba(0, 0, 0, 0.6), 0 0 0 2px rgba(34,197,94,0.5), 0 0 30px rgba(34,197,94,0.3)" : "none",
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        boxSizing: 'border-box'
      }}
    >
      {/* NEW Badge */}
      {item.isNew && (
        <div style={{
          position: 'absolute',
          top: '16px',
          left: '16px',
          background: '#22C55E',
          color: '#020408',
          padding: '4px 10px',
          borderRadius: '6px',
          fontSize: '12px',
          fontWeight: 'bold',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          zIndex: 20
        }}>
          NEW
        </div>
      )}

      {/* Progress Match Badge */}
      {item.progress > 0 && (
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          background: 'rgba(234, 179, 8, 0.15)',
          color: '#EAB308',
          border: '1px solid rgba(234, 179, 8, 0.4)',
          padding: '4px 10px',
          borderRadius: '6px',
          fontSize: '12px',
          fontWeight: 'bold',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          zIndex: 20
        }}>
          {item.progress}%
        </div>
      )}

      {/* Center Icon / Thumbnail Area */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
        padding: '24px 0',
        position: 'relative'
      }}>
        <span style={{ fontSize: '56px', zIndex: 10, transition: 'opacity 0.3s', opacity: isFocused ? 0.3 : 1 }}>
          {item.type === 'Teaching' ? '📚' : item.type === 'Conferences' ? '🎙️' : '🙏'}
        </span>

        {/* Play Button Overlay */}
        <div style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          opacity: isFocused ? 1 : 0,
          transition: 'opacity 0.3s ease',
          zIndex: 15
        }}>
          <div style={{
            background: 'rgba(34, 197, 94, 0.2)',
            borderRadius: '50%',
            padding: '12px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            border: '2px solid #22c55e'
          }}>
            <Play fill="#ffffff" color="#ffffff" size={32} />
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div style={{ zIndex: 10, marginTop: 'auto', position: 'relative' }}>
        <h3 style={{
          margin: '0 0 6px 0',
          fontSize: '22px',
          fontWeight: 'bold',
          fontFamily: "'Outfit', sans-serif",
          color: '#ffffff',
          textShadow: '0 2px 4px rgba(0,0,0,0.5)'
        }}>
          {item.title}
        </h3>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
          <span style={{
            color: '#22C55E',
            fontSize: '14px',
            fontWeight: '600',
            fontFamily: "'Plus Jakarta Sans', sans-serif"
          }}>
            {item.type}
          </span>
        </div>
        <div style={{
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          marginBottom: item.progress > 0 ? '12px' : '0'
        }}>
          <span style={{ color: '#d1d5db', fontSize: '15px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>⏱ {item.duration}</span>
          <span style={{ color: '#d1d5db', fontSize: '15px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>👁 {item.views}</span>
        </div>

        {/* Progress Bar */}
        {item.progress > 0 && (
          <div style={{
            width: '100%',
            height: '6px',
            backgroundColor: 'rgba(255,255,255,0.1)',
            borderRadius: '3px',
            overflow: 'hidden',
            marginTop: '8px'
          }}>
            <div style={{
              height: '100%',
              width: `${item.progress}%`,
              background: 'linear-gradient(90deg, #00ff87, #faff00)',
              borderRadius: '3px',
              transition: 'width 300ms ease'
            }} />
          </div>
        )}
      </div>

      {/* Focus Blur Overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.3)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        opacity: isFocused ? 1 : 0,
        transition: 'opacity 300ms ease',
        pointerEvents: 'none',
        zIndex: 2
      }} />

      {/* Background overlay for darkening */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(2,4,8,0.95), transparent)', pointerEvents: 'none', zIndex: 1 }} />
    </div>
  );
};

export default VideoCard;
