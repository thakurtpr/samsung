import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { Film, Clock, Eye, Flame, Play, Sparkles, Delete, Search, Loader2 } from 'lucide-react';

const KEYBOARD_LAYOUT = [
  ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'],
  ['M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X'],
  ['Y', 'Z', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9']
];

const CATEGORIES = [
  { name: 'All', count: 12 },
  { name: 'Teaching', count: 4 },
  { name: 'Conferences', count: 3 },
  { name: 'Testimonials', count: 2 },
  { name: 'Prayers', count: 3 }
];

const STATS = [
  { icon: <Flame size={20} color="#f97316" />, title: 'Popular', sub: '12.4K avg. views' },
  { icon: <Sparkles size={20} color="#fbbf24" />, title: 'New', sub: '2 this week' },
  { icon: <Play size={20} fill="#3b82f6" color="#3b82f6" />, title: 'Ongoing', sub: '3 videos' }
];

const PROGRESS_VALUES = [0, 65, 0, 30, 0, 0, 85, 0, 0, 45, 0, 0, 70, 0, 20, 0, 0, 55, 0, 0, 40, 0, 0, 80];

const generateCards = (count) => {
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    title: `Spiritual Series Masterclass ${i + 1}`,
    category: i % 2 === 0 ? 'Teaching' : 'Prayers',
    color: i % 2 === 0 ? '#10b981' : '#f59e0b',
    duration: `${Math.floor(Math.random() * 40 + 10)} m`,
    views: `${Math.floor(Math.random() * 100 + 10)}K`,
    emoji: ['📖', '🙏', '🔥', '✨', '🎧', '💡'][i % 6],
    progress: PROGRESS_VALUES[i] || 0,
    isNew: i % 5 === 1 || i % 7 === 0
  }));
};

// const libraryCards = generateCards(24);

