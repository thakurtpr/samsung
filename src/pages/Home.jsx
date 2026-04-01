import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useRemoteNavigation } from '../hooks/useRemoteNavigation';
import {
  Home, Film, Tv, Mic, Radio, Search, User, Settings,
  Play, Plus, Share2, Users, ArrowRight
} from 'lucide-react';
import Sidebar, { SIDEBAR_ITEMS } from '../components/Sidebar';

// ============================================
// CONSTANTS
// ============================================
const SIDEBAR_WIDTH = 90;
const CARDS_PER_ROW = 5;
const CARD_GAP = 16;

// ============================================
// DATA GENERATION
// ============================================
const generateCards = (count, startId) => {
  return Array.from({ length: count }).map((_, i) => ({
    id: startId + i,
    title: `Spiritual Series ${startId + i + 1}`,
    category: i % 2 === 0 ? 'Sermon' : 'Exclusive',
    color: i % 2 === 0 ? '#10b981' : '#f59e0b',
    duration: `${Math.floor(Math.random() * 40 + 10)} m`,
    views: `${Math.floor(Math.random() * 100 + 10)}K`,
    emoji: ['📖', '🙏', '🔥', '✨', '🎧', '💡'][i % 6],
    progress: i % 3 === 0 ? 45 : 0
  }));
};

// Generate 24 cards total, displayed in 4 rows of 6
const allCards = generateCards(24, 0);

const rowTitles = [
  'Resume Reading',
  'New Content',
  'Popular Right Now',
  'Recommended for You'
];



