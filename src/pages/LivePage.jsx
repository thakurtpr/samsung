import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import {
  Radio, Eye, Share2, Maximize, Play, Pause,
  Clock, MessageSquare, Send, X
} from 'lucide-react';

const REACT_EMOJIS = ['🙌', '🔥', '🕊️', '💖', '🙏', '✨', '👑', '💯'];
const FILTER_EMOJIS = ['🙌', '🔥', '🕊️', '💖'];

const PROGRAMS = [
  { title: 'Sunday Worship — Main Service', time: '2026-03-01 · 10:00' },
  { title: 'Night of Prophetic Prayer', time: '2026-03-06 · 22:00' },
  { title: 'Training — Operating in Gifts', time: '2026-03-08 · 14:00' }
];

const INITIAL_CHAT = [
  { id: 'FP', name: 'Brother Paul', text: 'Thank you, Lord!', color: '#22c55e' },
  { id: 'DJ', name: 'Deacon John', text: 'Anointing breaks yokes!', color: '#16a34a' },
  { id: 'M', name: 'Marie-José', text: 'Thank you, Pasteur!', color: '#15803d' },
  { id: 'PA', name: 'Pastor Antoine', text: 'Let the fire fall! 🔥', color: '#16a34a' },
  { id: 'M', name: 'Marie-José', text: 'This message is for me', color: '#15803d' },
  { id: 'PS', name: 'Prophet Sam', text: 'Anointing breaks yokes!', color: '#22c55e' },
  { id: 'PA', name: 'Pastor Antoine', text: 'Thank you, Lord!', color: '#16a34a' }
];

const KEYBOARD_LAYOUT = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', '@'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', '_', '-', '.'],
  ['Space', 'Clear', 'Backspace', 'Done']
];

const CAMERAS = ['Auto', 'Cam 1 - Main', 'Cam 2 - Wide'];

