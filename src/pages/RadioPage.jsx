import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import RadioVisualizer from '../components/RadioVisualizer';
import api from '../services/api';
import {
  Radio, Play, SkipBack, SkipForward, Share2,
  Volume2, VolumeX, Calendar, Mic2, ChevronDown, Check, Loader2
} from 'lucide-react';

const PROGRAM = [
  { id: 1, time: '06:00', title: 'Morning Devotional', speaker: 'The King' },
  { id: 2, time: '08:00', title: 'Praise & Adoration', speaker: 'Worship Team' },
  { id: 3, time: '10:00', title: 'Biblical Teaching', speaker: 'The King' },
  { id: 4, time: '12:00', title: 'Noon with God', speaker: 'Sister Rachel', status: 'ONGOING' },
  { id: 5, time: '14:00', title: 'Prophetic Revelations', speaker: 'The King' },
  { id: 6, time: '16:00', title: 'Time of Intercession', speaker: 'Prayer Team' },
  { id: 7, time: '18:00', title: 'Good News of the Evening', speaker: 'Brother David' },
  { id: 8, time: '20:00', title: 'Evening Worship', speaker: 'The King' },
  { id: 9, time: '22:00', title: 'Night of Prayer', speaker: 'Vigil' },
  { id: 10, time: '00:00', title: '24/7 Worship Music', speaker: 'Automation' }
];

const parseTime = (timeStr) => {
  if (!timeStr) return null;
  const parts = timeStr.split(':');
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1] || '0', 10);
  return h * 60 + m;
};

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const parts = timeStr.split(':');
  return `${parts[0]}:${parts[1]}`;
};

const isCurrentlyOngoing = (prog) => {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const start = parseTime(prog.start_time);
  const end = parseTime(prog.end_time);
  if (start === null || end === null) return false;
  if (end < start) {
    // crosses midnight
    return currentMinutes >= start || currentMinutes < end;
  }
  return currentMinutes >= start && currentMinutes < end;
};