// ============================================
// MAIN HOME COMPONENT
// ============================================
export default function HomeTV({ navigate, savedFocus, user }) {
  // Use the unified navigation hook
  const { rowIndex, colIndex } = useRemoteNavigation('home', savedFocus?.rowIndex || 1, savedFocus?.colIndex || 1);

  // Derive focused section for legacy rendering compatibility
  const focusedIndex = useMemo(() => {
    if (colIndex === 0) return { section: 'sidebar', row: 0, col: rowIndex };
    if (rowIndex === 0) return { section: 'live', row: 0, col: 0 };
    if (rowIndex === 1) return { section: 'hero', row: 0, col: colIndex - 1 };
    return { section: 'row', row: rowIndex - 2, col: colIndex - 1 };
  }, [rowIndex, colIndex]);

  // Ref for scroll container
  const mainContentRef = useRef(null);

  // Scroll to focused element using scrollIntoView
  const scrollToFocusedElement = useCallback((section, row) => {
    if (!mainContentRef.current) return;

    if (section === 'live' || section === 'hero') {
      mainContentRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (section === 'row') {
      const rowElement = document.getElementById(`row-${row}`);
      if (rowElement) {
        rowElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, []);

  // Handle Enter key and other actions via custom events from the hook
  useEffect(() => {
    const handleRemoteEnter = (e) => {
      const { rowIndex: r, colIndex: c } = e.detail;
      const { section, row, col } = (r === 0 && c === 0) ? { section: 'sidebar', row: 0, col: r } : // Simplified sidebar mapping
                                    (c === 0) ? { section: 'sidebar', row: 0, col: r } :
                                    (r === 0) ? { section: 'live', row: 0, col: 0 } :
                                    (r === 1) ? { section: 'hero', row: 0, col: c - 1 } :
                                    { section: 'row', row: r - 2, col: c - 1 };

      if (section === 'row') {
        const cardIndex = row * CARDS_PER_ROW + col;
        const card = allCards[cardIndex];
        if (card && navigate) {
          navigate('details', { card, focusPosition: { rowIndex: r, colIndex: c } });
        }
      } else if (section === 'hero') {
        if (col === 0 && navigate) navigate('player');
        else if (col === 1) console.log('My List Action');
        else if (col === 2) console.log('Share Action');
      } else if (section === 'live') {
        if (navigate) navigate('live');
      } else if (section === 'sidebar') {
        const items = user ? SIDEBAR_ITEMS.filter(item => item.nav !== 'profile').concat({ nav: 'profile' }) : SIDEBAR_ITEMS;
        const item = items[col];
        if (item && navigate) navigate(item.nav);
      }
    };

    const handleRemoteBack = () => {
      if (navigate) navigate('home');
    };

    document.addEventListener('remote-enter', handleRemoteEnter);
    document.addEventListener('remote-back', handleRemoteBack);
    return () => {
      document.removeEventListener('remote-enter', handleRemoteEnter);
      document.removeEventListener('remote-back', handleRemoteBack);
    };
  }, [navigate, user]);

  // Sync scroll on focus change
  useEffect(() => {
    scrollToFocusedElement(focusedIndex.section, focusedIndex.row);
  }, [focusedIndex, scrollToFocusedElement]);

  // ============================================
  // FOCUS STYLE HELPERS
  // ============================================
  const getFocusStyle = useCallback((targetSection, targetRow, targetCol) => {
    const { section, row, col } = focusedIndex;

    const isFocused = section === targetSection && row === targetRow && col === targetCol;

    return {
      isFocused,
      focusStyle: isFocused ? {
        outline: 'none',
        border: '2px solid #22c55e',
        transform: 'scale(1.08)',
        zIndex: 2,
        boxShadow: '0 0 20px rgba(34, 197, 94, 0.5)'
      } : {
        outline: 'none',
        border: 'none',
        transform: 'scale(1)',
        zIndex: 1,
        boxShadow: 'none'
      }
    };
  }, [focusedIndex]);

  // ============================================
  // RENDER COMPONENTS
  // ============================================

  // Hero Section
  const renderHero = () => {
    // Only used to check if ANY hero element is focused here, no ...focusStyle
    const { isFocused } = getFocusStyle('hero', 0, 0);

    return (
      <div
        id="hero-section"
        tabIndex={0}
        style={{
          width: '100%',
          height: '420px',
          borderRadius: '24px',
          position: 'relative',
          overflow: 'hidden',
          backgroundColor: '#111',
          boxSizing: 'border-box',
          outline: 'none'
        }}
      >
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url("https://images.unsplash.com/photo-1510590337019-5ef8d3d32116?q=80&w=2070&auto=format&fit=crop")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.6
        }} />

        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(90deg, #05070a 10%, rgba(5,7,10,0.8) 45%, transparent 100%)'
        }} />

        <div style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: '700px',
          padding: '50px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          height: '100%',
          boxSizing: 'border-box'
        }}>
          <h1 style={{
            fontSize: '52px',
            fontWeight: '800',
            lineHeight: '1.2',
            margin: '0 0 16px 0',
            color: '#fff'
          }}>
            The 7 Spirits of God
          </h1>

          <p style={{
            fontSize: '16px',
            color: '#9ca3af',
            margin: '0 0 24px 0',
            lineHeight: '1.5'
          }}>
            A profound exploration of the divine nature, uncovering the hidden truths and profound mysteries of the Holy Spirit.
          </p>

          <div style={{
            display: 'flex',
            gap: '20px',
            alignItems: 'center',
            color: '#d1d5db',
            fontSize: '14px',
            fontWeight: '600',
            marginBottom: '40px'
          }}>
            <span>2024</span><span>•</span><span>7 Episodes</span><span>•</span><span style={{ color: '#22c55e' }}>Premium Feature</span>
          </div>

          {/* Hero Buttons */}
          <div style={{ display: 'flex', gap: '16px' }}>
            <HeroButton
              icon={Play}
              text="Watch Now"
              isPrimary
              isFocused={focusedIndex.section === 'hero' && focusedIndex.col === 0}
            />
            <HeroButton
              icon={Plus}
              text="My List"
              isFocused={focusedIndex.section === 'hero' && focusedIndex.col === 1}
            />
            <HeroButton
              icon={Share2}
              text="Share"
              isFocused={focusedIndex.section === 'hero' && focusedIndex.col === 2}
            />
          </div>
        </div>
      </div>
    );
  };

  // Hero Button Component
  const HeroButton = ({ icon: Icon, text, isPrimary, isFocused }) => (
    <div
      tabIndex={0}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '14px 26px',
        borderRadius: '12px',
        backgroundColor: isPrimary ? '#22c55e' : 'rgba(255,255,255,0.1)',
        color: isPrimary ? '#000' : '#fff',
        fontWeight: '700',
        fontSize: '18px',
        transform: isFocused ? 'scale(1.08)' : 'scale(1)',
        border: isFocused ? '2px solid #22c55e' : 'none',
        boxShadow: isFocused ? '0 0 20px rgba(34,197,94,0.5)' : 'none',
        transition: 'all 0.2s ease',
        outline: 'none'
      }}
    >
      <Icon size={22} fill={isPrimary ? '#000' : 'none'} />
      {text}
    </div>
  );

  // Card Row Component - FIXED: Exactly 6 cards per row using CSS Grid
  const renderCardRow = (rowIndex, rowTitle) => {
    const startIndex = rowIndex * CARDS_PER_ROW;
    const rowCards = allCards.slice(startIndex, startIndex + CARDS_PER_ROW);

    if (rowCards.length === 0) return null;

    return (
      <div
        key={rowIndex}
        id={`row-${rowIndex}`}
        style={{
          marginBottom: '30px'
        }}
      >
        <h3 style={{
          color: '#ffffff',
          fontSize: '24px',
          fontWeight: 'bold',
          margin: '0 0 16px 0'
        }}>
          {rowTitle}
        </h3>

        {/* FIXED: CSS Grid with exact 6 fractional columns + safe bleed margins */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: `${CARD_GAP}px`,
          width: 'calc(100% + 32px)',
          margin: '-16px',
          padding: '16px',
          boxSizing: 'border-box'
        }}>
          {rowCards.map((card, colIdx) => {
            const { isFocused, focusStyle } = getFocusStyle('row', rowIndex, colIdx);

            return (
              <div
                key={card.id}
                id={`card-${rowIndex}-${colIdx}`}
                onClick={() => {
                  if (navigate) {
                    navigate('details', { card, focusPosition: { rowIndex, colIndex } });
                  }
                }}
                style={{
                  width: '100%',
                  height: '160px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  background: 'linear-gradient(145deg, #121822, #0a0e14)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  padding: '16px',
                  boxSizing: 'border-box',
                  cursor: 'pointer',
                  position: 'relative',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                  ...focusStyle
                }}
              >
                {/* Top row: emoji + category badge */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '24px' }}>{card.emoji}</span>
                  <span style={{
                    backgroundColor: card.color + '40',
                    color: card.color,
                    padding: '4px 8px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}>
                    {card.category}
                  </span>
                </div>

                {/* Play button — only visible on focus */}
                {isFocused && (
                  <div style={{
                    position: 'absolute',
                    top: '50%', left: '50%',
                    transform: 'translate(-50%, -50%)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <div style={{
                      background: '#22c55e',
                      borderRadius: '50%',
                      width: '42px', height: '42px',
                      border: '2px solid #4ade80',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: '0 0 24px rgba(34,197,94,0.9), 0 0 48px rgba(34,197,94,0.4)'
                    }}>
                      <Play fill="#000" color="#000" size={17} style={{ marginLeft: '2px' }} />
                    </div>
                  </div>
                )}

                {/* Bottom: title + meta */}
                <div>
                  <h4 style={{
                    margin: '0 0 4px 0',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    color: '#fff',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}>
                    {card.title}
                  </h4>
                  <div style={{ display: 'flex', gap: '8px', fontSize: '12px', color: '#9ca3af' }}>
                    <span>{card.duration}</span>
                    <span>•</span>
                    <span>{card.views}</span>
                  </div>
                </div>

                {/* Progress bar track — always visible rail */}
                <div style={{
                  position: 'absolute', bottom: 0, left: 0, right: 0,
                  height: '4px', backgroundColor: 'rgba(255,255,255,0.15)'
                }}>
                  {card.progress > 0 && (
                    <div style={{
                      width: `${card.progress}%`,
                      height: '100%',
                      background: 'linear-gradient(90deg, #16a34a, #22c55e, #86efac)',
                      borderRadius: '0 2px 2px 0'
                    }} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ============================================
  // MAIN RENDER
  // ============================================
  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #05070a 0%, #0a0d14 100%)',
      color: '#ffffff',
      fontFamily: '"SF Pro Display", -apple-system, sans-serif',
      display: 'flex',
      overflow: 'hidden',
      boxSizing: 'border-box'
    }}>
      {/* SIDEBAR - Fixed 90px, flush to left */}
      <Sidebar
        focus={{ section: focusedIndex.section === 'sidebar' ? 'sidebar' : null, rowIndex: focusedIndex.col }}
        navigate={navigate} activePage="home" user={user}
      />

      {/* MAIN CONTENT - With proper spacing from sidebar */}
      <main
        ref={mainContentRef}
        style={{
          flex: 1,
          marginLeft: `${SIDEBAR_WIDTH}px`,
          padding: '20px 40px',
          height: '100vh',
          overflowY: 'auto',
          overflowX: 'hidden',
          boxSizing: 'border-box',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none'
        }}
      >
        <style>{`
          main::-webkit-scrollbar { display: none; }
        `}</style>

        {/* Live Banner */}
        <div style={{
          marginBottom: '16px',
          width: '100%',
          paddingTop: '20px',
          display: 'flex',
          justifyContent: 'center'
        }}>
          {(() => {
            const { isFocused, focusStyle } = getFocusStyle('live', 0, 0);
            return (
              <div
                id="live-banner"
                tabIndex={0}
                onClick={() => {
                  if (navigate) navigate('live');
                }}
                style={{
                  width: '100%',
                  height: '60px',
                  borderRadius: '14px',
                  background: 'linear-gradient(90deg, #7f1d1d, #b91c1c)',
                  border: isFocused ? '2px solid #22c55e' : '1px solid rgba(220, 38, 38, 0.3)',
                  boxShadow: isFocused ? '0 0 20px rgba(34,197,94,0.5)' : 'none',
                  transform: isFocused ? 'scale(1.02)' : 'scale(1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 20px',
                  boxSizing: 'border-box',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  zIndex: isFocused ? 2 : 1
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <span style={{
                    backgroundColor: '#fff',
                    color: '#b91c1c',
                    padding: '4px 10px',
                    borderRadius: '12px',
                    fontWeight: 'bold',
                    fontSize: '11px',
                    letterSpacing: '1px'
                  }}>
                    LIVE
                  </span>
                  <span style={{ fontSize: '18px', fontWeight: '800', color: '#fff' }}>
                    Sunday Worship LIVE
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#fca5a5', marginLeft: '20px' }}>
                    <Users size={14} /> 12.4K Watching
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: '14px', color: '#fff' }}>
                  Join Now <ArrowRight size={16} />
                </div>
              </div>
            );
          })()}
        </div>

        {/* HERO SECTION */}
        {renderHero()}

        {/* CONTENT ROWS - Exactly 6 cards per row */}
        <div style={{
          marginTop: '30px',
          width: '100%'
        }}>
          {rowTitles.map((title, index) => renderCardRow(index, title))}
        </div>

        {/* Bottom padding for comfortable scrolling */}
        <div style={{ height: '100px' }} />
      </main>
    </div>
  );
}
