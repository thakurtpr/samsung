import React, { useState, useEffect, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import api from '../services/api';
import { Mic, Headphones, Play, Shield, Globe, Star, Users, Loader2 } from 'lucide-react';

const PodcastPage = ({ navigate, user }) => {
  // Focus State: "sidebar", "back", "emissions", "latest"
  const [focusSection, setFocusSection] = useState('emissions');
  const [emissionsIndex, setEmissionsIndex] = useState(0);
  const [latestIndex, setLatestIndex] = useState(0);
  const [sidebarIndex, setSidebarIndex] = useState(3);

  const [podcasts, setPodcasts] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const emissionsRefs = useRef([]);
  const latestRefs = useRef([]);

  // const emissions = ...
  // const latestEpisodes = ...

  // Auto Scroll On Focus
  useEffect(() => {
    if (focusSection === 'emissions' && emissionsRefs.current[emissionsIndex]) {
      emissionsRefs.current[emissionsIndex].scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest"
      });
    } else if (focusSection === 'latest' && latestRefs.current[latestIndex]) {
      latestRefs.current[latestIndex].scrollIntoView({
        behavior: "smooth",
        block: "center",
        inline: "nearest"
      });
    }
  }, [focusSection, emissionsIndex, latestIndex]);

  useEffect(() => {
    const fetchPodcasts = async () => {
      try {
        setLoading(true);
        const response = await api.get('/api/admin/podcasts');
        const podcastList = response.data.data.map((p, i) => ({
          ...p,
          icon: [Shield, Globe, Star, Users][i % 4],
          episodesCount: p.total_episodes || 0
        }));
        setPodcasts(podcastList);
        
        // Fetch episodes for the first podcast by default to fill "Latest"
        if (podcastList.length > 0) {
          const episodesRes = await api.get(`/api/admin/podcasts/${podcastList[0].id}/episodes`);
          setEpisodes(episodesRes.data.data || []);
        }
        setError(null);
      } catch (err) {
        console.error('Error fetching podcasts:', err);
        setError('Failed to load podcasts.');
      } finally {
        setLoading(false);
      }
    };
    fetchPodcasts();
  }, []);

  // Handle Event Firing
  const handleEnter = () => {
    if (focusSection === 'back') {
      navigate('home');
    } else if (focusSection === 'sidebar') {
      const menuItemsNavs = user 
        ? ['home', 'library', 'live', 'podcast', 'radio', 'search', 'settings', 'profile']
        : ['home', 'library', 'live', 'podcast', 'radio', 'search', 'profile', 'settings'];
      if (menuItemsNavs[sidebarIndex] !== 'podcast') {
        navigate(menuItemsNavs[sidebarIndex]);
      }
    } else if (focusSection === 'emissions') {
      console.log('Subscribe to:', podcasts[emissionsIndex]?.title);
    } else if (focusSection === 'latest') {
      console.log('Play episode:', episodes[latestIndex]?.title);
    }
  };

  const handleDown = () => {
    if (focusSection === 'sidebar') {
      const maxSidebar = 7;
      setSidebarIndex((prev) => Math.min(prev + 1, maxSidebar));
    }
    else if (focusSection === 'back') {
      setFocusSection('emissions');
      setEmissionsIndex(0);
    }
    else if (focusSection === 'emissions') {
      if (emissionsIndex + 4 < podcasts.length) {
        setEmissionsIndex((prev) => prev + 4);
      } else {
        setFocusSection('latest');
        setLatestIndex(0);
      }
    } else if (focusSection === 'latest') {
      setLatestIndex((prev) => Math.min(prev + 1, episodes.length - 1));
    }
  };

  const handleUp = () => {
    if (focusSection === 'sidebar') setSidebarIndex((prev) => Math.max(prev - 1, 0));
    else if (focusSection === 'emissions') {
      if (emissionsIndex - 4 >= 0) {
        setEmissionsIndex((prev) => prev - 4);
      } else {
        setFocusSection('back');
      }
    } else if (focusSection === 'latest') {
      if (latestIndex > 0) {
        setLatestIndex((prev) => prev - 1);
      } else {
        setFocusSection('emissions');
        setEmissionsIndex((prev) => {
          const bottomRowStartIndex = Math.floor((podcasts.length - 1) / 4) * 4;
          return Math.min(bottomRowStartIndex, podcasts.length - 1);
        });
      }
    }
  };

  const handleLeft = () => {
    if (focusSection === 'back') {
      setFocusSection('sidebar');
      setSidebarIndex(3);
    } else if (focusSection === 'emissions') {
      if (emissionsIndex % 4 > 0) {
        setEmissionsIndex((prev) => prev - 1);
      } else {
        setFocusSection('sidebar');
      }
    } else if (focusSection === 'latest') {
      setFocusSection('sidebar');
    }
  };

  const handleRight = () => {
    if (focusSection === 'sidebar') setFocusSection('emissions');
    else if (focusSection === 'emissions') {
      if ((emissionsIndex + 1) % 4 !== 0 && emissionsIndex + 1 < podcasts.length) {
        setEmissionsIndex((prev) => prev + 1);
      }
    }
  };

  // Keyboard / Remote Navigation Global Hook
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

      // Prevent scroll bleed
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
        e.preventDefault();
      }

      // ENTER / OK BUTTON
      if (key === "Enter") {
        handleEnter();
      }

      // BACK BUTTON (Samsung Remote)
      if (key === "Backspace" || key === "Escape") {
        navigate("home");
      }

      // ARROW KEYS
      if (key === "ArrowUp") handleUp();
      if (key === "ArrowDown") handleDown();
      if (key === "ArrowLeft") handleLeft();
      if (key === "ArrowRight") handleRight();
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [focusSection, emissionsIndex, latestIndex, sidebarIndex, navigate, user]);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#020408',
      color: '#fff',
      display: 'flex',
      overflow: 'hidden',
      fontFamily: '"Plus Jakarta Sans", sans-serif'
    }}>
      <Sidebar
        focus={{ section: focusSection === 'back' ? null : focusSection, rowIndex: sidebarIndex }}
        navigate={navigate}
        activePage="podcast"
        user={user}
      />

      <div style={{
        flex: 1,
        marginLeft: '80px',
        paddingLeft: "40px",
        paddingRight: "40px",
        paddingTop: "40px",
        paddingBottom: "80px",
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflowY: 'auto',
        overflowX: 'hidden',
        scrollBehavior: 'smooth',
        scrollbarWidth: 'none',
        msOverflowStyle: 'none',
        boxSizing: 'border-box'
      }}>
        {/* Back Button Section */}
        <div style={{ marginBottom: '20px' }}>
          <div
            tabIndex={0}
            onFocus={() => setFocusSection("back")}
            onClick={() => navigate('home')}
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "16px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: focusSection === "back" ? "rgba(34,197,94,0.2)" : "rgba(255,255,255,0.05)",
              border: focusSection === "back" ? "1px solid #22C55E" : "1px solid rgba(255,255,255,0.08)",
              transition: "all 0.2s ease",
              cursor: 'pointer',
              transform: focusSection === "back" ? "scale(1.05)" : "scale(1)",
              boxShadow: focusSection === "back" ? "0 0 20px rgba(34,197,94,0.3)" : "none"
            }}
          >
            ←
          </div>
        </div>

        {/* Header Section */}
        <div style={{ marginBottom: '40px' }}>
          <h1 style={{
            fontSize: '36px',
            fontWeight: '700',
            margin: '0 0 8px 0',
            color: '#fff',
            fontFamily: '"Outfit", sans-serif'
          }}>
            Podcasts
          </h1>
          <h2 style={{
            fontSize: '18px',
            color: '#94A3B8',
            margin: 0,
            fontWeight: 'normal'
          }}>
            Spiritual Shows — Esprit Sage TV
          </h2>
        </div>

        {/* EMISSIONS SECTION */}
        <div style={{ marginBottom: '50px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 20px 0', color: '#fff' }}>
            Emissions
          </h2>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "32px",
            marginTop: "20px",
            width: "calc(100% + 32px)",
            margin: "20px -16px 0 -16px",
            padding: "16px",
            boxSizing: 'border-box',
            minHeight: '200px'
          }}>
            {loading ? (
              <div style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 0', gap: '16px' }}>
                <Loader2 size={42} className="animate-spin" color="#22C55E" />
                <span style={{ color: '#94A3B8' }}>Loading emissions...</span>
              </div>
            ) : error ? (
              <div style={{ gridColumn: 'span 4', textAlign: 'center', color: '#EF4444' }}>{error}</div>
            ) : podcasts.length === 0 ? (
              <div style={{ gridColumn: 'span 4', textAlign: 'center', color: '#94A3B8' }}>No emissions found.</div>
            ) : (
              podcasts.map((item, index) => {
                const isFocused = focusSection === 'emissions' && emissionsIndex === index;
                return (
                  <div
                    key={item.id}
                    ref={(el) => (emissionsRefs.current[index] = el)}
                    style={{
                      width: "100%",
                      height: "360px",
                      borderRadius: "24px",
                      background: "linear-gradient(180deg, rgba(15,23,42,0.9), rgba(2,6,23,0.95))",
                      padding: "20px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      border: isFocused ? "1px solid #22C55E" : "1px solid rgba(255,255,255,0.08)",
                      transform: isFocused ? "scale(1.08)" : "scale(1)",
                      boxShadow: isFocused ? "0 0 20px rgba(34,197,94,0.3)" : "none",
                      transition: "all 0.2s ease",
                      overflow: "visible",
                      boxSizing: 'border-box',
                      zIndex: isFocused ? 10 : 1
                    }}
                  >
                    <div style={{ alignSelf: 'flex-start', backgroundColor: 'rgba(34,197,94,0.15)', width: '60px', height: '60px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%' }}>
                      {item.thumbnail ? (
                        <img src={item.thumbnail} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                      ) : (
                        <item.icon size={36} color={isFocused ? '#ffffff' : '#22C55E'} />
                      )}
                    </div>
                    <div style={{ textAlign: 'left', marginTop: '12px' }}>
                      <h3 style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: 'bold', color: '#fff', fontFamily: '"Outfit", sans-serif' }}>{item.title}</h3>
                      <div style={{ color: '#22C55E', fontSize: '14px', fontWeight: '600' }}>{item.episodesCount} Episodes</div>
                    </div>
                    <p style={{ fontSize: '14px', color: '#94A3B8', textAlign: 'left', margin: '0 0 16px 0', lineHeight: '1.4', height: '60px', overflow: 'hidden' }}>
                      {item.description || 'No description available.'}
                    </p>
                    <div style={{
                      background: "#22C55E",
                      color: "#000",
                      padding: "10px",
                      borderRadius: "999px",
                      textAlign: "center",
                      fontWeight: "600",
                      width: '100%',
                      boxSizing: 'border-box',
                      transition: 'all 0.2s ease'
                    }}>
                      Subscribe
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* LATEST EPISODES SECTION */}
        <div style={{ width: '100%', paddingBottom: '50px', marginTop: '40px' }}>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: '0 0 20px 0', color: '#fff' }}>
            Latest episodes
          </h2>
          <div style={{
            display: 'flex',
            flexDirection: 'column',
            width: 'calc(100% + 32px)',
            margin: '0 -16px',
            padding: '16px',
            boxSizing: 'border-box'
          }}>
            {loading ? (
               <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0', color: '#94A3B8' }}>Loading episodes...</div>
            ) : episodes.length === 0 ? (
               <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 0', color: '#94A3B8' }}>No episodes found.</div>
            ) : (
              episodes.map((ep, index) => {
                const isFocused = focusSection === 'latest' && latestIndex === index;
                return (
                  <div
                    key={ep.id}
                    ref={(el) => (latestRefs.current[index] = el)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "20px 30px",
                      borderRadius: "18px",
                      background: isFocused ? "linear-gradient(90deg, rgba(20,30,50,0.95), rgba(15,23,42,0.9))" : "rgba(15,23,42,0.8)",
                      marginTop: index === 0 ? "0" : "16px",
                      border: isFocused ? "2px solid #22C55E" : "2px solid transparent",
                      transform: isFocused ? "scale(1.03)" : "scale(1)",
                      boxShadow: isFocused ? "0 0 24px rgba(34,197,94,0.4)" : "none",
                      transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                      boxSizing: 'border-box',
                      zIndex: isFocused ? 10 : 1
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                      {ep.thumbnail ? (
                        <img src={ep.thumbnail} alt={ep.title} style={{ width: '60px', height: '60px', borderRadius: '12px', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '60px', height: '60px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Headphones size={30} color="#22C55E" />
                        </div>
                      )}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <h4 style={{ margin: 0, fontSize: '18px', fontWeight: 'bold', color: '#fff' }}>{ep.title}</h4>
                        <span style={{ fontSize: '14px', color: '#94A3B8' }}>{ep.subtitle || 'Episode'}</span>
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                      <span style={{ fontSize: '16px', color: '#94A3B8', fontWeight: '500' }}>{ep.duration || '00:00'}</span>
                      <div style={{
                        width: '48px', height: '48px', borderRadius: '50%',
                        background: isFocused ? '#22C55E' : 'rgba(255,255,255,0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'all 0.2s ease'
                      }}>
                        <Play size={24} fill={isFocused ? "#000" : "#fff"} color={isFocused ? "#000" : "#fff"} style={{ marginLeft: '4px' }} />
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

export default PodcastPage;