const RadioPage = ({ navigate, user }) => {
  // Focus state: 'sidebar', 'back', 'player', 'quality', 'schedule'
  const [focusSection, setFocusSection] = useState('player');
  const [playerIndex, setPlayerIndex] = useState(0); // 0: Play, 1: Share
  const [scheduleIndex, setScheduleIndex] = useState(3); // Default to Ongoing 
  const [sidebarIndex, setSidebarIndex] = useState(4); // Default to Radio
  const [isPlaying, setIsPlaying] = useState(false);

  // Quality Dropdown State
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [qualityOptions] = useState(['320kbps', '128kbps', '64kbps']);
  const [qualityIndex, setQualityIndex] = useState(1); // Default 128kbps

  const [liveStream, setLiveStream] = useState(null);
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const scheduleRefs = useRef([]);

  // Focused DOM Element Sync Engine
  useEffect(() => {
    let selector = "";
    if (focusSection === 'back') selector = '[data-section="back"]';
    else if (focusSection === 'player') selector = `[data-section="player"][data-row="${playerIndex}"]`;
    else if (focusSection === 'quality') selector = '[data-section="quality"]';
    else if (focusSection === 'schedule') selector = `[data-section="schedule"][data-row="${scheduleIndex}"]`;

    if (selector) {
      const el = document.querySelector(selector);
      if (el) el.focus();
    }
  }, [focusSection, playerIndex, scheduleIndex, isDropdownOpen]);

  useEffect(() => {
    const fetchRadioData = async () => {
      try {
        setLoading(true);
        const [streamRes, programRes] = await Promise.all([
          api.get('/api/admin/live-streams'),
          api.get('/api/admin/radio-programs')
        ]);

        setLiveStream(streamRes.data.data[0] || null); // Assuming first stream is primary
        setPrograms(programRes.data.data || []);
        setError(null);
      } catch (err) {
        console.error('Error fetching radio data:', err);
        setError('Failed to load radio data.');
      } finally {
        setLoading(false);
      }
    };
    fetchRadioData();
  }, []);

  // Keyboard Setup
  useEffect(() => {
    document.body.tabIndex = "0";
    document.body.focus();

    const handleKey = (e) => {
      let key = e.key;
      // Normalization for TV Remotes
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
        if (isDropdownOpen) {
          setIsDropdownOpen(false);
          return;
        }
        navigate('home');
        return;
      }

      if (key === 'Enter') {
        if (isDropdownOpen) {
          setIsDropdownOpen(false); // Confirm selection
          return;
        }

        if (focusSection === 'back') {
          navigate('home');
        } else if (focusSection === 'sidebar') {
          const menuItemsNavs = user
            ? ['home', 'library', 'live', 'podcast', 'radio', 'search', 'settings', 'profile']
            : ['home', 'library', 'live', 'podcast', 'radio', 'search', 'profile', 'settings'];
          if (menuItemsNavs[sidebarIndex] !== 'radio') {
            navigate(menuItemsNavs[sidebarIndex]);
          }
        } else if (focusSection === 'player') {
          if (playerIndex === 0) setIsPlaying(!isPlaying);
          else if (playerIndex === 1) console.log('Share Triggered');
        } else if (focusSection === 'quality') {
          setIsDropdownOpen(true);
        } else if (focusSection === 'schedule') {
          console.log('Schedule Row clicked', programs[scheduleIndex]?.title);
        }
        return;
      }

      let newSection = focusSection;
      let newPlayerIndex = playerIndex;
      let newScheduleIndex = scheduleIndex;
      let newSidebarIndex = sidebarIndex;

      switch (key) {
        case 'ArrowRight':
          if (isDropdownOpen) return;
          if (focusSection === 'sidebar') {
            newSection = 'player';
          } else if (focusSection === 'back') {
            newSection = 'quality'; // Jump right from back button
          } else if (focusSection === 'player') {
            newSection = 'schedule';
          }
          break;

        case 'ArrowLeft':
          if (isDropdownOpen) return;
          if (focusSection === 'schedule') {
            newSection = 'player';
          } else if (focusSection === 'quality') {
            newSection = 'back'; // Jump left from quality
          } else if (focusSection === 'player' || focusSection === 'back') {
            newSection = 'sidebar';
          }
          break;

        case 'ArrowUp':
          if (isDropdownOpen) {
            setQualityIndex(prev => Math.max(0, prev - 1));
            return;
          }
          if (focusSection === 'sidebar') {
            newSidebarIndex = Math.max(0, sidebarIndex - 1);
          } else if (focusSection === 'player') {
            if (playerIndex > 0) newPlayerIndex = playerIndex - 1;
            else newSection = 'back';
          } else if (focusSection === 'schedule') {
            if (scheduleIndex > 0) {
              newScheduleIndex = scheduleIndex - 1;
            } else {
              newSection = 'quality';
            }
          }
          break;

        case 'ArrowDown':
          if (isDropdownOpen) {
            setQualityIndex(prev => Math.min(qualityOptions.length - 1, prev + 1));
            return;
          }
          if (focusSection === 'sidebar') {
            const maxSidebar = 7;
            newSidebarIndex = Math.min(maxSidebar, sidebarIndex + 1);
          } else if (focusSection === 'back') {
            newSection = 'player';
          } else if (focusSection === 'player') {
            newPlayerIndex = Math.min(1, playerIndex + 1);
          } else if (focusSection === 'quality') {
            newSection = 'schedule';
          } else if (focusSection === 'schedule') {
            newScheduleIndex = Math.min(programs.length - 1, scheduleIndex + 1);
          }
          break;

        default:
          break;
      }

      setFocusSection(newSection);
      setPlayerIndex(newPlayerIndex);
      setScheduleIndex(newScheduleIndex);
      setSidebarIndex(newSidebarIndex);
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [focusSection, playerIndex, scheduleIndex, sidebarIndex, isPlaying, navigate, isDropdownOpen, qualityIndex, user]);

  const handleFocus = (e) => {
    e.currentTarget.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#020408',
      color: '#ffffff',
      display: 'flex',
      overflow: 'hidden',
      fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif'
    }}>
      <Sidebar
        focus={{ section: focusSection === 'sidebar' ? 'sidebar' : null, rowIndex: sidebarIndex }}
        navigate={navigate}
        activePage="radio"
        user={user}
      />

      <div style={{
        flex: 1,
        marginLeft: '80px',
        display: 'flex',
        padding: '24px 40px',
        gap: '32px',
        height: '100vh',
        boxSizing: 'border-box'
      }}>
        {/* LEFT COLUMN - PLAYER & INFO */}
        <div
          className="left-container"
          style={{
            width: '380px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
            height: '100vh',
            overflowY: 'auto',
            overflowX: 'hidden',
            scrollBehavior: 'smooth',
            paddingBottom: '100px', // Reduced from 150px
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}
        >
          <style>{`.left-container::-webkit-scrollbar { display: none; }`}</style>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '4px' }}>
            {/* Back Button */}
            <div
              tabIndex={0}
              data-section="back"
              onFocus={handleFocus}
              onClick={() => navigate('home')}
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: focusSection === "back" ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.05)",
                border: focusSection === "back" ? "2px solid #22C55E" : "1px solid rgba(255,255,255,0.08)",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                cursor: 'pointer',
                fontSize: '20px',
                transform: focusSection === "back" ? "scale(1.1)" : "scale(1)",
                boxShadow: focusSection === "back" ? "0 0 20px rgba(34,197,94,0.3)" : "none",
                outline: 'none'
              }}
            >
              ←
            </div>

            {/* Header Titles */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Radio size={24} color="#fff" />
                <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
                  {loading ? '...' : (programs.find(isCurrentlyOngoing)?.title || 'En direct')}
                </h1>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '2px' }}>
                {liveStream?.is_live && (
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: '#22C55E',
                    boxShadow: '0 0 10px #22C55E',
                    animation: 'pulse-dot 2s infinite'
                  }} />
                )}
                <p style={{ margin: 0, color: '#64748B', fontSize: '13px' }}>
                  {loading ? 'Connecting...' : (liveStream?.is_live ? 'Diffusion continue — Worship & Prayer' : 'Offline — Check schedule')}
                </p>
              </div>
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(180deg, #101d2d 0%, #050b1a 100%)', // Tealy/blue-black gradient
            borderRadius: '40px', // More rounded as in reference
            padding: '24px', // Reduced from 32px
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            border: '1px solid rgba(34,197,94,0.1)',
            boxShadow: '0 40px 100px rgba(0,0,0,0.8)'
          }}>
            <RadioVisualizer isPlaying={isPlaying} />

            <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: '8px 0 4px 0', color: '#fff', textAlign: 'center', letterSpacing: '-0.5px' }}>
              {loading ? 'Chargement...' : (programs.find(isCurrentlyOngoing)?.title || 'En direct')}
            </h2>
            <p style={{ color: '#4d5c7c', fontSize: '16px', margin: '0 0 24px 0', fontWeight: '500' }}>
              {liveStream?.host || 'Sœur Rachel'}
            </p>

            {/* Controls - Same to same styling */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '24px' }}>
              <SkipBack size={24} color="#fff" />

              <div
                tabIndex={0}
                data-section="player"
                data-row={0}
                onFocus={handleFocus}
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  backgroundColor: '#1db954', // Spotify-like green or similar
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  border: focusSection === 'player' && playerIndex === 0 ? '4px solid #fff' : 'none',
                  transform: focusSection === 'player' && playerIndex === 0 ? 'scale(1.1)' : 'scale(1)',
                  boxShadow: '0 0 40px rgba(29, 185, 84, 0.4)',
                  transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                  outline: 'none'
                }}
              >
                {isPlaying ? <div style={{ display: 'flex', gap: '4px' }}>
                  <div style={{ width: '6px', height: '24px', background: '#000', borderRadius: '4px' }} />
                  <div style={{ width: '6px', height: '24px', background: '#000', borderRadius: '4px' }} />
                </div> : (
                  <Play size={32} color="#000" fill="#000" style={{ marginLeft: '4px' }} />
                )}
              </div>

              <SkipForward size={24} color="#fff" />
            </div>

            {/* Progress Bar - Updated to match image */}
            <div style={{ width: '100%', padding: '0 20px', marginBottom: '24px' }}>
              <div style={{ position: 'relative', width: '100%', height: '4px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px' }}>
                <div style={{ position: 'absolute', top: 0, left: 0, width: '70%', height: '100%', background: '#4d5c7c', borderRadius: '2px' }} />
                <div style={{ position: 'absolute', top: '-6px', left: '70%', width: '16px', height: '16px', background: '#22c55e', borderRadius: '50%', border: '4px solid #050b1a', boxShadow: '0 0 10px #22c55e' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '12px' }}>
                <VolumeX size={16} color="#4d5c7c" />
                <Volume2 size={16} color="#4d5c7c" />
              </div>
            </div>

            {/* Status with Dot */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: '#22C55E',
                boxShadow: '0 0 10px #22C55E',
                animation: 'pulse-dot 2s infinite'
              }} />
              <span style={{ color: '#22c55e', fontSize: '16px', fontWeight: 'bold' }}>
                {isPlaying ? 'En diffusion' : 'Pause'}
              </span>
            </div>

            {/* Share Button */}
            <div
              tabIndex={0}
              data-section="player"
              data-row={1}
              onFocus={handleFocus}
              style={{
                width: '100%',
                padding: '12px 0',
                borderRadius: '12px',
                backgroundColor: focusSection === 'player' && playerIndex === 1 ? 'rgba(34,197,94,0.15)' : 'rgba(255,255,255,0.05)',
                border: focusSection === 'player' && playerIndex === 1 ? '2px solid #22C55E' : '2px solid transparent',
                color: '#fff',
                fontSize: '15px',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                cursor: 'pointer',
                transform: focusSection === 'player' && playerIndex === 1 ? 'scale(1.03)' : 'scale(1)',
                transition: 'all 0.2s ease',
                boxShadow: focusSection === 'player' && playerIndex === 1 ? '0 0 20px rgba(34,197,94,0.2)' : 'none',
                outline: 'none'
              }}
            >
              <Share2 size={18} /> Share the radio
            </div>
          </div>

          {/* Info Card */}
          <div style={{
            background: 'linear-gradient(180deg, rgba(15,23,42,0.9), rgba(2,6,23,0.95))',
            borderRadius: '16px',
            padding: '16px 20px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <p style={{ fontSize: '11px', fontWeight: 'bold', color: '#64748B', letterSpacing: '1px', margin: '0 0 12px 0' }}>INFO</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
              <span style={{ color: '#64748B' }}>Quality</span>
              <span style={{ color: '#fff', fontWeight: '500' }}>128kbps</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
              <span style={{ color: '#64748B' }}>Format</span>
              <span style={{ color: '#fff', fontWeight: '500' }}>AAC / MP3</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
              <span style={{ color: '#64748B' }}>Dissemination</span>
              <span style={{ color: '#22C55E', fontWeight: 'bold' }}>24/7</span>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN - SCHEDULE */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0 }}>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <Calendar size={28} color="#fff" />
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>Program of the day</h2>
            </div>

            {/* Quality Dropdown Trigger */}
            <div style={{ position: 'relative' }}>
              <div
                tabIndex={0}
                data-section="quality"
                onFocus={handleFocus}
                style={{
                  display: 'flex', alignItems: 'center', gap: '8px',
                  padding: '8px 16px', borderRadius: '99px',
                  border: focusSection === 'quality' && !isDropdownOpen ? '2px solid #22C55E' : '1px solid rgba(255,255,255,0.2)',
                  backgroundColor: focusSection === 'quality' ? 'rgba(34,197,94,0.1)' : 'transparent',
                  color: '#fff', fontSize: '14px',
                  transform: focusSection === 'quality' && !isDropdownOpen ? 'scale(1.05)' : 'scale(1)',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                {qualityOptions[qualityIndex]} <ChevronDown size={16} color="#22C55E" />
              </div>

              {isDropdownOpen && (
                <div style={{
                  position: 'absolute', top: '100%', right: 0, marginTop: '8px',
                  background: 'rgba(15,23,42,0.95)', border: '1px solid #1E293B',
                  borderRadius: '16px', padding: '8px', width: '200px',
                  boxShadow: '0 20px 40px rgba(0,0,0,0.8)', zIndex: 100
                }}>
                  {qualityOptions.map((opt, idx) => (
                    <div
                      key={opt}
                      style={{
                        padding: '12px 16px', borderRadius: '12px',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        backgroundColor: qualityIndex === idx ? 'rgba(34,197,94,0.15)' : 'transparent',
                        color: qualityIndex === idx ? '#22C55E' : '#94A3B8',
                        fontWeight: qualityIndex === idx ? 'bold' : 'normal',
                      }}
                    >
                      {opt}
                      {qualityIndex === idx && <Check size={16} />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Scrollable Schedule List */}
          <div style={{
            flex: 1,
            background: 'linear-gradient(180deg, rgba(15,23,42,0.9), rgba(2,6,23,0.95))',
            borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.05)',
            overflowY: 'auto',
            pointerEvents: 'auto',
            minHeight: 0,
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}>
            {loading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '16px', color: '#64748B' }}>
                <Loader2 size={32} className="animate-spin" color="#22C55E" />
                <span>Loading program...</span>
              </div>
            ) : error ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#EF4444' }}>
                {error}
              </div>
            ) : programs.length === 0 ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#64748B' }}>
                No programs scheduled.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', padding: '16px 0' }}>
                {programs.map((prog, index) => {
                  const isFocused = focusSection === 'schedule' && scheduleIndex === index;
                  const isOngoing = isCurrentlyOngoing(prog);

                  return (
                    <div
                      key={prog.id}
                      ref={(el) => (scheduleRefs.current[index] = el)}
                      tabIndex={0}
                      data-section="schedule"
                      data-row={index}
                      onFocus={handleFocus}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '16px 32px',
                        background: isFocused
                          ? 'linear-gradient(90deg, rgba(20,30,50,0.95), rgba(10,15,30,0.9))'
                          : isOngoing ? 'linear-gradient(90deg, rgba(20,83,45,0.2), transparent)' : 'transparent',
                        border: isFocused
                          ? '2px solid #22C55E'
                          : isOngoing ? '1px solid rgba(34,197,94,0.3)' : '1px solid transparent',
                        borderRadius: '16px',
                        position: 'relative',
                        margin: '4px 20px',
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        boxShadow: isFocused ? 'inset 0 0 40px rgba(34,197,94,0.05)' : 'none',
                        transform: isFocused ? 'scale(1.02)' : 'scale(1)',
                        outline: 'none'
                      }}
                    >
                      <span style={{
                        fontSize: '18px',
                        fontWeight: 'bold',
                        color: isOngoing || isFocused ? '#22C55E' : '#2DD4BF', // Mint green highlight
                        width: '120px'
                      }}>
                        {formatTime(prog.start_time)} - {formatTime(prog.end_time)}
                      </span>

                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                        <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>
                          {prog.title}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#475569', fontSize: '14px' }}>
                          <Mic2 size={14} /> {prog.host || 'Speaker'}
                        </div>
                      </div>

                      {isOngoing && (
                        <div style={{
                          background: 'rgba(34, 197, 94, 0.1)',
                          color: '#22C55E',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          padding: '6px 16px',
                          borderRadius: '99px',
                          letterSpacing: '1px',
                          border: '1px solid rgba(34, 197, 94, 0.4)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          <div style={{
                            width: '6px',
                            height: '6px',
                            borderRadius: '50%',
                            backgroundColor: '#22C55E',
                            animation: 'pulse-dot 2s infinite'
                          }} />
                          ONGOING
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
      <style>{`
        @keyframes pulse-dot {
          0% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.6; }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default RadioPage;