const LivePage = ({ navigate, user }) => {
  // Focus State Matrix
  const [focusSection, setFocusSection] = useState('player');
  const [sidebarIndex, setSidebarIndex] = useState(2); // 'live' is index 2

  // Element Indices
  const [playerIndex, setPlayerIndex] = useState(0); // 0:Play, 1:Qual, 2:Share, 3:Full
  const [reactionIndex, setReactionIndex] = useState(0);
  const [programIndex, setProgramIndex] = useState(0);
  const [filterIndex, setFilterIndex] = useState(0);
  const [inputIndex, setInputIndex] = useState(0); // 0:Input, 1:Send

  // Custom TV OSK
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [kbRow, setKbRow] = useState(0);
  const [kbCol, setKbCol] = useState(0);

  // Live State
  const [isPlaying, setIsPlaying] = useState(false);
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState(INITIAL_CHAT);

  // Advanced Dropdown & Fullscreen State Traps
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [cameraIndex, setCameraIndex] = useState(0);
  const [hoverCameraIndex, setHoverCameraIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const chatEndRef = useRef(null);

  // Auto-scroll chat when history updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, keyboardVisible]);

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

      // GLOBAL D-PAD TRAP 1: Web OSK
      if (keyboardVisible) {
        if (key === 'Enter') {
          const char = KEYBOARD_LAYOUT[kbRow][kbCol];
          if (char === 'Done') setKeyboardVisible(false);
          else if (char === 'Backspace') setMessage(prev => prev.slice(0, -1));
          else if (char === 'Clear') setMessage('');
          else setMessage(prev => prev + (char === 'Space' ? ' ' : char));
        } else if (key === 'Backspace' || key === 'Escape') {
          setKeyboardVisible(false);
        } else if (key === 'ArrowUp') {
          if (kbRow > 0) {
            let newKbRow = kbRow - 1;
            let newKbCol = kbCol;
            if (kbRow === 4) {
              if (kbCol === 0) newKbCol = 2; else if (kbCol === 1) newKbCol = 5; else if (kbCol === 2) newKbCol = 7; else newKbCol = 9;
            }
            setKbRow(newKbRow); setKbCol(newKbCol);
          }
        } else if (key === 'ArrowDown') {
          if (kbRow < 4) {
            let newKbRow = kbRow + 1;
            let newKbCol = kbCol;
            if (newKbRow === 4) {
              if (kbCol <= 3) newKbCol = 0; else if (kbCol <= 5) newKbCol = 1; else if (kbCol <= 7) newKbCol = 2; else newKbCol = 3;
            }
            setKbRow(newKbRow); setKbCol(newKbCol);
          }
        } else if (key === 'ArrowLeft') {
          if (kbCol > 0) setKbCol(kbCol - 1);
        } else if (key === 'ArrowRight') {
          if (kbRow === 4 && kbCol < 3) setKbCol(kbCol + 1);
          else if (kbRow !== 4 && kbCol < 9) setKbCol(kbCol + 1);
        }
        return;
      }

      // GLOBAL D-PAD TRAP 2: Camera Dropdown Context Menu
      if (isDropdownOpen) {
        if (key === 'ArrowDown') {
          setHoverCameraIndex(prev => Math.min(CAMERAS.length - 1, prev + 1));
        } else if (key === 'ArrowUp') {
          setHoverCameraIndex(prev => Math.max(0, prev - 1));
        } else if (key === 'Enter') {
          setCameraIndex(hoverCameraIndex); // Lock selection natively
          setIsDropdownOpen(false); // Hand logic cleanly back!
        } else if (key === 'Backspace' || key === 'Escape') {
          setIsDropdownOpen(false);
        }
        return;
      }

      // GLOBAL D-PAD TRAP 3: Fullscreen Cinematic Mode Map
      if (isFullscreen) {
        if (key === 'Backspace' || key === 'Escape') {
          setIsFullscreen(false);
          return;
        }
        if (key === 'Enter') {
          if (playerIndex === 0) setIsPlaying(!isPlaying);
          else if (playerIndex === 1) {
            setHoverCameraIndex(cameraIndex);
            setIsDropdownOpen(true);
          }
          else if (playerIndex === 2) console.log('Share Link');
          else if (playerIndex === 3) setIsFullscreen(false); // Toggle explicitly
          return;
        }
        // Force Arrows to loop exclusively on internal Video Matrix
        if (key === 'ArrowRight' && playerIndex < 3) setPlayerIndex(prev => prev + 1);
        else if (key === 'ArrowLeft' && playerIndex > 0) setPlayerIndex(prev => prev - 1);
        return;
      }

      // STANDARD TV NAVIGATION
      if (key === 'Backspace' || key === 'Escape') {
        navigate('home');
        return;
      }

      if (key === 'Enter') {
        if (focusSection === 'sidebar') {
          const menuItemsNavs = user 
            ? ['home', 'library', 'live', 'podcast', 'radio', 'search', 'settings', 'profile']
            : ['home', 'library', 'live', 'podcast', 'radio', 'search', 'profile', 'settings'];
          if (menuItemsNavs[sidebarIndex] !== 'live') navigate(menuItemsNavs[sidebarIndex]);
        } else if (focusSection === 'back') {
          navigate('home');
        } else if (focusSection === 'player') {
          if (playerIndex === 0) setIsPlaying(!isPlaying);
          else if (playerIndex === 1) {
            setHoverCameraIndex(cameraIndex); // Snap tracker
            setIsDropdownOpen(true);          // Trip the wire to block logic!
          }
          else if (playerIndex === 2) console.log('Share Link');
          else if (playerIndex === 3) setIsFullscreen(true);
        } else if (focusSection === 'reactions') {
          setChatHistory(prev => [...prev, { id: 'ME', name: 'You', text: `Reacted with ${REACT_EMOJIS[reactionIndex]}`, color: '#3b82f6' }]);
        } else if (focusSection === 'programs') {
          console.log('Selected Program:', PROGRAMS[programIndex].title);
        } else if (focusSection === 'chatFilters') {
          console.log('Filtered by:', FILTER_EMOJIS[filterIndex]);
        } else if (focusSection === 'chatInput') {
          if (inputIndex === 0) {
            setKeyboardVisible(true);
          } else if (inputIndex === 1) {
            if (message.trim()) {
              setChatHistory(prev => [...prev, { id: 'ME', name: 'You', text: message, color: '#3b82f6' }]);
              setMessage('');
            }
          }
        }
        return;
      }

      let newSection = focusSection;
      let newPlayer = playerIndex;
      let newReaction = reactionIndex;
      let newProgram = programIndex;
      let newFilter = filterIndex;
      let newInput = inputIndex;
      let newSidebar = sidebarIndex;

      switch (key) {
        case 'ArrowRight':
          if (focusSection === 'sidebar') newSection = 'player';
          else if (focusSection === 'back') newSection = 'player';
          else if (focusSection === 'player') {
            if (playerIndex < 3) newPlayer = playerIndex + 1;
            else newSection = 'chatFilters';
          } else if (focusSection === 'reactions') {
            if (reactionIndex < 7) newReaction = reactionIndex + 1;
            else newSection = 'chatInput';
          } else if (focusSection === 'programs') {
            if (programIndex < 2) newProgram = programIndex + 1;
            else newSection = 'chatInput';
          } else if (focusSection === 'chatFilters') {
            if (filterIndex < 3) newFilter = filterIndex + 1;
          } else if (focusSection === 'chatInput') {
            if (inputIndex === 0) newInput = 1;
          }
          break;

        case 'ArrowLeft':
          if (focusSection === 'player') {
            if (playerIndex > 0) newPlayer = playerIndex - 1;
            else newSection = 'sidebar';
          } else if (focusSection === 'back') {
            newSection = 'sidebar';
          } else if (focusSection === 'reactions') {
            if (reactionIndex > 0) newReaction = reactionIndex - 1;
            else newSection = 'sidebar';
          } else if (focusSection === 'programs') {
            if (programIndex > 0) newProgram = programIndex - 1;
            else newSection = 'sidebar';
          } else if (focusSection === 'chatFilters') {
            if (filterIndex > 0) newFilter = filterIndex - 1;
            else newSection = 'player';
          } else if (focusSection === 'chatInput') {
            if (inputIndex > 0) newInput = inputIndex - 1;
            else newSection = 'reactions';
          }
          break;

        case 'ArrowDown':
          if (focusSection === 'sidebar') {
            newSidebar = Math.min(7, sidebarIndex + 1);
          } else if (focusSection === 'back') {
            newSection = 'player';
          } else if (focusSection === 'player') {
            newSection = 'reactions';
          } else if (focusSection === 'reactions') {
            newSection = 'programs';
          } else if (focusSection === 'chatFilters') {
            newSection = 'chatInput';
          }
          break;

        case 'ArrowUp':
          if (focusSection === 'sidebar') {
            newSidebar = Math.max(0, sidebarIndex - 1);
          } else if (focusSection === 'player') {
            newSection = 'back';
          } else if (focusSection === 'programs') {
            newSection = 'reactions';
          } else if (focusSection === 'reactions') {
            newSection = 'player';
          } else if (focusSection === 'chatInput') {
            newSection = 'chatFilters';
          }
          break;

        default: break;
      }

      setFocusSection(newSection);
      setPlayerIndex(newPlayer);
      setReactionIndex(newReaction);
      setProgramIndex(newProgram);
      setFilterIndex(newFilter);
      setInputIndex(newInput);
      setSidebarIndex(newSidebar);
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    focusSection, playerIndex, reactionIndex, programIndex, filterIndex, inputIndex, sidebarIndex,
    keyboardVisible, kbRow, kbCol, message, isPlaying,
    isDropdownOpen, hoverCameraIndex, cameraIndex, isFullscreen, navigate, user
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
        navigate={navigate} activePage="live" user={user}
      />

      <div style={{ flex: 1, marginLeft: '80px', display: 'flex', padding: '32px', gap: '32px', boxSizing: 'border-box' }}>

        {/* LEFT COLUMN: Main Video & Controls */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Back Anchor Header */}
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '-4px' }}>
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
                transition: "all 0.2s ease",
                opacity: isFullscreen ? 0 : 1, // Phase out natively 
                pointerEvents: isFullscreen ? 'none' : 'auto'
              }}
            >←</div>
          </div>

          {/* DYNAMIC PLAYER OVERRIDE BLOCK */}
          <div style={{
            background: 'radial-gradient(circle at center, #0a1f14, #030805)',
            border: isFullscreen ? 'none' : '1px solid rgba(34,197,94,0.1)',
            borderRadius: isFullscreen ? '0px' : '24px',
            position: isFullscreen ? 'fixed' : 'relative',
            top: isFullscreen ? 0 : 'auto', left: isFullscreen ? 0 : 'auto',
            width: isFullscreen ? '100vw' : 'auto', height: isFullscreen ? '100vh' : 'auto',
            zIndex: isFullscreen ? 9990 : 1,
            flex: isFullscreen ? 'none' : 1,
            display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
            padding: isFullscreen ? '60px' : '24px', overflow: 'hidden',
            boxSizing: 'border-box', transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)'
          }}>
            {/* Top Stat Row */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 10 }}>
              <div style={{
                background: 'rgba(239,68,68,0.15)', border: '1px solid #ef4444', color: '#ef4444',
                padding: '6px 16px', borderRadius: '20px', fontWeight: 'bold', fontSize: '14px',
                display: 'flex', alignItems: 'center', gap: '8px',
                boxShadow: '0 0 20px rgba(239,68,68,0.4)'
              }}>
                <div style={{ width: 8, height: 8, background: '#ef4444', borderRadius: '50%' }} /> LIVE
              </div>
              <div style={{
                background: 'rgba(255,255,255,0.05)', color: '#fff',
                padding: '6px 16px', borderRadius: '20px', fontSize: '14px',
                display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid rgba(255,255,255,0.1)'
              }}>
                <Eye size={16} /> 1.3K spectators
              </div>
            </div>

            {/* Center Anchor Graphics */}
            <div style={{
              position: 'absolute', top: '45%', left: '50%', transform: 'translate(-50%, -50%)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px', opacity: 0.6
            }}>
              <Radio size={isFullscreen ? 120 : 72} color="#64748b" style={{ transition: 'all 0.3s' }} />
              <div style={{ color: '#475569', fontSize: '16px', letterSpacing: '0.5px' }}>
                Stream HLS — Connect your RTMP/HLS URL
              </div>
            </div>

            {/* Bottom Controls Row - Linear Gradient Edge-to-Edge */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', zIndex: 10,
              background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)',
              padding: isFullscreen ? '80px 60px 40px 60px' : '40px 24px 16px 24px', position: 'absolute', bottom: 0, left: 0, right: 0,
              transition: 'all 0.3s ease'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{
                  width: '44px', height: '44px', borderRadius: '50%', background: '#166534',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  border: focusSection === 'player' && playerIndex === 0 ? '3px solid #4ade80' : '2px solid transparent',
                  transform: focusSection === 'player' && playerIndex === 0 ? 'scale(1.15)' : 'scale(1)',
                  boxShadow: focusSection === 'player' && playerIndex === 0 ? '0 0 20px rgba(74,222,128,0.5)' : 'none',
                  transition: 'all 0.2s ease', cursor: 'pointer'
                }}>
                  {isPlaying ? <Pause color="#fff" fill="#fff" size={20} /> : <Play color="#fff" fill="#fff" size={20} style={{ marginLeft: '4px' }} />}
                </div>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#f8fafc', letterSpacing: '0.5px', textShadow: '0 2px 4px rgba(0,0,0,0.5)' }}>Sunday Worship LIVE</h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', paddingBottom: '4px' }}>

                {/* Dropdown Anchor Structure */}
                <div style={{ position: 'relative' }}>
                  <div style={{
                    padding: '6px 14px', borderRadius: '10px', background: 'rgba(255,255,255,0.15)', backdropFilter: 'blur(4px)',
                    color: '#fff', fontSize: '14px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px',
                    border: focusSection === 'player' && playerIndex === 1 ? '2px solid #22c55e' : '2px solid transparent',
                    transform: focusSection === 'player' && playerIndex === 1 ? 'scale(1.1)' : 'none',
                    transition: 'all 0.2s', zIndex: 50
                  }}>
                    {CAMERAS[cameraIndex]} <span style={{ fontSize: '10px', marginTop: '2px' }}>▼</span>
                  </div>

                  {/* Absolute TV Dropdown Overlay */}
                  {isDropdownOpen && (
                    <div style={{
                      position: 'absolute', bottom: 'calc(100% + 12px)', left: '50%', transform: 'translateX(-50%)',
                      background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(10px)',
                      border: '1px solid #22c55e', borderRadius: '16px',
                      padding: '8px', display: 'flex', flexDirection: 'column', gap: '4px',
                      minWidth: '160px', zIndex: 100, boxShadow: '0 20px 40px rgba(0,0,0,0.5)'
                    }}>
                      {CAMERAS.map((cam, idx) => {
                        const isHov = hoverCameraIndex === idx;
                        return (
                          <div key={idx} style={{
                            padding: '12px 16px', borderRadius: '10px',
                            background: isHov ? '#22c55e' : 'transparent',
                            color: isHov ? '#000' : '#e2e8f0',
                            fontSize: '14px', fontWeight: 'bold',
                            textAlign: 'center', transition: 'all 0.1s'
                          }}>
                            {cam}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div style={{
                  color: focusSection === 'player' && playerIndex === 2 ? '#22c55e' : '#e2e8f0',
                  transform: focusSection === 'player' && playerIndex === 2 ? 'scale(1.2)' : 'none',
                  transition: 'all 0.2s', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
                }}><Share2 size={20} /></div>

                <div style={{
                  color: focusSection === 'player' && playerIndex === 3 ? '#22c55e' : '#e2e8f0',
                  transform: focusSection === 'player' && playerIndex === 3 ? 'scale(1.2)' : 'none',
                  transition: 'all 0.2s', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'
                }}><Maximize size={20} /></div>
              </div>
            </div>
          </div>

          {/* REACT BLOCK */}
          <div style={{
            background: '#0a1118', borderRadius: '16px', padding: '16px 24px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <h3 style={{ margin: '0 0 12px 0', fontSize: '13px', color: '#64748b', letterSpacing: '1px' }}>REACT</h3>
            <div style={{ display: 'flex', gap: '16px' }}>
              {REACT_EMOJIS.map((emoji, idx) => {
                const isFoc = focusSection === 'reactions' && reactionIndex === idx;
                return (
                  <div key={idx} style={{
                    width: '48px', height: '48px', borderRadius: '50%',
                    background: '#1e293b', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '20px',
                    border: isFoc ? '3px solid #22c55e' : '2px solid transparent',
                    transform: isFoc ? 'scale(1.15) translateY(-4px)' : 'scale(1)',
                    boxShadow: isFoc ? '0 8px 16px rgba(34,197,94,0.3)' : 'none',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)'
                  }}>
                    {emoji}
                  </div>
                );
              })}
            </div>
          </div>

          {/* UPCOMING PROGRAM BLOCK */}
          <div style={{
            background: '#0a1118', borderRadius: '20px', padding: '24px',
            border: '1px solid rgba(255,255,255,0.05)'
          }}>
            <h3 style={{ margin: '0 0 16px 0', fontSize: '14px', color: '#64748b', letterSpacing: '1px' }}>UPCOMING PROGRAM</h3>
            <div style={{ display: 'flex', gap: '20px' }}>
              {PROGRAMS.map((prog, idx) => {
                const isFoc = focusSection === 'programs' && programIndex === idx;
                return (
                  <div key={idx} style={{
                    flex: 1, background: '#051810', borderRadius: '16px', padding: '20px',
                    border: isFoc ? '2px solid #22c55e' : '1px solid rgba(34,197,94,0.1)',
                    transform: isFoc ? 'scale(1.05)' : 'none',
                    boxShadow: isFoc ? '0 10px 20px rgba(34,197,94,0.15)' : 'none',
                    transition: 'all 0.2s ease'
                  }}>
                    <h4 style={{ margin: '0 0 8px 0', fontSize: '16px', color: '#fff' }}>{prog.title}</h4>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '13px' }}>
                      <Clock size={14} color="#22c55e" /> {prog.time}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Chat */}
        <div style={{
          width: '350px', background: '#0a1118', borderRadius: '24px',
          border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column',
          padding: '24px', boxSizing: 'border-box'
        }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '20px', fontWeight: 'bold', color: '#fff' }}>
              <MessageSquare color="#22c55e" /> Live chat
            </div>
            <div style={{ color: '#475569', fontSize: '14px' }}>{chatHistory.length} posts</div>
          </div>

          {/* Filters */}
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
            {FILTER_EMOJIS.map((emoji, idx) => {
              const isFoc = focusSection === 'chatFilters' && filterIndex === idx;
              return (
                <div key={idx} style={{
                  width: '44px', height: '44px', borderRadius: '50%', background: '#1e293b',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
                  border: isFoc ? '2px solid #22c55e' : '1px solid transparent',
                  transform: isFoc ? 'scale(1.1)' : 'none', transition: 'all 0.2s'
                }}>
                  {emoji}
                </div>
              );
            })}
          </div>

          {/* Scrollable Transcript */}
          <div style={{
            flex: 1, overflowY: 'hidden', display: 'flex', flexDirection: 'column', gap: '12px',
            marginBottom: '24px', position: 'relative', maskImage: 'linear-gradient(to top, transparent, black 5%, black)'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', paddingRight: '8px' }}>
              {chatHistory.map((msg, idx) => (
                <div key={idx} style={{
                  background: '#1e293b', borderRadius: '16px', padding: '16px',
                  display: 'flex', flexDirection: 'column', gap: '6px'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '28px', height: '28px', borderRadius: '50%', background: msg.color,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '12px', fontWeight: 'bold', color: '#000'
                    }}>
                      {msg.id}
                    </div>
                    <span style={{ fontSize: '14px', fontWeight: 'bold', color: msg.color }}>{msg.name}</span>
                  </div>
                  <div style={{ fontSize: '15px', color: '#e2e8f0', marginLeft: '38px', lineHeight: '1.4' }}>
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          </div>

          {/* Mock Input Area */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{
              flex: 1, background: '#1e293b', borderRadius: '16px', padding: '14px 18px',
              border: focusSection === 'chatInput' && inputIndex === 0 ? '2px solid #22c55e' : '1px solid transparent',
              color: message ? '#fff' : '#64748b', fontSize: '14px',
              transform: focusSection === 'chatInput' && inputIndex === 0 ? 'scale(1.02)' : 'none',
              transition: 'all 0.2s', overflow: 'hidden', whiteSpace: 'nowrap', cursor: 'pointer'
            }}>
              {message || 'Type here...'}
              {(focusSection === 'chatInput' && inputIndex === 0 && !keyboardVisible) && <span style={{ color: '#22c55e', marginLeft: '4px', fontWeight: 'bold' }}>|</span>}
            </div>

            <div style={{
              width: '48px', height: '48px', borderRadius: '14px', background: '#22c55e',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: focusSection === 'chatInput' && inputIndex === 1 ? '3px solid #fff' : '2px solid transparent',
              transform: focusSection === 'chatInput' && inputIndex === 1 ? 'scale(1.1)' : 'none',
              boxShadow: focusSection === 'chatInput' && inputIndex === 1 ? '0 0 15px rgba(34,197,94,0.5)' : 'none',
              transition: 'all 0.2s', cursor: 'pointer'
            }}>
              <Send color="#000" size={20} style={{ marginLeft: '-2px' }} />
            </div>
          </div>
        </div>
      </div>

      {/* FULLSCREEN TV WEB KEYBOARD MODAL */}
      {keyboardVisible && (
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
          background: 'rgba(2,4,8,0.85)', backdropFilter: 'blur(12px)',
          zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          animation: 'fadeIn 0.2s ease forwards'
        }}>
          <style>{`@keyframes fadeIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }`}</style>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
            <MessageSquare color="#22c55e" size={32} />
            <h1 style={{ margin: 0, fontSize: '32px', color: '#fff' }}>Drafting Message</h1>
          </div>

          <div style={{
            width: '800px', background: '#1e293b', borderRadius: '24px', padding: '24px 32px',
            fontSize: '24px', color: message ? '#fff' : '#64748b', marginBottom: '40px',
            border: '2px solid #22c55e', boxShadow: '0 0 40px rgba(34,197,94,0.15)',
            minHeight: '40px', display: 'flex', alignItems: 'center', overflow: 'hidden', whiteSpace: 'nowrap'
          }}>
            {message || 'Type something to send...'}
            <span style={{ color: '#22c55e', marginLeft: '4px', fontWeight: 'bold', animation: 'blink 1s step-end infinite' }}>|</span>
            <style>{`@keyframes blink { 50% { opacity: 0; } }`}</style>
          </div>

          <div style={{
            background: 'linear-gradient(180deg, #0f172a, #020617)',
            borderRadius: '32px', padding: '40px', border: '1px solid #1e293b',
            display: 'flex', flexDirection: 'column', gap: '16px'
          }}>
            {KEYBOARD_LAYOUT.map((rowArr, rId) => (
              <div key={rId} style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                {rowArr.map((kChar, cId) => {
                  const isFoc = kbRow === rId && kbCol === cId;
                  const isSpecial = rId === 4;
                  const flexVal = isSpecial ? (cId === 0 ? 4 : cId === 3 ? 3 : 2) : 1;

                  return (
                    <div key={cId} style={{
                      flex: flexVal, width: isSpecial ? 'auto' : '64px', height: '64px',
                      background: isFoc ? '#22c55e' : 'rgba(255,255,255,0.05)',
                      color: isFoc ? '#000' : '#fff', borderRadius: '16px',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 'bold', fontSize: isSpecial ? '18px' : '24px',
                      border: isFoc ? 'none' : '1px solid rgba(255,255,255,0.1)',
                      transform: isFoc ? 'scale(1.1)' : 'none',
                      boxShadow: isFoc ? '0 10px 20px rgba(34,197,94,0.3)' : 'none',
                      transition: 'all 0.1s ease', cursor: 'pointer'
                    }}>
                      {kChar}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>

          <div style={{ marginTop: '32px', color: '#64748b', fontSize: '18px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            <X size={20} /> Press <strong>Escape / Back</strong> on your remote to cancel
          </div>
        </div>
      )}
    </div>
  );
};

export default LivePage;