const VideoLibrary = ({ navigate, user }) => {
  // Navigation Flow: 'sidebar' | 'back' | 'searchBar' | 'keyboard' | 'categories' | 'filters' | 'grid'
  const [focusSection, setFocusSection] = useState('searchBar');
  const [sidebarIndex, setSidebarIndex] = useState(1); // 1 = Library in Sidebar

  const [searchQuery, setSearchQuery] = useState('');
  const [kbRow, setKbRow] = useState(0);
  const [kbCol, setKbCol] = useState(0);

  const [categoryIndex, setCategoryIndex] = useState(0);
  const [filterIndex, setFilterIndex] = useState(0);
  const [gridIndex, setGridIndex] = useState(0);

  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const mainScrollRef = useRef(null);

  // Keyboard only displays natively if searchBar OR Keyboard is mathematically active
  const isKeyboardVisible = focusSection === 'searchBar' || focusSection === 'keyboard';

  // Smooth TV Math native tracking
  useEffect(() => {
    let newY = 0;

    // Core Focus
    if (focusSection === 'back') newY = 0;
    if (focusSection === 'searchBar') newY = 60;
    if (focusSection === 'keyboard') newY = 240;

    // Dynamic offset based entirely on Keyboard expansion footprint
    const dynamicOffset = isKeyboardVisible ? 380 : 120;

    if (focusSection === 'categories') newY = 60 + dynamicOffset;
    if (focusSection === 'filters') newY = 160 + dynamicOffset;
    if (focusSection === 'grid') {
      const row = Math.floor(gridIndex / 4);
      newY = 280 + dynamicOffset + (row * 240);
    }

    if (mainScrollRef.current) {
      if (focusSection === 'sidebar' || focusSection === 'searchBar' || focusSection === 'back') {
        mainScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        mainScrollRef.current.scrollTo({ top: Math.max(0, newY - 200), behavior: 'smooth' });
      }
    }
  }, [focusSection, gridIndex, isKeyboardVisible]);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/admin/videos');
        // Map API response to the expected card format
        const mappedVideos = response.data.data.map((v, i) => {
          const savedProgress = localStorage.getItem('video_progress');
          const history = savedProgress ? JSON.parse(savedProgress) : {};
          const currentProgress = history[v.id] ? Math.round(history[v.id]) : 0;

          return {
            id: v.id,
            title: v.title,
            category: 'Teaching',
            color: i % 2 === 0 ? '#10b981' : '#f59e0b',
            duration: v.duration || '00:00',
            views: v.views ? `${(v.views / 1000).toFixed(1)}K` : '0K',
            emoji: ['📖', '🙏', '🔥', '✨', '🎧', '💡'][i % 6],
            thumbnail: v.thumbnail || '',
            videoUrl: v.video_url,
            progress: currentProgress,
            isNew: i < 3
          };
        });
        setVideos(mappedVideos);
        setError(null);
      } catch (err) {
        console.error('Error fetching videos:', err);
        setError('Failed to load videos.');
      } finally {
        setLoading(false);
      }
    };
    fetchVideos();
  }, []);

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
        if (focusSection === 'back') {
          navigate('home');
        } else if (focusSection === 'sidebar') {
          const menuItemsNavs = user 
            ? ['home', 'library', 'live', 'podcast', 'radio', 'search', 'settings', 'profile']
            : ['home', 'library', 'live', 'podcast', 'radio', 'search', 'profile', 'settings'];
          if (menuItemsNavs[sidebarIndex] !== 'library') navigate(menuItemsNavs[sidebarIndex]);
        } else if (focusSection === 'categories') {
          console.log('Selected Category: ', CATEGORIES[categoryIndex].name);
        } else if (focusSection === 'filters') {
          console.log('Selected Filter: ', STATS[filterIndex].title);
        } else if (focusSection === 'grid') {
          navigate('details', { card: videos[gridIndex], fromPage: 'library' });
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
        return;
      }

      let newSection = focusSection;
      let newKbRow = kbRow;
      let newKbCol = kbCol;
      let newCat = categoryIndex;
      let newFilt = filterIndex;
      let newGrid = gridIndex;
      let newSidebar = sidebarIndex;

      switch (key) {
        case 'ArrowRight':
          if (focusSection === 'sidebar') newSection = 'back';
          else if (focusSection === 'back') newSection = 'searchBar';
          else if (focusSection === 'keyboard') {
            if (kbRow === 3) {
              if (kbCol === 0) newKbCol = 1; // @ to .
              else if (kbCol === 1) newKbCol = 2; // . to Space
              else if (kbCol >= 2 && kbCol <= 5) newKbCol = 6; // Space to Clear
              else if (kbCol >= 6 && kbCol <= 8) newKbCol = 9; // Clear to Search
            } else {
              if (kbCol < 11) newKbCol = kbCol + 1;
            }
          } else if (focusSection === 'categories') {
            if (categoryIndex < CATEGORIES.length - 1) newCat = categoryIndex + 1;
          } else if (focusSection === 'filters') {
            if (filterIndex < STATS.length - 1) newFilt = filterIndex + 1;
          } else if (focusSection === 'grid') {
            if (gridIndex < videos.length - 1) newGrid = gridIndex + 1;
          }
          break;

        case 'ArrowLeft':
          if (focusSection === 'back') newSection = 'sidebar';
          else if (focusSection === 'searchBar') newSection = 'back';
          else if (focusSection === 'keyboard') {
            if (kbCol === 0) newSection = 'sidebar';
            else {
              if (kbRow === 3) {
                if (kbCol >= 9) newKbCol = 6;
                else if (kbCol >= 6) newKbCol = 2;
                else if (kbCol >= 2) newKbCol = 1;
                else if (kbCol === 1) newKbCol = 0;
              } else newKbCol = kbCol - 1;
            }
          } else if (focusSection === 'categories') {
            if (categoryIndex > 0) newCat = categoryIndex - 1;
            else newSection = 'sidebar';
          } else if (focusSection === 'filters') {
            if (filterIndex > 0) newFilt = filterIndex - 1;
            else newSection = 'sidebar';
          } else if (focusSection === 'grid') {
            if (gridIndex > 0) newGrid = gridIndex - 1;
            else newSection = 'sidebar';
          }
          break;

        case 'ArrowDown':
          if (focusSection === 'sidebar') {
            newSidebar = Math.min(7, sidebarIndex + 1);
          } else if (focusSection === 'back') {
            newSection = 'searchBar';
          } else if (focusSection === 'searchBar') {
            newSection = 'keyboard';
            newKbRow = 0; newKbCol = 0;
          } else if (focusSection === 'keyboard') {
            if (kbRow < 3) newKbRow = kbRow + 1;
            else newSection = 'categories';
          } else if (focusSection === 'categories') {
            newSection = 'filters';
          } else if (focusSection === 'filters') {
            newSection = 'grid';
          } else if (focusSection === 'grid') {
            if (gridIndex + 4 < videos.length) newGrid = gridIndex + 4;
            else newGrid = videos.length - 1;
          }
          break;

        case 'ArrowUp':
          if (focusSection === 'sidebar') {
            newSidebar = Math.max(0, sidebarIndex - 1);
          } else if (focusSection === 'back') {
            // Do nothing
          } else if (focusSection === 'searchBar') {
            newSection = 'back';
          } else if (focusSection === 'keyboard') {
            if (kbRow > 0) newKbRow = kbRow - 1;
            else newSection = 'searchBar';
          } else if (focusSection === 'categories') {
            newSection = 'searchBar'; // Skipping keyboard on purpose (keyboard is collapsed)
          } else if (focusSection === 'filters') {
            newSection = 'categories';
          } else if (focusSection === 'grid') {
            if (gridIndex >= 4) newGrid = gridIndex - 4;
            else {
              newSection = 'filters';
              newFilt = Math.min(gridIndex, STATS.length - 1);
            }
          }
          break;

        default: break;
      }

      setFocusSection(newSection);
      setKbRow(newKbRow); setKbCol(newKbCol);
      setCategoryIndex(newCat);
      setFilterIndex(newFilt);
      setGridIndex(newGrid);
      setSidebarIndex(newSidebar);
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    focusSection, kbRow, kbCol, categoryIndex, filterIndex, gridIndex, sidebarIndex, searchQuery, navigate, user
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
        navigate={navigate} activePage="library" user={user}
      />

      <div
        ref={mainScrollRef}
        style={{
          width: 'calc(100vw - 80px)', marginLeft: '80px', overflowY: 'auto', overflowX: 'hidden',
          scrollbarWidth: 'none', msOverflowStyle: 'none', boxSizing: 'border-box'
        }}
      >
        <style>{`div::-webkit-scrollbar { display: none; }`}</style>

        <div style={{
          display: 'flex', flexDirection: 'column', padding: '48px 64px 100px 64px', gap: '32px', // Compacted GAP entirely based on dynamic hooks downstream
          minHeight: '150vh'
        }}>

          {/* HEADER ROW WITH BACK BUTTON */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '-16px' }}>
            {/* Extremely precise Top Left focusable back button mapping your reference hook */}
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
            >
              ←
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Film size={36} color="#fff" />
                <h1 style={{ margin: 0, fontSize: '36px', fontWeight: 'bold' }}>Video Library</h1>
              </div>
              <div style={{ color: '#64748b', fontSize: '18px', display: 'flex', gap: '8px' }}>
                <span>{loading ? '...' : videos.length} contents</span><span>•</span><span>Teaching</span><span>•</span><span>Conferences</span><span>•</span><span>Prayers</span>
              </div>
            </div>
          </div>

          {/* 1. SEARCH INPUT */}
          <div style={{
            width: '100%', maxWidth: '1440px', height: '64px', borderRadius: '32px',
            background: '#0a1118',
            border: focusSection === 'searchBar' ? '3px solid #22c55e' : '2px solid rgba(255,255,255,0.05)',
            display: 'flex', alignItems: 'center', padding: '0 24px', boxSizing: 'border-box',
            transform: focusSection === 'searchBar' ? 'scale(1.01)' : 'scale(1)',
            boxShadow: focusSection === 'searchBar' ? '0 0 20px rgba(34,197,94,0.3)' : 'none',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
          }}>
            <span style={{ color: searchQuery ? '#fff' : '#64748b', fontSize: '18px' }}>
              {searchQuery || 'Seek teaching, preaching...'}
            </span>
            {focusSection === 'searchBar' && <div style={{ width: '2px', height: '24px', background: '#22c55e', marginLeft: '6px', animation: 'blink 1s step-end infinite' }} />}
            <style>{`@keyframes blink { 50% { opacity: 0; } }`}</style>
          </div>

          {/* DYNAMIC CONDITIONAL KEYBOARD (Only renders if searchBar or Keyboard is specifically focused natively) */}
          <div style={{
            display: isKeyboardVisible ? 'flex' : 'none',
            background: '#0a1118', borderRadius: '20px', padding: '24px 32px',
            border: '1px solid rgba(255,255,255,0.05)', maxWidth: '1440px',
            flexDirection: 'column', gap: '16px', boxSizing: 'border-box',
            marginTop: '-16px' // tighten against SearchBar cleanly!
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

              {/* ACTION ROW */}
              <div style={{ display: 'flex', gap: '12px', width: '100%', maxWidth: '912px', justifyContent: 'center' }}>
                <div style={{ flex: 1, minWidth: '56px', height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 0) ? '#22c55e' : '#1e293b', color: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 0) ? '#000' : '#fff', fontSize: '22px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 0) ? 'scale(1.1)' : 'none', boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 0) ? '0 10px 20px rgba(34,197,94,0.3)' : 'none' }}>@</div>
                <div style={{ flex: 1, minWidth: '56px', height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 1) ? '#22c55e' : '#1e293b', color: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 1) ? '#000' : '#fff', fontSize: '22px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 1) ? 'scale(1.1)' : 'none', boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol === 1) ? '0 10px 20px rgba(34,197,94,0.3)' : 'none' }}>.</div>
                <div style={{ flex: 5, height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 2 && kbCol <= 5) ? '#22c55e' : '#1e293b', color: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 2 && kbCol <= 5) ? '#000' : '#fff', fontSize: '18px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 2 && kbCol <= 5) ? 'scale(1.05)' : 'none', boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 2 && kbCol <= 5) ? '0 10px 20px rgba(34,197,94,0.3)' : 'none' }}>Space</div>
                <div style={{ flex: 3, height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 6 && kbCol <= 8) ? '#22c55e' : '#1e293b', color: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 6 && kbCol <= 8) ? '#000' : '#fff', fontSize: '16px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s', transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 6 && kbCol <= 8) ? 'scale(1.05)' : 'none', boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 6 && kbCol <= 8) ? '0 10px 20px rgba(34,197,94,0.3)' : 'none' }}><Delete size={18} /> Clear</div>
                <div style={{ flex: 4, height: '56px', borderRadius: '12px', background: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 9) ? '#4ade80' : '#166534', color: '#000', fontSize: '18px', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', transition: 'all 0.2s', transform: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 9) ? 'scale(1.05)' : 'none', boxShadow: (focusSection === 'keyboard' && kbRow === 3 && kbCol >= 9) ? '0 10px 20px rgba(74,222,128,0.5)' : 'none' }}><Search size={18} color="#000" /> Search</div>
              </div>
            </div>
          </div>

          {/* 2. CATEGORY CHIPS */}
          <div style={{
            display: 'flex', gap: '16px', paddingLeft: '4px',
            transform: `translateX(${categoryIndex > 4 ? (categoryIndex - 4) * -140 : 0}px)`,
            transition: 'transform 0.4s cubic-bezier(0.4, 0, 0.2, 1)'
          }}>
            {CATEGORIES.map((cat, idx) => {
              const isFoc = focusSection === 'categories' && categoryIndex === idx;
              const isAll = idx === 0;
              return (
                <div key={idx} style={{
                  padding: '8px 20px', borderRadius: '40px',
                  background: isFoc ? '#22c55e' : (isAll ? 'rgba(34,197,94,0.1)' : 'rgba(255,255,255,0.05)'),
                  color: isFoc ? '#000' : (isAll ? '#22c55e' : '#e2e8f0'),
                  fontSize: '16px', fontWeight: 'bold',
                  border: isFoc ? '2px solid transparent' : (isAll ? '1px solid #22c55e' : '1px solid rgba(255,255,255,0.1)'),
                  transform: isFoc ? 'scale(1.08)' : 'scale(1)',
                  boxShadow: isFoc ? '0 10px 20px rgba(34,197,94,0.3)' : 'none',
                  transition: 'all 0.2s', whiteSpace: 'nowrap',
                  display: 'flex', alignItems: 'center', gap: '8px'
                }}>
                  {cat.name}
                  <div style={{ background: isFoc ? 'rgba(0,0,0,0.2)' : 'rgba(255,255,255,0.1)', color: isFoc ? '#000' : '#94a3b8', padding: '2px 8px', borderRadius: '12px', fontSize: '13px' }}>
                    {cat.count}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3. QUICK FILTER / STAT CARDS COMPRESSED! */}
          <div style={{ display: 'flex', gap: '20px', paddingLeft: '4px' }}>
            {STATS.map((stat, idx) => {
              const isFoc = focusSection === 'filters' && filterIndex === idx;
              return (
                <div key={idx} style={{
                  display: 'flex', alignItems: 'center', gap: '16px',
                  height: '90px', padding: '12px 18px', borderRadius: '14px', /* EXPLICIT TV HEIGHT FIX */
                  background: '#0a1118', boxSizing: 'border-box',
                  border: isFoc ? '3px solid #22c55e' : '2px solid rgba(255,255,255,0.05)',
                  transform: isFoc ? 'scale(1.06)' : 'scale(1)',
                  boxShadow: isFoc ? '0 20px 40px rgba(34,197,94,0.2)' : 'none',
                  transition: 'all 0.2s', minWidth: '220px'
                }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '12px',
                    background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    {stat.icon}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>{stat.title}</span>
                    <span style={{ fontSize: '14px', color: '#64748b' }}>{stat.sub}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 4. PREMIUM GRID */}
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', paddingLeft: '8px', minHeight: '400px', position: 'relative'
          }}>
            {loading ? (
              <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '100px 0', gap: '20px' }}>
                <Loader2 size={48} className="animate-spin" color="#22c55e" />
                <span style={{ fontSize: '18px', color: '#64748b' }}>Loading spiritual contents...</span>
              </div>
            ) : error ? (
              <div style={{ gridColumn: 'span 4', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '100px 0', color: '#ef4444' }}>
                {error}
              </div>
            ) : videos.length === 0 ? (
              <div style={{ gridColumn: 'span 4', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '100px 0', color: '#64748b' }}>
                No videos found.
              </div>
            ) : (
              videos.map((card, idx) => {
              const isFoc = focusSection === 'grid' && gridIndex === idx;
              return (
                <div key={idx} style={{
                  width: '100%', height: '260px', borderRadius: '24px',
                  background: 'linear-gradient(145deg, #121822, #0a0e14)',
                  boxSizing: 'border-box',
                  display: 'flex', flexDirection: 'column',
                  border: isFoc ? '3px solid #22c55e' : '1px solid rgba(255,255,255,0.05)',
                  transform: isFoc ? 'scale(1.05)' : 'scale(1)',
                  boxShadow: isFoc ? '0 20px 40px rgba(34,197,94,0.3)' : 'none',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)', position: 'relative', overflow: 'hidden'
                }}>

                  {/* Progress bar track at bottom — always shown as track, fill only when progress > 0 */}
                  <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '5px', background: 'rgba(255,255,255,0.15)', zIndex: 10 }}>
                    {card.progress > 0 && (
                      <div style={{ height: '100%', background: 'linear-gradient(90deg, #16a34a, #22c55e, #86efac)', width: `${card.progress}%`, transition: 'width 0.3s ease', borderRadius: '0 3px 3px 0' }} />
                    )}
                  </div>

                  {/* Thumbnail area: badges + emoji + play button */}
                  <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

                    {/* NEW badge — top left */}
                    {card.isNew && (
                      <div style={{
                        position: 'absolute', top: '12px', left: '12px',
                        background: '#22c55e', color: '#000',
                        padding: '4px 12px', borderRadius: '20px',
                        fontSize: '12px', fontWeight: 'bold', letterSpacing: '0.5px', zIndex: 5
                      }}>NEW</div>
                    )}

                    {/* Progress % badge — top right */}
                    {card.progress > 0 && (
                      <div style={{
                        position: 'absolute', top: '12px', right: '12px',
                        background: '#d97706', color: '#fff',
                        padding: '5px 12px', borderRadius: '20px',
                        fontSize: '13px', fontWeight: 'bold', letterSpacing: '0.3px',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.4)', zIndex: 5
                      }}>{card.progress}%</div>
                    )}

                    {/* Emoji — centered always, slightly up when focused to make room for play button */}
                    <div style={{
                      fontSize: '48px',
                      transform: isFoc ? 'translateY(-16px)' : 'translateY(0)',
                      transition: 'transform 0.3s ease',
                      width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {card.thumbnail ? (
                        <img src={card.thumbnail} alt={card.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                      ) : (
                        <span style={{ fontSize: '48px' }}>{card.emoji}</span>
                      )}
                    </div>

                    {/* Play button — only visible on focus */}
                    {isFoc && (
                      <div style={{
                        position: 'absolute',
                        bottom: '16px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}>
                        <div style={{
                          background: '#22c55e',
                          borderRadius: '50%',
                          width: '52px', height: '52px',
                          border: '3px solid #4ade80',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          boxShadow: '0 0 28px rgba(34,197,94,0.9), 0 0 56px rgba(34,197,94,0.4)'
                        }}>
                          <Play fill="#000" color="#000" size={22} style={{ marginLeft: '3px' }} />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Metadata footer */}
                  <div style={{
                    padding: '10px 16px 16px 16px',
                    display: 'flex', flexDirection: 'column', gap: '5px'
                  }}>
                    <h3 style={{ margin: 0, fontSize: '14px', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', color: '#fff' }}>
                      {card.title}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px' }}>
                      <span style={{ color: card.color, fontWeight: 'bold' }}>{card.category}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#94a3b8' }}><Clock size={12} /> {card.duration}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#94a3b8' }}><Eye size={12} /> {card.views}</span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default VideoLibrary;
