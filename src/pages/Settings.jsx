import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import {
  Film, Bell, Tv, Globe, Accessibility, Lock, Info,
  ChevronRight, ChevronDown, Trash2, Headset, Minus, Plus, Settings as SettingsIcon
} from 'lucide-react';

const Settings = ({ navigate, user }) => {
  // Navigation Flow State
  const [focusSection, setFocusSection] = useState('leftCol'); // 'sidebar', 'back', 'leftCol', 'rightCol', 'dropdown', 'shortcutsModal'
  const [sidebarIndex, setSidebarIndex] = useState(7); // Index 7 is Settings
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [shortcutIndex, setShortcutIndex] = useState(4); // 0-3 list, 4 is close button

  const [leftRow, setLeftRow] = useState(0); // 0-8
  const [rightRow, setRightRow] = useState(0); // 0-7

  // Settings Values State
  const [autoplay, setAutoplay] = useState(true);
  const [subtitles, setSubtitles] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [highContrast, setHighContrast] = useState(false);

  const [textSize, setTextSize] = useState(100);

  const [dropdownActive, setDropdownActive] = useState(null); // 'quality' or 'language'
  const [dropdownIndex, setDropdownIndex] = useState(0);
  const [quality, setQuality] = useState('Auto');
  const [language, setLanguage] = useState('English');

  const QUALITY_OPTIONS = ['Auto', '4K', '1080p', '720p', '480p'];
  const LANGUAGE_OPTIONS = ["English", "Português", "Hindi"];

  const shortcutsArr = [
    { key: "OK / Enter", action: "Select / Open" },
    { key: "Arrows ⬆⬇⬅➡", action: "Navigate Interface" },
    { key: "Back / Esc", action: "Return to previous screen" },
    { key: "Media Keys", action: "Media playback control" }
  ];

  const mainScrollRef = useRef(null);

  // New: Automated DOM Focus Engine
  useEffect(() => {
    let selector = "";
    if (focusSection === 'back') selector = '[data-section="back"]';
    else if (focusSection === 'leftCol') selector = `[data-section="leftCol"][data-row="${leftRow}"]`;
    else if (focusSection === 'rightCol') selector = `[data-section="rightCol"][data-row="${rightRow}"]`;
    else if (focusSection === 'dropdown') selector = `[data-section="dropdown"]`;
    else if (focusSection === 'shortcutsModal') selector = `[data-section="shortcuts"][data-row="${shortcutIndex}"]`;
    
    if (selector) {
      const el = document.querySelector(selector);
      if (el) el.focus();
    }
  }, [focusSection, leftRow, rightRow, shortcutIndex, dropdownActive]);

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

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(key)) {
        e.preventDefault();
      }

      if (key === 'Backspace' || key === 'Escape') {
        if (showShortcuts) {
          setShowShortcuts(false);
          setFocusSection('leftCol');
          return;
        }
        if (focusSection === 'dropdown') {
          setFocusSection(dropdownActive === 'quality' ? 'leftCol' : 'rightCol');
          setDropdownActive(null);
        } else {
          navigate('home');
        }
        return;
      }

      // Enter Press Intercept Engine
      if (key === 'Enter') {
        const now = Date.now();
        if (now - (window.lastEnterTime || 0) < 300) return; // Prevent TV remote key bouncing
        window.lastEnterTime = now;

        if (focusSection === 'shortcutsModal') {
          if (shortcutIndex === shortcutsArr.length) {
            setShowShortcuts(false);
            setFocusSection('leftCol');
          }
          return;
        }

        if (focusSection === 'sidebar') {
          const menuItemsNavs = user 
            ? ['home', 'library', 'live', 'podcast', 'radio', 'search', 'settings', 'profile']
            : ['home', 'library', 'live', 'podcast', 'radio', 'search', 'profile', 'settings'];
          if (menuItemsNavs[sidebarIndex] !== 'settings') navigate(menuItemsNavs[sidebarIndex]);
        }
        else if (focusSection === 'back') {
          navigate('home');
        }
        else if (focusSection === 'dropdown') {
          if (dropdownActive === 'quality') setQuality(QUALITY_OPTIONS[dropdownIndex]);
          if (dropdownActive === 'language') setLanguage(LANGUAGE_OPTIONS[dropdownIndex]);

          setFocusSection(dropdownActive === 'quality' ? 'leftCol' : 'rightCol');
          setDropdownActive(null);
        }
        else if (focusSection === 'leftCol') {
          if (leftRow === 0) setAutoplay(prev => !prev);
          if (leftRow === 1) {
            setDropdownActive('quality');
            const idx = QUALITY_OPTIONS.indexOf(quality);
            setDropdownIndex(idx >= 0 ? idx : 0);
            setFocusSection('dropdown');
          }
          if (leftRow === 2) setSubtitles(prev => !prev);
          if (leftRow === 3) setPushNotifs(prev => !prev);
          if (leftRow === 8) {
            setShowShortcuts(true);
            setShortcutIndex(shortcutsArr.length); // Default to Close button (index 4)
            setFocusSection('shortcutsModal');
          }
        }
        else if (focusSection === 'rightCol') {
          if (rightRow === 0) {
            setDropdownActive('language');
            const idx = LANGUAGE_OPTIONS.indexOf(language);
            setDropdownIndex(idx >= 0 ? idx : 0);
            setFocusSection('dropdown');
          }
          if (rightRow === 3) setHighContrast(prev => !prev);
          if (rightRow === 4) console.log("Action Triggered: Clear History");
          if (rightRow === 5) console.log("Action Triggered: Clear Searches");
        }
        return; // Always prevent default cascades
      }

      // Spatial Processing Engine
      let newSection = focusSection;
      let newLeft = leftRow;
      let newRight = rightRow;
      let newDrop = dropdownIndex;
      let newSidebar = sidebarIndex;

      if (focusSection !== 'shortcutsModal') {
        switch (key) {
          case 'ArrowRight':
            if (focusSection === 'sidebar') newSection = 'back';
            else if (focusSection === 'back') newSection = 'leftCol';
            else if (focusSection === 'leftCol') {
              newSection = 'rightCol';
              // Snap to nearest mathematically
              if (leftRow <= 2) newRight = Math.min(leftRow, 1);
              else if (leftRow <= 5) newRight = Math.min(leftRow - 1, 3);
              else newRight = Math.min(leftRow - 2, 7);
            }
            else if (focusSection === 'rightCol') {
              // Text Size Stepper (+) Support
              if (rightRow === 2 && textSize < 200) setTextSize(prev => prev + 25);
            }
            break;

          case 'ArrowLeft':
            if (focusSection === 'rightCol') {
              // Text Size Stepper (-) Support overrides jump if we aren't escaping
              if (rightRow === 2 && textSize > 50) {
                setTextSize(prev => prev - 25);
              } else {
                newSection = 'leftCol';
                // Snap mapping backwards
                if (rightRow <= 1) newLeft = rightRow;
                else if (rightRow <= 3) newLeft = rightRow + 1;
                else newLeft = Math.min(rightRow + 2, 8);
              }
            }
            else if (focusSection === 'back') newSection = 'sidebar';
            else if (focusSection === 'leftCol') newSection = 'sidebar';
            break;

          case 'ArrowDown':
            if (focusSection === 'sidebar') {
              newSidebar = Math.min(7, sidebarIndex + 1);
            }
            else if (focusSection === 'dropdown') {
              const maxDrop = dropdownActive === 'quality' ? QUALITY_OPTIONS.length - 1 : LANGUAGE_OPTIONS.length - 1;
              newDrop = Math.min(maxDrop, dropdownIndex + 1);
            }
            else if (focusSection === 'back') newSection = 'leftCol';
            else if (focusSection === 'leftCol') newLeft = Math.min(8, leftRow + 1);
            else if (focusSection === 'rightCol') newRight = Math.min(7, rightRow + 1);
            else if (focusSection === 'shortcutsModal') {
              setShortcutIndex(prev => Math.min(shortcutsArr.length, prev + 1));
            }
            break;

          case 'ArrowUp':
            if (focusSection === 'sidebar') newSidebar = Math.max(0, sidebarIndex - 1);
            else if (focusSection === 'dropdown') newDrop = Math.max(0, dropdownIndex - 1);
            else if (focusSection === 'leftCol') {
              if (leftRow === 0) newSection = 'back';
              else newLeft = Math.max(0, leftRow - 1);
            }
            else if (focusSection === 'rightCol') {
              if (rightRow === 0) newSection = 'back';
              else newRight = Math.max(0, rightRow - 1);
            }
            else if (focusSection === 'shortcutsModal') {
              setShortcutIndex(prev => Math.max(0, prev - 1));
            }
            break;

          default: break;
        }
      }

      setFocusSection(newSection);
      setLeftRow(newLeft);
      setRightRow(newRight);
      setDropdownIndex(newDrop);
      setSidebarIndex(newSidebar);
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [
    focusSection, leftRow, rightRow, sidebarIndex, dropdownActive, dropdownIndex,
    quality, language, textSize, showShortcuts, shortcutIndex, navigate, user
  ]);


  // ---- Reusable Internal Components ----
  const SectionHeader = ({ icon: Icon, title }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '13px', fontWeight: 'bold', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '16px' }}>
      <Icon size={16} /> {title}
    </div>
  );

  const SettingsRow = ({ isFocused, title, subtitle, rightElement, isNonFocusable = false, section, row }) => (
    <div
      tabIndex={isNonFocusable ? -1 : 0}
      data-section={section}
      data-row={row}
      onFocus={(e) => {
        if (!isNonFocusable) {
          e.target.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
            inline: 'nearest'
          });
        }
      }}
      style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '16px 20px',
        background: isFocused ? 'rgba(34,197,94,0.1)' : 'transparent',
        border: isFocused ? '2px solid #22c55e' : '2px solid transparent',
        borderRadius: '16px',
        transform: isFocused ? 'scale(1.02)' : 'scale(1)',
        boxShadow: isFocused ? '0 0 30px rgba(34,197,94,0.2)' : 'none',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        opacity: isNonFocusable ? 0.6 : 1,
        marginBottom: '4px',
        outline: 'none'
      }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>{title}</span>
        <span style={{ fontSize: '14px', color: '#64748b' }}>{subtitle}</span>
      </div>
      <div>{rightElement}</div>
    </div>
  );

  const Toggle = ({ active }) => (
    <div style={{
      width: '50px', height: '28px', borderRadius: '15px',
      background: active ? '#22c55e' : '#334155',
      position: 'relative', transition: 'all 0.3s'
    }}>
      <div style={{
        width: '22px', height: '22px', borderRadius: '12px', background: '#fff',
        position: 'absolute', top: '3px', left: active ? '25px' : '3px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)', transition: 'all 0.3s'
      }} />
    </div>
  );

  const DropdownEl = ({ value, isActive }) => (
    <div
      tabIndex={0}
      style={{
        display: 'flex', alignItems: 'center', gap: '8px',
        background: 'rgba(255,255,255,0.05)', padding: '8px 16px', borderRadius: '12px',
        border: isActive ? '3px solid #00ff9f' : '1px solid rgba(255,255,255,0.1)',
        color: '#fff', fontSize: '15px', fontWeight: 'bold', position: 'relative',
        transform: isActive ? 'scale(1.05)' : 'scale(1)',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        outline: 'none'
      }}>
      {value} <ChevronDown size={16} color="#94a3b8" />

      {isActive && (
        <div style={{
          position: 'absolute', top: '100%', right: 0, marginTop: '8px',
          background: '#0a1118', border: '1px solid #334155', borderRadius: '16px',
          padding: '8px', zIndex: 1000, minWidth: '160px', boxShadow: '0 20px 40px rgba(0,0,0,0.8)'
        }}>
          {(dropdownActive === 'quality' ? QUALITY_OPTIONS : LANGUAGE_OPTIONS).map((opt, i) => (
            <div 
              key={opt}
              tabIndex={0}
              data-section="dropdown"
              data-row={i}
              onFocus={(e) => {
                e.target.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                  inline: 'nearest'
                });
              }}
              style={{
                padding: '12px 16px', borderRadius: '12px',
                background: dropdownIndex === i ? '#22c55e' : 'transparent',
                color: dropdownIndex === i ? '#000' : '#fff', fontWeight: 'bold',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                outline: 'none'
              }}>
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );


  // Render Functions for Sections
  const renderCard = (children) => (
    <div style={{
      background: '#0a1118', borderRadius: '24px', padding: '24px',
      border: '1px solid rgba(255,255,255,0.03)', marginBottom: '24px'
    }}>
      {children}
    </div>
  );


  return (
    <div style={{
      width: '100vw', height: '100vh',
      backgroundColor: '#020408', color: '#ffffff',
      display: 'flex', overflow: 'hidden',
      fontFamily: '"Outfit", "Plus Jakarta Sans", sans-serif'
    }}>
      <Sidebar
        focus={{ section: focusSection === 'sidebar' ? 'sidebar' : null, rowIndex: sidebarIndex }}
        navigate={navigate} activePage="settings" user={user}
      />

      <div
        ref={mainScrollRef}
        style={{
          width: 'calc(100vw - 80px)', height: '100vh', marginLeft: '80px', 
          overflowY: 'auto', overflowX: 'hidden',
          scrollbarWidth: 'none', msOverflowStyle: 'none', 
          boxSizing: 'border-box', scrollBehavior: 'smooth'
        }}
      >
        <style>{`div::-webkit-scrollbar { display: none; }`}</style>

        <div style={{
          display: 'flex', flexDirection: 'column', padding: '48px 64px 100px 64px',
          minHeight: '150vh'
        }}>

          {/* HEADER BACK BUTTON & TITLE */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginBottom: '40px' }}>
            <div
              tabIndex={0}
              data-section="back"
              onFocus={(e) => {
                e.target.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                  inline: 'nearest'
                });
              }}
              onClick={() => navigate('home')}
              style={{
                width: "48px", height: "48px", borderRadius: "12px",
                display: "flex", alignItems: "center", justifyContent: "center",
                background: focusSection === "back" ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.05)",
                border: focusSection === "back" ? "2px solid #22c55e" : "1px solid rgba(255,255,255,0.08)",
                cursor: 'pointer', fontSize: '24px', fontWeight: 'bold', color: '#fff',
                transform: focusSection === "back" ? "scale(1.15)" : "scale(1)",
                boxShadow: focusSection === "back" ? "0 0 30px rgba(34,197,94,0.4)" : "none",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                outline: 'none'
              }}
            >←</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <SettingsIcon size={36} color="#fff" />
                <h1 style={{ margin: 0, fontSize: '36px', fontWeight: 'bold' }}>Settings</h1>
              </div>
              <div style={{ color: '#64748b', fontSize: '18px' }}>
                Customize your Esprit Sage TV experience
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '32px' }}>
            {/* LEFT COLUMN */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>

              {renderCard(
                <>
                  <SectionHeader icon={Film} title="READING" />
                  <SettingsRow section="leftCol" row={0} isFocused={focusSection === 'leftCol' && leftRow === 0} title="Autoplay" subtitle="Start the next video automatically" rightElement={<Toggle active={autoplay} />} />
                  <SettingsRow section="leftCol" row={1} isFocused={(focusSection === 'leftCol' && leftRow === 1) || (focusSection === 'dropdown' && dropdownActive === 'quality')} title="Video quality" subtitle="Default playback quality" rightElement={<DropdownEl value={quality} isActive={dropdownActive === 'quality'} />} />
                  <SettingsRow section="leftCol" row={2} isFocused={focusSection === 'leftCol' && leftRow === 2} title="Subtitles" subtitle="Show default captions" rightElement={<Toggle active={subtitles} />} />
                </>
              )}

              {renderCard(
                <>
                  <SectionHeader icon={Bell} title="NOTIFICATIONS" />
                  <SettingsRow section="leftCol" row={3} isFocused={focusSection === 'leftCol' && leftRow === 3} title="Push notifications" subtitle="Receive alerts for new content" rightElement={<Toggle active={pushNotifs} />} />
                  <SettingsRow section="leftCol" row={4} isFocused={focusSection === 'leftCol' && leftRow === 4} title="Event reminders" subtitle="Pre-live alerts (30 min)" rightElement={<div style={{ color: '#22c55e', display: 'flex', alignItems: 'center', gap: '4px' }}>Active <ChevronRight size={16} /></div>} />
                  <SettingsRow section="leftCol" row={5} isFocused={focusSection === 'leftCol' && leftRow === 5} title="New podcasts" subtitle="Notification by subscriber issue" rightElement={<div style={{ color: '#22c55e', display: 'flex', alignItems: 'center', gap: '4px' }}>Active <ChevronRight size={16} /></div>} />
                </>
              )}

              {renderCard(
                <>
                  <SectionHeader icon={Tv} title="TV NAVIGATION" />
                  <SettingsRow section="leftCol" row={6} isFocused={focusSection === 'leftCol' && leftRow === 6} title="Focus size" subtitle="Focus border size" rightElement={<div style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>Normal <ChevronRight size={16} /></div>} />
                  <SettingsRow section="leftCol" row={7} isFocused={focusSection === 'leftCol' && leftRow === 7} title="Animation Speed" subtitle="Page Transition Speed" rightElement={<div style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>200ms <ChevronRight size={16} /></div>} />
                  <SettingsRow section="leftCol" row={8} isFocused={focusSection === 'leftCol' && leftRow === 8} title="Keyboard shortcuts" subtitle="See all available shortcuts" rightElement={<ChevronRight size={16} color="#64748b" />} />
                </>
              )}

            </div>

            {/* RIGHT COLUMN */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>

              {renderCard(
                <>
                  <SectionHeader icon={Globe} title="LANGUAGE & REGION" />
                  <SettingsRow section="rightCol" row={0} isFocused={(focusSection === 'rightCol' && rightRow === 0) || (focusSection === 'dropdown' && dropdownActive === 'language')} title="Interface Language" subtitle="Application display language" rightElement={<DropdownEl value={language} isActive={dropdownActive === 'language'} />} />
                  <SettingsRow section="rightCol" row={1} isFocused={focusSection === 'rightCol' && rightRow === 1} title="Region" subtitle="Your distribution region" rightElement={<div style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>Switzerland <ChevronRight size={16} /></div>} />
                </>
              )}

              {renderCard(
                <>
                  <SectionHeader icon={Accessibility} title="ACCESSIBILITY" />
                  <SettingsRow section="rightCol" row={2} isFocused={focusSection === 'rightCol' && rightRow === 2} title="Text size" subtitle="Adjust font size" rightElement={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: '#fff', fontWeight: 'bold', fontSize: '18px' }}>
                      <Minus size={22} color={(focusSection === 'rightCol' && rightRow === 2 && textSize > 50) ? '#22c55e' : '#64748b'} />
                      <span>{textSize}%</span>
                      <Plus size={22} color={(focusSection === 'rightCol' && rightRow === 2 && textSize < 200) ? '#22c55e' : '#64748b'} />
                    </div>
                  } />
                  <SettingsRow section="rightCol" row={3} isFocused={focusSection === 'rightCol' && rightRow === 3} title="High contrast" subtitle="Improves visibility" rightElement={<Toggle active={highContrast} />} />
                </>
              )}

              {renderCard(
                <>
                  <SectionHeader icon={Lock} title="DATA & PRIVACY" />
                  <SettingsRow section="rightCol" row={4} isFocused={focusSection === 'rightCol' && rightRow === 4} title="Clear history" subtitle="Delete your viewing history" rightElement={<Trash2 size={20} color="#ef4444" />} />
                  <SettingsRow section="rightCol" row={5} isFocused={focusSection === 'rightCol' && rightRow === 5} title="Clear Searches" subtitle="Delete search history" rightElement={<Trash2 size={20} color="#ef4444" />} />
                  <SettingsRow isFocused={false} isNonFocusable={true} title="Version" subtitle="Esprit Sage TV" rightElement={<div style={{ color: '#64748b', fontWeight: 'bold' }}>v2.0.0</div>} />
                </>
              )}

              {renderCard(
                <>
                  <SectionHeader icon={Info} title="ABOUT" />
                  <SettingsRow section="rightCol" row={6} isFocused={focusSection === 'rightCol' && rightRow === 6} title="Esprit Sage TV" subtitle="French-speaking spiritual streaming platform" rightElement={<ChevronRight size={16} color="#64748b" />} />
                  <SettingsRow section="rightCol" row={7} isFocused={focusSection === 'rightCol' && rightRow === 7} title="Support" subtitle="Need help?" rightElement={<Headset size={20} color="#22c55e" />} />
                </>
              )}

            </div>
          </div>


        </div>
      </div>

      {/* KEYBOARD SHORTCUTS MODAL */}
      {showShortcuts && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          backgroundColor: "rgba(0,0,0,0.7)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 999
        }}>

          <div style={{
            width: "600px",
            background: "#0b1c2c",
            borderRadius: "20px",
            padding: "40px",
            outline: "none",
            boxShadow: "0 20px 60px rgba(0,0,0,0.8)",
            border: "1px solid rgba(255,255,255,0.05)"
          }}>

            {/* Title */}
            <h2 style={{ color: "#fff", margin: "0 0 24px 0", fontSize: "28px" }}>
              Keyboard Shortcuts / Remote Control
            </h2>

            {/* List */}
            {shortcutsArr.map((item, index) => {
              const isListFoc = focusSection === 'shortcutsModal' && shortcutIndex === index;
              return (
                <div 
                  key={index} 
                  tabIndex={0}
                  data-section="shortcuts"
                  data-row={index}
                  onFocus={(e) => {
                    e.target.scrollIntoView({
                      behavior: 'smooth',
                      block: 'center',
                      inline: 'nearest'
                    });
                  }}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "16px 20px",
                    marginTop: "12px",
                    background: isListFoc ? "rgba(34,197,94,0.15)" : "#132c3f",
                    borderRadius: "14px",
                    fontSize: "18px",
                    border: isListFoc ? "2px solid #00ff9f" : "2px solid rgba(255,255,255,0.03)",
                    transform: isListFoc ? "scale(1.03)" : "scale(1)",
                    boxShadow: isListFoc ? "0 0 15px rgba(0,255,159,0.2)" : "none",
                    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                    outline: 'none'
                  }}>
                  <span style={{ color: "#00ff9f", fontWeight: "bold" }}>{item.key}</span>
                  <span style={{ color: isListFoc ? "#fff" : "#ccc" }}>{item.action}</span>
                </div>
              );
            })}

            {/* CLOSE BUTTON */}
            <button
              onClick={() => {
                setShowShortcuts(false);
                setFocusSection('leftCol');
              }}
              tabIndex={0}
              data-section="shortcuts"
              data-row={shortcutsArr.length}
              onFocus={(e) => {
                e.target.scrollIntoView({
                  behavior: 'smooth',
                  block: 'center',
                  inline: 'nearest'
                });
              }}
              style={{
                marginTop: "32px",
                width: "100%",
                padding: "16px",
                background: focusSection === 'shortcutsModal' && shortcutIndex === shortcutsArr.length ? "#22c55e" : "#1e293b",
                color: focusSection === 'shortcutsModal' && shortcutIndex === shortcutsArr.length ? "#000" : "#fff",
                border: focusSection === 'shortcutsModal' && shortcutIndex === shortcutsArr.length ? "3px solid #00ff9f" : "2px solid transparent",
                borderRadius: "14px",
                fontSize: "20px",
                fontWeight: "bold",
                cursor: "pointer",
                outline: "none",
                transform: focusSection === 'shortcutsModal' && shortcutIndex === shortcutsArr.length ? "scale(1.03)" : "scale(1)",
                boxShadow: focusSection === 'shortcutsModal' && shortcutIndex === shortcutsArr.length ? "0 0 30px rgba(34,197,94,0.4)" : "none",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)"
              }}
            >
              ✕ Close
            </button>

          </div>
        </div>
      )}

    </div>
  );
};

export default Settings;
