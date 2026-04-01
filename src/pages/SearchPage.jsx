import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import { Search, Clock, Flame, Star, Delete, Eye } from 'lucide-react';

const KEYBOARD_LAYOUT = [
  ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
  ['M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X'],
  ['Y', 'Z', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
];

const RECENT = ['Holy Spirit', 'Prayer', '2026 Conference'];

const TRENDS = [
  'Holy Spirit', 'Prayer of Healing', 'Prophecy 2026', 'Sunday Worship',
  'Baptism of the Holy Spirit', 'Prophetic Conference', 'Fasting', 'Praise'
];

const POPULAR = [
  { img: '🔥', title: 'The Fire of the Holy Spirit', badge: 'NEW', category: 'Teaching', length: '52:30', views: '12.4K', color: '#102a1b', id: 101 },
  { img: '🙏', title: 'Midnight Prayer — Power', badge: 'NEW', progress: '65', category: 'Prayers', length: '38:15', views: '8.2K', color: '#0f172a', id: 102 },
  { img: '👑', title: 'Conference — Governing Nations', category: 'Conferences', length: '1:24:00', views: '21.1K', color: '#162339', id: 103 },
  { img: '✨', title: 'Testimony — Divine Healing', progress: '30', category: 'Testimonials', length: '28:45', views: '15.8K', color: '#0a171a', id: 104 },
  { img: '💡', title: 'The Prophetic Anointing', category: 'Teaching', length: '1:10:20', views: '9.7K', color: '#061623', id: 105 },
  { img: '🕊️', title: 'The Holy Spirit in You', category: 'Teaching', length: '45:00', views: '15K', color: '#2a1215', id: 106 },
  { img: '🎙️', title: 'Worship Session Live', category: 'Worship', length: '30:00', views: '20K', color: '#27272a', id: 107 },
  { img: '📖', title: 'Book of Revelation', category: 'Bible', length: '1:00:00', views: '5.4K', color: '#1e1b4b', id: 108 }
];

const SearchPage = ({ navigate, user }) => {
  const [focusSection, setFocusSection] = useState('searchBar');
  const [sidebarIndex, setSidebarIndex] = useState(5);

  const [kbRow, setKbRow] = useState(0);
  const [kbCol, setKbCol] = useState(0);

  const [recentIndex, setRecentIndex] = useState(0);
  const [trendIndex, setTrendIndex] = useState(0);
  const [popularIndex, setPopularIndex] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');

  const mainScrollRef = useRef(null);

  // Native Scroll Handling (Supports both TV Remote and Desktop Mouse)
  useEffect(() => {
    let newY = 0;
    if (focusSection === 'recent') newY = 180;
    if (focusSection === 'trends') newY = 320;
    if (focusSection === 'popular') newY = 560 + (Math.floor(popularIndex / 4) * 260);

    if (mainScrollRef.current) {
      if (focusSection === 'searchBar' || focusSection === 'keyboard' || focusSection === 'back') {
        mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        mainScrollRef.current.scrollTo({ top: newY, behavior: 'smooth' });
      }
    }
  }, [focusSection, kbRow, popularIndex]);

  useEffect(() => {
    document.body.tabIndex = "0";
    document.body.focus();

    const handleKey = (e) => {
      let key = e.key;
      if (e.keyCode === 37) key = 'ArrowLeft';
      else if (e.keyCode === 38) key = 'ArrowUp';
      else if (e.keyCode === 39) key = 'ArrowRight';
      else if (e.keyCode === 40) key = 'ArrowDown';
      else if (e.keyCode === 13) key = 'Enter';
      else if (e.keyCode === 10009 || e.keyCode === 461 || e.keyCode === 8) key = 'Backspace';

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
        e.preventDefault();
      }

      if (key === 'Backspace' || key === 'Escape') {
        navigate('home');
        return;
      }

      if (key === 'Enter') {
        if (focusSection === 'sidebar') {
          const menuItemsNavs = user 
            ? ['home', 'library', 'live', 'podcast', 'radio', 'search', 'settings', 'profile']
            : ['home', 'library', 'live', 'podcast', 'radio', 'search', 'profile', 'settings'];
          if (menuItemsNavs[sidebarIndex] !== 'search') navigate(menuItemsNavs[sidebarIndex]);
        } else if (focusSection === 'back') {
          navigate('home');
        } else if (focusSection === 'searchBar') {
          setFocusSection('keyboard');
          setKbRow(0); setKbCol(0);
        } else if (focusSection === 'keyboard') {
          if (kbRow === 3) {
            if (kbCol === 0) setSearchQuery(prev => prev + '@');
            else if (kbCol === 1) setSearchQuery(prev => prev + '.');
            else if (kbCol >= 2 && kbCol <= 5) setSearchQuery(prev => prev + ' '); // Space
            else if (kbCol >= 6 && kbCol <= 8) setSearchQuery(''); // Clear
            else console.log('Executing Search for: ', searchQuery); // Search
          } else {
            setSearchQuery(prev => prev + KEYBOARD_LAYOUT[kbRow][kbCol]);
          }
        }
        else if (focusSection === 'recent') console.log('Rec: ', RECENT[recentIndex]);
        else if (focusSection === 'trends') console.log('Trend: ', TRENDS[trendIndex]);
        else if (focusSection === 'popular') {
          navigate('details', { card: POPULAR[popularIndex] });
        }
        return;
      }

      let newSection = focusSection;
      let newKbRow = kbRow;
      let newKbCol = kbCol;
      let newRecent = recentIndex;
      let newTrend = trendIndex;
      let newPop = popularIndex;
      let newSidebar = sidebarIndex;

      switch (key) {
        case 'ArrowRight':
          if (focusSection === 'sidebar') newSection = 'searchBar';
          else if (focusSection === 'back') newSection = 'searchBar';
          else if (focusSection === 'keyboard') {
            if (kbRow === 3) {
              if (kbCol === 0) newKbCol = 1; // @ to .
              else if (kbCol === 1) newKbCol = 2; // . to Space
              else if (kbCol >= 2 && kbCol <= 5) newKbCol = 6; // Space to Clear
              else if (kbCol >= 6 && kbCol <= 8) newKbCol = 9; // Clear to Search
              // 9+ is Search bounds
            } else {
              if (kbCol < 11) newKbCol = kbCol + 1;
            }
          } else if (focusSection === 'recent') {
            if (recentIndex < RECENT.length - 1) newRecent = recentIndex + 1;
          } else if (focusSection === 'trends') {
            if (trendIndex < TRENDS.length - 1) newTrend = trendIndex + 1;
          } else if (focusSection === 'popular') {
            if (popularIndex < POPULAR.length - 1) newPop = popularIndex + 1;
          }
          break;

        case 'ArrowLeft':
          if (focusSection === 'searchBar') newSection = 'sidebar';
          else if (focusSection === 'back') newSection = 'sidebar';
          else if (focusSection === 'keyboard') {
            if (kbCol === 0) newSection = 'sidebar';
            else {
              if (kbRow === 3) {
                if (kbCol >= 9) newKbCol = 6; // Search to Clear
                else if (kbCol >= 6) newKbCol = 2; // Clear to Space
                else if (kbCol >= 2) newKbCol = 1; // Space to .
                else if (kbCol === 1) newKbCol = 0; // . to @
              } else newKbCol = kbCol - 1;
            }
          } else if (focusSection === 'recent') {
            if (recentIndex === 0) newSection = 'sidebar';
            else newRecent = recentIndex - 1;
          } else if (focusSection === 'trends') {
            if (trendIndex === 0) newSection = 'sidebar';
            else newTrend = trendIndex - 1;
          } else if (focusSection === 'popular') {
            if (popularIndex === 0) newSection = 'sidebar';
            else newPop = popularIndex - 1;
          }
          break;

        case 'ArrowDown':
          if (focusSection === 'sidebar') {
            newSidebar = Math.min(7, sidebarIndex + 1);
          } else if (focusSection === 'back') {
            newSection = 'searchBar';
          } else if (focusSection === 'searchBar') {
            newSection = 'keyboard';
          } else if (focusSection === 'keyboard') {
            if (kbRow < 3) newKbRow = kbRow + 1;
            else newSection = 'recent';
          } else if (focusSection === 'recent') {
            newSection = 'trends';
          } else if (focusSection === 'trends') {
            newSection = 'popular';
          } else if (focusSection === 'popular') {
            if (popularIndex + 4 < POPULAR.length) newPop = popularIndex + 4;
            else newPop = POPULAR.length - 1;
          }
          break;

        case 'ArrowUp':
          if (focusSection === 'sidebar') {
            newSidebar = Math.max(0, sidebarIndex - 1);
          } else if (focusSection === 'searchBar') {
            newSection = 'back';
          } else if (focusSection === 'keyboard') {
            if (kbRow > 0) newKbRow = kbRow - 1;
            else newSection = 'searchBar';
          } else if (focusSection === 'recent') {
            newSection = 'keyboard';
            newKbRow = 3; newKbCol = 0;
          } else if (focusSection === 'trends') {
            newSection = 'recent';
          } else if (focusSection === 'popular') {
            if (popularIndex >= 4) newPop = popularIndex - 4;
            else newSection = 'back';
          }
          break;

        default: break;
      }

      setFocusSection(newSection);
      setKbRow(newKbRow); setKbCol(newKbCol);
      setRecentIndex(newRecent);
      setTrendIndex(newTrend);
      setPopularIndex(newPop);
      setSidebarIndex(newSidebar);
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    focusSection, kbRow, kbCol, recentIndex, trendIndex, popularIndex,
    sidebarIndex, searchQuery, navigate, user
  ]);

  return (
    <div style={{
      width: '100vw', height: '100vh',
      backgroundColor: '#020408', color: '#ffffff',
      display: 'flex', overflow: 'hidden',
      fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif'
    }}>
      <Sidebar
        focus={{ section: focusSection === 'sidebar' ? 'sidebar' : null, rowIndex: sidebarIndex }}
        navigate={navigate} activePage="search" user={user}
      />

      {/* MASTER SCROLL WRAPPER (Now Native scrollable via Mouse Wheel!) */}
      <div
        ref={mainScrollRef}
        style={{
          flex: 1, marginLeft: '80px', overflowY: 'auto', overflowX: 'hidden',
          scrollbarWidth: 'none', msOverflowStyle: 'none'
        }}
      >
        <style>{`div::-webkit-scrollbar { display: none; }`}</style>

        <div style={{
          display: 'flex', flexDirection: 'column', padding: '48px 64px 100px 64px', gap: '32px',
          minHeight: '150vh'
        }}>

          {/* HEADER HEADER */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '-4px' }}>
            <div
              tabIndex={0}
              onClick={() => navigate('home')}
              style={{
                width: "48px", height: "48px", borderRadius: "12px",
                display: "flex", alignItems: "center", justifyContent: "center",
                background: focusSection === "back" ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.05)",
                border: focusSection === "back" ? "2px solid #22c55e" : "1px solid rgba(255,255,255,0.08)",
                cursor: 'pointer', fontSize: '24px', fontWeight: 'bold',
                transform: focusSection === "back" ? "scale(1.05)" : "scale(1)",
                boxShadow: focusSection === "back" ? "0 0 20px rgba(34,197,94,0.3)" : "none",
                transition: "all 0.2s ease"
              }}
            >←</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Search size={28} color="#fff" />
                <h1 style={{ margin: 0, fontSize: '30px', fontWeight: 'bold' }}>Research</h1>
              </div>
              <p style={{ margin: 0, color: '#64748b', fontSize: '15px' }}>Find your spiritual content</p>
            </div>
          </div>

          {/* SEARCH INPUT BAR (Compacted Height) */}
          <div style={{
            width: '100%', maxWidth: '1400px', height: '60px', borderRadius: '30px',
            background: '#0a1118', border: focusSection === 'searchBar' ? '3px solid #22c55e' : '2px solid rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', padding: '0 24px', boxSizing: 'border-box',
            transform: focusSection === 'searchBar' ? 'scale(1.01)' : 'scale(1)',
            boxShadow: focusSection === 'searchBar' ? '0 0 30px rgba(34,197,94,0.15)' : 'none',
            transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)', cursor: 'pointer'
          }}>
            <span style={{ fontSize: '18px', color: searchQuery ? '#fff' : '#475569' }}>
              {searchQuery || 'Search for content...'}
            </span>
            {focusSection === 'searchBar' && (
              <span style={{ color: '#22c55e', marginLeft: '4px', fontSize: '20px', animation: 'blink 1s step-end infinite' }}>|</span>
            )}
          </div>

          {/* INLINE TV KEYBOARD MATRIX (Compacted) */}
          <div style={{
            background: '#0a1118', borderRadius: '20px', padding: '24px 32px',
            border: '1px solid rgba(255,255,255,0.05)', maxWidth: '1400px',
            display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box'
          }}>
            <h3 style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#64748b', letterSpacing: '2px', fontWeight: 'bold' }}>TV KEYBOARD</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'center' }}>
              {KEYBOARD_LAYOUT.map((rowArr, rId) => (
                <div key={rId} style={{ display: 'flex', gap: '12px' }}>
                  {rowArr.map((kChar, cId) => {
                    const isFoc = focusSection === 'keyboard' && kbRow === rId && kbCol === cId;
                    return (
                      <div key={cId} style={{
                        width: '56px', height: '56px', borderRadius: '12px',
                        background: isFoc ? '#22c55e' : '#1e293b',
                        color: isFoc ? '#000' : '#fff', fontSize: '22px', fontWeight: 'bold',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transform: isFoc ? 'scale(1.15) translateY(-2px)' : 'scale(1)',
                        boxShadow: isFoc ? '0 10px 20px rgba(34,197,94,0.3)' : 'none',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)', border: '1px solid rgba(255,255,255,0.05)'
                      }}>
                        {kChar}
                      </div>
                    );
                  })}
                </div>
              ))}

              {/* ACTION ROW (Row 3 - Added '@' and '.' precisely scaling width!) */}
              <div style={{ display: 'flex', gap: '12px', width: '100%', maxWidth: '912px', justifyContent: 'center' }}>
                <div style={{
                  flex: 1, minWidth: '56px', height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 0) ? '#22c55e' : '#1e293b',
                  color: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 0) ? '#000' : '#fff', fontSize: '22px', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                  transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 0) ? 'scale(1.1)' : 'none',
                  boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 0) ? '0 10px 20px rgba(34,197,94,0.3)' : 'none'
                }}>@</div>

                <div style={{
                  flex: 1, minWidth: '56px', height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 1) ? '#22c55e' : '#1e293b',
                  color: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 1) ? '#000' : '#fff', fontSize: '22px', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                  transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 1) ? 'scale(1.1)' : 'none',
                  boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 1) ? '0 10px 20px rgba(34,197,94,0.3)' : 'none'
                }}>.</div>

                <div style={{
                  flex: 5, height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 2 && kbCol <= 5) ? '#22c55e' : '#1e293b',
                  color: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 2 && kbCol <= 5) ? '#000' : '#fff', fontSize: '18px', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s',
                  transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 2 && kbCol <= 5) ? 'scale(1.05)' : 'none',
                  boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 2 && kbCol <= 5) ? '0 10px 20px rgba(34,197,94,0.3)' : 'none'
                }}>Space</div>

                <div style={{
                  flex: 3, height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 6 && kbCol <= 8) ? '#22c55e' : '#1e293b',
                  color: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 6 && kbCol <= 8) ? '#000' : '#fff', fontSize: '16px', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s',
                  transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 6 && kbCol <= 8) ? 'scale(1.05)' : 'none',
                  boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 6 && kbCol <= 8) ? '0 10px 20px rgba(34,197,94,0.3)' : 'none'
                }}>
                  <Delete size={18} /> Clear
                </div>

                <div style={{
                  flex: 4, height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 9) ? '#4ade80' : '#166534',
                  color: '#000', fontSize: '18px', fontWeight: 'bold',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s',
                  transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 9) ? 'scale(1.05)' : 'none',
                  boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 9) ? '0 10px 20px rgba(74,222,128,0.5)' : 'none'
                }}>
                  <Search size={18} color="#000" /> Search
                </div>
              </div>
            </div>
          </div>

          {/* RECENT BLOCK */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingRight: '60px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '22px', fontWeight: 'bold' }}>
              <Clock color="#64748b" size={24} /> Recent Research
            </div>
            <div style={{ display: 'flex', gap: '14px' }}>
              {RECENT.map((rec, idx) => {
                const isFoc = focusSection === 'recent' && recentIndex === idx;
                return (
                  <div key={idx} style={{
                    padding: '10px 20px', borderRadius: '30px',
                    background: isFoc ? '#22c55e' : 'rgba(255,255,255,0.05)',
                    color: isFoc ? '#000' : '#e2e8f0', fontSize: '15px', fontWeight: 'bold',
                    display: 'flex', alignItems: 'center', gap: '8px',
                    border: isFoc ? '1px solid transparent' : '1px solid rgba(255,255,255,0.1)',
                    transform: isFoc ? 'scale(1.1)' : 'scale(1)',
                    boxShadow: isFoc ? '0 0 20px rgba(34,197,94,0.3)' : 'none',
                    transition: 'all 0.2s'
                  }}>
                    <Clock size={16} /> {rec}
                  </div>
                );
              })}
            </div>
          </div>

          {/* TRENDS BLOCK */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingRight: '60px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '22px', fontWeight: 'bold' }}>
              <Flame color="#ef4444" fill="#ef4444" size={24} /> Trends
            </div>
            <div style={{
              display: 'flex', gap: '16px',
              transform: `translateX(${trendIndex > 5 ? (trendIndex - 5) * -180 : 0}px)`,
              transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
            }}>
              {TRENDS.map((tr, idx) => {
                const isFoc = focusSection === 'trends' && trendIndex === idx;
                return (
                  <div key={idx} style={{
                    padding: '12px 24px', borderRadius: '30px',
                    background: isFoc ? '#22c55e' : 'rgba(255,255,255,0.05)',
                    color: isFoc ? '#000' : '#e2e8f0', fontSize: '15px', fontWeight: 'bold',
                    border: isFoc ? '1px solid transparent' : '1px solid rgba(255,255,255,0.1)',
                    transform: isFoc ? 'scale(1.1)' : 'scale(1)',
                    boxShadow: isFoc ? '0 0 20px rgba(34,197,94,0.3)' : 'none',
                    transition: 'all 0.2s', whiteSpace: 'nowrap'
                  }}>
                    {tr}
                  </div>
                );
              })}
            </div>
          </div>

          {/* POPULAR CARDS GRID: Exactly 4 Cards per row natively CSS Grid */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', paddingRight: '60px', paddingBottom: '100px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '22px', fontWeight: 'bold' }}>
              <Star color="#eab308" fill="#eab308" size={24} /> Popular right now
            </div>
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', paddingLeft: '8px', paddingTop: '8px'
            }}>
              {POPULAR.map((pop, idx) => {
                const isFoc = focusSection === 'popular' && popularIndex === idx;
                return (
                  <div key={idx} style={{
                    width: '100%', height: '240px', borderRadius: '24px',
                    background: pop.color, padding: '24px', boxSizing: 'border-box',
                    display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                    border: isFoc ? '3px solid #22c55e' : '1px solid rgba(255,255,255,0.05)',
                    transform: isFoc ? 'scale(1.05)' : 'scale(1)',
                    boxShadow: isFoc ? '0 20px 40px rgba(34,197,94,0.3)' : 'none',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', position: 'relative', overflow: 'hidden'
                  }}>
                    <div style={{ position: 'absolute', bottom: 0, left: 0, height: '4px', background: '#eab308', width: pop.progress ? `${pop.progress}%` : '0%' }} />

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      {pop.badge && (
                        <div style={{ background: '#22c55e', color: '#000', padding: '4px 12px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                          {pop.badge}
                        </div>
                      )}
                      {pop.progress && !pop.badge && <div />}
                      {pop.progress && (
                        <div style={{ background: 'rgba(234,179,8,0.2)', color: '#eab308', padding: '4px 12px', borderRadius: '12px', fontSize: '11px', fontWeight: 'bold' }}>
                          {pop.progress}%
                        </div>
                      )}
                    </div>

                    <div style={{ fontSize: '64px', textAlign: 'center', marginTop: '-10px', filter: 'drop-shadow(0 10px 10px rgba(0,0,0,0.5))' }}>
                      {pop.img}
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {pop.title}
                      </h3>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#94a3b8', fontSize: '12px', fontWeight: 'bold' }}>
                        <span style={{ color: '#38bdf8' }}>{pop.category}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Clock size={12} /> {pop.length}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Eye size={12} /> {pop.views}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default SearchPage;
