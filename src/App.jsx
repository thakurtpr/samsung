import React, { useState, useEffect } from 'react';
import Home from './pages/Home';
import MovieDetails from './pages/MovieDetails';
import Profile from './pages/Profile';
import VideoLibrary from './pages/VideoLibrary';
import PodcastPage from './pages/PodcastPage';
import RadioPage from './pages/RadioPage';
import LivePage from './pages/LivePage';
import SearchPage from './pages/SearchPage';
import Settings from './pages/Settings';

function App() {
  const [page, setPage] = useState('home');
  const [routeData, setRouteData] = useState(null);
  const [savedFocus, setSavedFocus] = useState(null);

  // Global Authentication State
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('adminProfile');
    return saved ? JSON.parse(saved) : null;
  });

  // Persist user state to localStorage
  useEffect(() => {
    if (user) {
      localStorage.setItem('adminProfile', JSON.stringify(user));
    } else {
      localStorage.removeItem('adminProfile');
      localStorage.removeItem('adminToken');
    }
  }, [user]);

  const navigate = (targetPage, data = null) => {
    // If navigating to home with focus position, save it
    if (targetPage === 'home' && data?.focusPosition) {
      setSavedFocus(data.focusPosition);
      setPage('home');
    } else if (targetPage === 'details' && data?.focusPosition) {
      // When navigating to details, save the current focus
      setSavedFocus(data.focusPosition);
      setPage(targetPage);
      setRouteData(data);
    } else {
      // Clear saved focus when navigating to other pages
      if (targetPage !== 'home') {
        setSavedFocus(null);
      }
      setPage(targetPage);
      if (data) setRouteData(data);
    }
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      backgroundColor: '#020408',
      color: '#ffffff',
      overflow: 'hidden',
      display: 'flex',
      margin: 0,
      padding: 0
    }}>
      {page === 'home' && <Home navigate={navigate} savedFocus={savedFocus} user={user} />}
      {page === 'library' && <VideoLibrary navigate={navigate} user={user} />}
      {page === 'podcast' && <PodcastPage navigate={navigate} user={user} />}
      {page === 'radio' && <RadioPage navigate={navigate} user={user} />}
      {page === 'live' && <LivePage navigate={navigate} user={user} />}
      {page === 'search' && <SearchPage navigate={navigate} user={user} />}
      {page === 'settings' && <Settings navigate={navigate} user={user} />}
      {page === 'details' && <MovieDetails navigate={navigate} movieData={routeData} user={user} />}
      {page === 'profile' && <Profile navigate={navigate} user={user} setUser={setUser} />}
    </div>
  )
}

export default App;
