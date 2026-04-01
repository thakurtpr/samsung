import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useRemoteNavigation } from '../hooks/useRemoteNavigation';
import api from '../services/api';
import { Play, Pause, ArrowLeft, RotateCcw, RotateCw, Heart, Share2, Maximize, ChevronDown, SkipBack, SkipForward, Loader2 } from 'lucide-react';

const RECOMMENDED = [
  { id: 'r0', title: 'Fasting & Prayer — 21 Days', category: 'Prayers', color: '#f59e0b', emoji: '🕯️', duration: '1:05:30', views: '11.2K', progress: 85, isNew: false },
  { id: 'r1', title: 'Intercession — Breaking the Chains', category: 'Prayers', color: '#f59e0b', emoji: '⛓️', duration: '48:15', views: '8.5K', progress: 0, isNew: false },
  { id: 'r2', title: 'Holy Spirit Encounter', category: 'Teaching', color: '#10b981', emoji: '✨', duration: '35:00', views: '15.1K', progress: 0, isNew: true },
  { id: 'r3', title: 'Kingdom Living', category: 'Conferences', color: '#3b82f6', emoji: '👑', duration: '52:20', views: '6.3K', progress: 0, isNew: false },
];

const MovieDetails = ({ navigate, movieData }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [progress, setProgress] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [clicked, setClicked] = useState(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const qualities = ['4K', '1080p', '720p', '480p'];
  const [selectedQuality, setSelectedQuality] = useState('1080p');
  const [menuIndex, setMenuIndex] = useState(1);

  const focus = useRemoteNavigation('details');
  const scrollRef = useRef(null);
  const videoRef = useRef(null);

  // Extract card data — handles both { card: {...} } and direct card objects
  const card = movieData?.card || movieData || {};

  const [videoData, setVideoData] = useState(card);
  const [loading, setLoading] = useState(!card.title && card.id); // Load if we only have ID
  const [error, setError] = useState(null);

  const title = videoData.title || 'Loading...';
  const category = videoData.category || videoData.type || 'Teaching';
  const categoryColor = videoData.color || '#10b981';
  const emoji = videoData.emoji || '🔥';
  const duration = videoData.duration || '00:00';
  const views = videoData.views || '0';
  const focusPosition = movieData?.focusPosition;
  const fromPage = movieData?.fromPage || 'home';
  const videoUrl = videoData.videoUrl || videoData.video_url;
  const description = videoData.description || `A revealing teaching on "${title}".`;

  console.log("DEBUG: Current Video Data:", videoData);
  console.log("DEBUG: Video URL:", videoUrl);

  useEffect(() => {
    if (!movieData && !card.id) navigate('home');
  }, [movieData, card.id, navigate]);

  useEffect(() => {
    const fetchVideoDetails = async () => {
      if (!card.id) return;
      try {
        setLoading(true);
        const response = await api.get(`/api/admin/videos/${card.id}`);
        // Standard view formatting logic
        const formatViews = (count) => {
          if (!count) return '0';
          if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
          return count.toLocaleString();
        };

        const v = response.data.data;
        setVideoData({
          ...card,
          ...v,
          videoUrl: v.video_url,
          views: formatViews(v.views)
        });
        setError(null);
        // Reset view increment tracker for the new video
        setHasIncrementedView(false);
      } catch (err) {
        console.error('Error fetching video details:', err);
        setError('Failed to load video details.');
      } finally {
        setLoading(false);
      }
    };
    fetchVideoDetails();
  }, [card.id]);

  // Load initial progress from localStorage
  useEffect(() => {
    if (card.id) {
      const saved = localStorage.getItem('video_progress');
      if (saved) {
        const history = JSON.parse(saved);
        if (history[card.id]) {
          setProgress(history[card.id]);
        }
      }
    }
  }, [card.id]);

  // Persist progress to localStorage
  useEffect(() => {
    if (card.id && progress > 0) {
      const saved = localStorage.getItem('video_progress');
      const history = saved ? JSON.parse(saved) : {};
      history[card.id] = progress;
      localStorage.setItem('video_progress', JSON.stringify(history));
    }
  }, [card.id, progress]);

  // Sync isPlaying state with actual video element
  useEffect(() => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.play().catch(err => console.error("Playback failed:", err));
      } else {
        videoRef.current.pause();
      }
    }
  }, [isPlaying, videoUrl]);

  // Task 2: Fix Viewer Count Increment
  const [hasIncrementedView, setHasIncrementedView] = useState(false);
  
  const handlePlay = useCallback(async () => {
    if (!card.id || hasIncrementedView) return;
    
    try {
      // Assuming standard increment endpoint: POST /api/admin/videos/:id/views
      // Targetting standard restful pattern if documentation is not explicit
      const response = await api.post(`/api/admin/videos/${card.id}/views`);
      setHasIncrementedView(true);
      console.log(`[Analytics] Successfully incremented view for video ${card.id}`);

      // Sync state: if backend returns updated data, use it.
      // Otherwise, manually increment current count if it's a number.
      if (response.data && response.data.data && typeof response.data.data.views !== 'undefined') {
        const formatViews = (count) => {
          if (!count) return '0';
          if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
          return count.toLocaleString();
        };
        setVideoData(prev => ({ ...prev, views: formatViews(response.data.data.views) }));
      } else {
        // Fallback: manually trigger a re-fetch to ensure accuracy
        const detailRes = await api.get(`/api/admin/videos/${card.id}`);
        const updatedV = detailRes.data.data;
        const formatViews = (count) => {
          if (!count) return '0';
          if (count >= 1000) return `${(count / 1000).toFixed(1)}K`;
          return count.toLocaleString();
        };
        setVideoData(prev => ({ ...prev, views: formatViews(updatedV.views) }));
      }
    } catch (err) {
      console.error('[Analytics] Failed to increment view count:', err);
    }
  }, [card.id, hasIncrementedView]);

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const cur = videoRef.current.currentTime;
      const dur = videoRef.current.duration;
      if (dur > 0) {
        setProgress((cur / dur) * 100);
      }
    }
  };

  const handleLoadedMetadata = () => {
    // Optional: could sync initial duration here if needed
  };

  useEffect(() => {
    if (focus.rowIndex <= 1 && scrollRef.current) {
      scrollRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (focus.rowIndex === 2 && scrollRef.current) {
      scrollRef.current.scrollTo({ top: 350, behavior: 'smooth' });
    } else if (focus.rowIndex === 3 && scrollRef.current) {
      scrollRef.current.scrollTo({ top: 600, behavior: 'smooth' });
    }
  }, [focus.rowIndex]);

  // Quality dropdown key trap
  useEffect(() => {
    if (!isMenuOpen) return;
    const handleMenuKeys = (e) => {
      const keys = [37, 38, 39, 40, 13, 10009, 8, 27];
      if (!keys.includes(e.keyCode)) return;
      e.stopPropagation(); e.preventDefault();
      if (e.keyCode === 38) setMenuIndex(prev => Math.max(0, prev - 1));
      else if (e.keyCode === 40) setMenuIndex(prev => Math.min(qualities.length - 1, prev + 1));
      else if (e.keyCode === 13) { setSelectedQuality(qualities[menuIndex]); setIsMenuOpen(false); }
      else setIsMenuOpen(false);
    };
    window.addEventListener('keydown', handleMenuKeys, { capture: true });
    return () => window.removeEventListener('keydown', handleMenuKeys, { capture: true });
  }, [isMenuOpen, menuIndex, qualities]);

  useEffect(() => {
    const handleBack = () => navigate(fromPage, { focusPosition });
    const handleEnter = (e) => {
      if (isMenuOpen) return;
      const { rowIndex, colIndex } = e.detail;
      setClicked(`${rowIndex}-${colIndex}`);
      setTimeout(() => setClicked(null), 100);

      if (rowIndex === 0 && colIndex === 0) handleBack();
      else if (rowIndex === 1) {
        if (colIndex === 0) setIsPlaying(prev => !prev);
        if (colIndex === 1 && videoRef.current) {
          videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 10);
        }
        if (colIndex === 2 && videoRef.current) {
          videoRef.current.currentTime = Math.min(videoRef.current.duration, videoRef.current.currentTime + 10);
        }
        if (colIndex === 3) setIsFavorite(prev => !prev);
        if (colIndex === 4) console.log('Share');
        if (colIndex === 5) { setMenuIndex(qualities.indexOf(selectedQuality)); setIsMenuOpen(true); }
      } else if (rowIndex === 2) {
        if (colIndex === 0) setIsFavorite(prev => !prev);
        if (colIndex === 1) console.log('Share');
      } else if (rowIndex === 3) {
        navigate('details', { card: RECOMMENDED[colIndex] });
      }
    };
    document.addEventListener('remote-back', handleBack);
    document.addEventListener('remote-enter', handleEnter);
    return () => {
      document.removeEventListener('remote-back', handleBack);
      document.removeEventListener('remote-enter', handleEnter);
    };
  }, [navigate, isMenuOpen, selectedQuality, qualities, focusPosition]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Backspace') {
        e.preventDefault();
        navigate(fromPage, { focusPosition });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, focusPosition]);

  if (!movieData) return null;

  const formatTime = (percent) => {
    if (videoRef.current && videoRef.current.duration > 0) {
      const cur = videoRef.current.currentTime;
      const m = Math.floor(cur / 60);
      const s = Math.floor(cur % 60);
      return `${m}:${s.toString().padStart(2, '0')}`;
    }
    const totalSeconds = 38 * 60 + 15; // fallback
    const cur = Math.floor((percent / 100) * totalSeconds);
    const m = Math.floor(cur / 60);
    const s = cur % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div ref={scrollRef} style={{
      width: '100vw', height: '100vh',
      background: 'linear-gradient(to bottom, #020408, #0a1c12)',
      overflowY: 'auto', overflowX: 'hidden',
      boxSizing: 'border-box',
      fontFamily: "'Plus Jakarta Sans', sans-serif",
      color: '#fff', scrollBehavior: 'smooth'
    }}>

      {/* ---- VIDEO AREA ---- */}
      <div style={{ position: 'relative', width: '100%', height: '75vh', backgroundColor: '#000', overflow: 'hidden' }}>
        {/* Real Video Player */}
        {videoUrl ? (
          <video
            key={videoUrl}
            ref={videoRef}
            src={videoUrl}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onPlay={handlePlay}
            autoPlay={isPlaying}
            preload="auto"
            muted={false}
            playsInline
          />
        ) : (
          /* Placeholder / loading thumbnail */
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '120px', opacity: 0.15
          }}>
            {videoData.thumbnail ? (
              <img src={videoData.thumbnail} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : emoji}
          </div>
        )}

        {/* Gradual overlays for readability */}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, #020408 0%, transparent 60%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, #020408 0%, transparent 30%)', pointerEvents: 'none' }} />

        {/* TOP: Back + Title */}
        <div style={{ position: 'absolute', top: '40px', left: '40px', right: '40px', display: 'flex', alignItems: 'flex-start', gap: '24px', zIndex: 10 }}>
          <div
            tabIndex={0}
            onClick={() => navigate(fromPage, { focusPosition })}
            style={{
              display: 'flex', justifyContent: 'center', alignItems: 'center',
              width: '64px', height: '64px', borderRadius: '16px',
              backgroundColor: 'rgba(255,255,255,0.05)',
              border: focus.rowIndex === 0 && focus.colIndex === 0 ? '2px solid #22c55e' : '2px solid rgba(255,255,255,0.1)',
              boxShadow: focus.rowIndex === 0 && focus.colIndex === 0 ? '0 0 24px rgba(34,197,94,0.5)' : 'none',
              transform: focus.rowIndex === 0 && focus.colIndex === 0 ? 'scale(1.05)' : 'scale(1)',
              transition: 'all 0.2s ease', flexShrink: 0, cursor: 'pointer',
              outline: 'none'
            }}>
            <ArrowLeft size={32} color="#fff" />
          </div>
          <div style={{ marginTop: '4px' }}>
            <h1 style={{ fontSize: '48px', fontWeight: 'bold', margin: '0 0 8px 0', fontFamily: "'Outfit', sans-serif" }}>{title}</h1>
            <p style={{ margin: 0, fontSize: '20px', color: '#9CA3AF', fontWeight: '500' }}>
              <span style={{ color: categoryColor, fontWeight: 'bold' }}>{category}</span> · {duration}
              {loading && <Loader2 size={18} className="animate-spin" style={{ display: 'inline-block', marginLeft: '12px' }} />}
            </p>
          </div>
        </div>

        {/* BOTTOM CONTROLS */}
        <div style={{ position: 'absolute', bottom: 0, left: '40px', right: '40px', paddingBottom: '32px', zIndex: 10 }}>
          {/* Progress bar */}
          <div style={{ width: '100%', height: '4px', backgroundColor: '#334155', borderRadius: '2px', marginBottom: '24px', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, #00ff87, #faff00)', borderRadius: '2px', transition: 'width 0.1s linear' }} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {/* Left controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <ControlIcon icon={isPlaying ? Pause : Play} isFocused={focus.rowIndex === 1 && focus.colIndex === 0} primary clicked={clicked === '1-0'} />
              <ControlIcon icon={RotateCcw} isFocused={focus.rowIndex === 1 && focus.colIndex === 1} clicked={clicked === '1-1'} label="10" />
              <ControlIcon icon={RotateCw} isFocused={focus.rowIndex === 1 && focus.colIndex === 2} clicked={clicked === '1-2'} label="10" />
              <span style={{ fontSize: '20px', color: '#fff', marginLeft: '16px', fontWeight: '600' }}>
                {formatTime(progress)} <span style={{ color: '#64748B' }}>/ {duration}</span>
              </span>
            </div>

            {/* Right controls */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative' }}>
              <ControlIcon icon={Heart} filled={isFavorite} isFocused={focus.rowIndex === 1 && focus.colIndex === 3} clicked={clicked === '1-3'} />
              <ControlIcon icon={Share2} isFocused={focus.rowIndex === 1 && focus.colIndex === 4} clicked={clicked === '1-4'} />

              {/* Quality dropdown */}
              <div style={{
                position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: '56px', padding: '0 24px', borderRadius: '28px',
                backgroundColor: focus.rowIndex === 1 && focus.colIndex === 5 ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)',
                border: focus.rowIndex === 1 && focus.colIndex === 5 ? '2px solid #22c55e' : '2px solid transparent',
                boxShadow: focus.rowIndex === 1 && focus.colIndex === 5 ? '0 0 24px rgba(34,197,94,0.4)' : 'none',
                transform: focus.rowIndex === 1 && focus.colIndex === 5 ? 'scale(1.05)' : 'scale(1)',
                transition: 'all 0.2s ease', fontWeight: 'bold', fontSize: '18px', color: '#fff', gap: '8px'
              }}>
                {selectedQuality} <ChevronDown size={20} />
                {isMenuOpen && (
                  <div style={{
                    position: 'absolute', bottom: '72px', right: 0, width: '160px',
                    backgroundColor: '#1E293B', borderRadius: '16px', padding: '8px',
                    boxShadow: '0 12px 32px rgba(0,0,0,0.8)', zIndex: 100,
                    border: '1px solid rgba(255,255,255,0.1)'
                  }}>
                    {qualities.map((q, idx) => (
                      <div key={q} style={{
                        padding: '12px 16px', borderRadius: '10px',
                        color: menuIndex === idx ? '#000' : '#fff',
                        backgroundColor: menuIndex === idx ? '#22c55e' : 'transparent',
                        fontWeight: menuIndex === idx ? 'bold' : '500', fontSize: '16px',
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                      }}>
                        {q}
                        {q === selectedQuality && menuIndex !== idx && <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#22c55e' }} />}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <ControlIcon icon={Maximize} isFocused={focus.rowIndex === 1 && focus.colIndex === 6} clicked={clicked === '1-6'} />
            </div>
          </div>
        </div>
      </div>

      {/* ---- DETAILS BELOW VIDEO ---- */}
      <div style={{ padding: '40px 40px 160px 40px', maxWidth: '1400px' }}>
        {/* Category + meta */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <span style={{ backgroundColor: categoryColor, color: '#000', padding: '6px 16px', borderRadius: '999px', fontWeight: 'bold', fontSize: '16px' }}>
            {category}
          </span>
          <span style={{ color: '#D1D5DB', fontSize: '18px' }}>· {duration} · {views} views</span>
        </div>

        <p style={{ fontSize: '20px', color: '#9CA3AF', lineHeight: '1.6', marginBottom: '40px', maxWidth: '85%' }}>
          {description}
        </p>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '20px', marginBottom: '64px' }}>
          <ActionButton
            icon={Heart} label="Favorites" filled={isFavorite} primary
            isFocused={focus.rowIndex === 2 && focus.colIndex === 0}
            clicked={clicked === '2-0'}
          />
          <ActionButton
            icon={Share2} label="Share"
            isFocused={focus.rowIndex === 2 && focus.colIndex === 1}
            clicked={clicked === '2-1'}
          />
        </div>

        {/* You might also like */}
        <h2 style={{ fontSize: '28px', fontFamily: "'Outfit', sans-serif", marginBottom: '24px', color: '#fff', display: 'flex', alignItems: 'center', gap: '12px' }}>
          ✨ You might also like
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          {RECOMMENDED.map((item, idx) => {
            const isFoc = focus.rowIndex === 3 && focus.colIndex === idx;
            return (
              <div key={item.id} style={{
                height: '220px', borderRadius: '20px',
                background: 'linear-gradient(145deg, #121822, #0a0e14)',
                border: isFoc ? '2px solid #22c55e' : '1px solid rgba(255,255,255,0.07)',
                transform: isFoc ? 'scale(1.05)' : 'scale(1)',
                boxShadow: isFoc ? '0 20px 40px rgba(34,197,94,0.25)' : 'none',
                transition: 'all 0.3s ease',
                display: 'flex', flexDirection: 'column',
                position: 'relative', overflow: 'hidden',
                boxSizing: 'border-box'
              }}>
                {/* Badges */}
                {item.isNew && (
                  <div style={{ position: 'absolute', top: '10px', left: '10px', background: '#22c55e', color: '#000', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold', zIndex: 5 }}>NEW</div>
                )}
                {item.progress > 0 && (
                  <div style={{ position: 'absolute', top: '10px', right: '10px', background: '#d97706', color: '#fff', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', zIndex: 5 }}>{item.progress}%</div>
                )}

                {/* Thumbnail / emoji area */}
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
                  <div style={{ fontSize: '44px', transform: isFoc ? 'translateY(-10px)' : 'translateY(0)', transition: 'transform 0.3s ease' }}>
                    {item.emoji}
                  </div>
                  {/* Play button — focus only */}
                  {isFoc && (
                    <div style={{ position: 'absolute', bottom: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{
                        background: '#22c55e', borderRadius: '50%',
                        width: '44px', height: '44px',
                        border: '2px solid #4ade80',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: '0 0 24px rgba(34,197,94,0.8)'
                      }}>
                        <Play fill="#000" color="#000" size={18} style={{ marginLeft: '2px' }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div style={{ padding: '8px 14px 12px 14px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: '4px' }}>
                    {item.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px' }}>
                    <span style={{ color: item.color, fontWeight: 'bold' }}>{item.category}</span>
                    <span style={{ color: '#64748b' }}>· {item.duration}</span>
                    <span style={{ color: '#64748b' }}>· {item.views}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '4px', background: 'rgba(255,255,255,0.12)' }}>
                  {item.progress > 0 && (
                    <div style={{ height: '100%', width: `${item.progress}%`, background: 'linear-gradient(90deg, #16a34a, #22c55e, #86efac)', borderRadius: '0 2px 2px 0' }} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ---- MINI PLAYER (bottom-right) ---- */}
      <div style={{
        position: 'fixed', bottom: '24px', right: '24px',
        width: '320px', borderRadius: '16px',
        background: 'rgba(10, 14, 20, 0.95)',
        border: '1px solid rgba(34,197,94,0.3)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.6)',
        backdropFilter: 'blur(12px)',
        overflow: 'hidden', zIndex: 100
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px' }}>
          {/* Thumbnail */}
          <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'rgba(34,197,94,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', flexShrink: 0 }}>
            {emoji}
          </div>
          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{title}</div>
            <div style={{ fontSize: '11px', color: isPlaying ? '#22c55e' : '#64748b', marginTop: '2px' }}>{isPlaying ? 'Now playing' : 'On pause'}</div>
          </div>
          {/* Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
            <SkipBack size={16} color="#94a3b8" />
            <div
              onClick={() => setIsPlaying(p => !p)}
              style={{
                width: '36px', height: '36px', borderRadius: '50%',
                background: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', boxShadow: '0 0 12px rgba(34,197,94,0.5)'
              }}
            >
              {isPlaying
                ? <Pause fill="#000" color="#000" size={16} />
                : <Play fill="#000" color="#000" size={16} style={{ marginLeft: '2px' }} />
              }
            </div>
            <SkipForward size={16} color="#94a3b8" />
          </div>
        </div>
        {/* Mini progress bar */}
        <div style={{ height: '3px', background: 'rgba(255,255,255,0.1)' }}>
          <div style={{ height: '100%', width: `${progress}%`, background: 'linear-gradient(90deg, #22c55e, #86efac)', transition: 'width 0.1s linear' }} />
        </div>
      </div>
    </div>
  );
};

const ControlIcon = ({ icon: Icon, isFocused, primary, filled, clicked, label }) => (
  <div 
    tabIndex={0}
    style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center', outline: 'none' }}
  >
    <div style={{
      display: 'flex', justifyContent: 'center', alignItems: 'center',
      width: primary ? '64px' : '56px', height: primary ? '64px' : '56px',
      borderRadius: '50%',
      backgroundColor: primary ? '#22c55e' : (isFocused ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.05)'),
      border: isFocused ? '2px solid #22c55e' : '2px solid transparent',
      boxShadow: isFocused ? `0 0 24px ${primary ? 'rgba(34,197,94,0.6)' : 'rgba(34,197,94,0.4)'}` : 'none',
      transform: clicked ? 'scale(0.95)' : (isFocused ? 'scale(1.10)' : 'scale(1)'),
      transition: 'all 0.2s ease',
      color: primary ? '#000' : '#fff'
    }}>
      <Icon size={primary ? 32 : 24} fill={filled || primary ? 'currentColor' : 'none'} strokeWidth={primary ? 2.5 : 2} />
    </div>
    {label && <span style={{ position: 'absolute', fontSize: '10px', fontWeight: 'bold', color: '#fff', pointerEvents: 'none' }}>{label}</span>}
  </div>
);

const ActionButton = ({ icon: Icon, label, primary, filled, isFocused, clicked }) => (
  <div 
    tabIndex={0}
    style={{
      background: primary ? (isFocused ? 'linear-gradient(135deg, #22C55E, #16A34A)' : '#22C55E') : (isFocused ? 'rgba(255,255,255,0.15)' : 'transparent'),
      color: primary ? '#000' : '#fff',
      transform: clicked ? 'scale(0.95)' : (isFocused ? 'scale(1.05)' : 'scale(1)'),
      boxShadow: isFocused ? `0 0 24px ${primary ? 'rgba(34,197,94,0.5)' : 'rgba(255,255,255,0.15)'}` : 'none',
      border: primary ? '2px solid #22c55e' : (isFocused ? '2px solid #fff' : '2px solid rgba(255,255,255,0.3)'),
      transition: 'all 0.2s ease', borderRadius: '16px',
      height: '64px', fontSize: '20px', fontWeight: 'bold',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: '12px', padding: '0 40px', outline: 'none'
    }}
  >
    <Icon size={24} fill={filled ? 'currentColor' : 'none'} />
    <span>{label}</span>
  </div>
);

export default MovieDetails;
