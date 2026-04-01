import React from 'react';
import { Home, Film, Tv, Mic, Radio, Search, User, Settings } from 'lucide-react';

export const SIDEBAR_ITEMS = [
  { icon: Home, nav: 'home' },
  { icon: Film, nav: 'library' },
  { icon: Tv, nav: 'live' },
  { icon: Mic, nav: 'podcast' },
  { icon: Radio, nav: 'radio' },
  { icon: Search, nav: 'search' },
  { icon: User, nav: 'profile' },
  { icon: Settings, nav: 'settings' }
];

const Sidebar = ({ focus, navigate, activePage, user }) => {

  // Filter out the profile link if user is logged in
  const menuItems = user 
    ? SIDEBAR_ITEMS.filter(item => item.nav !== 'profile')
    : SIDEBAR_ITEMS;

  // Initials for avatar
  const getInitials = (name) => {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0][0].toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  return (
    <aside style={{
      position: "fixed",
      left: 0,
      top: 0,
      width: "90px",
      minWidth: "90px",
      maxWidth: "90px",
      height: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      background: "#020408",
      zIndex: 999,
      boxSizing: "border-box",
      padding: "20px 0",
      borderRight: "1px solid rgba(255,255,255,0.05)"
    }}>
      {/* Pinned top TV-optimized logo */}
      <img
        src="/images/Logo.png"
        alt="logo"
        style={{
          width: "50px",
          height: "50px",
          objectFit: "contain",
          display: "block",
          cursor: "pointer",
          flexShrink: 0,
          marginBottom: "20px"
        }}
        onClick={() => navigate && navigate('home')}
      />

      {/* Dynamic icon container centering perfectly across ANY viewport device */}
      <div style={{
        flex: 1,
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "28px"
      }}>
        {menuItems.map((item, index) => {
          // Hardware focus strictly controlled by React parent maps
          const isFocused = focus?.section === 'sidebar' && focus?.rowIndex === index;

          // Purely visual indication of the current page
          const isActive = activePage === item.nav;

          return (
            <div
              key={item.nav}
              onClick={() => navigate && navigate(item.nav)}
              style={{
                width: "48px",
                height: "48px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: "12px",
                background: isFocused ? "rgba(34,197,94,0.2)" : (isActive ? "rgba(255,255,255,0.05)" : "transparent"),
                transition: "all 0.2s ease-out",
                cursor: "pointer",
                opacity: isFocused || isActive ? 1 : 0.6,
                transform: isFocused ? "scale(1.15)" : "scale(1)",
                filter: isFocused ? "drop-shadow(0 0 8px rgba(34,197,94,0.6))" : "none",
                border: isFocused ? "2px solid #22c55e" : "2px solid transparent"
              }}
            >
              <item.icon
                style={{ width: "24px", height: "24px" }}
                color={isFocused ? '#22c55e' : (isActive ? '#ffffff' : '#94A3B8')}
                strokeWidth={isFocused || isActive ? 2.5 : 2}
              />
            </div>
          );
        })}
      </div>

      {/* User Card at Bottom (Handled at Index 7) */}
      {user && (
        <div 
          onClick={() => navigate && navigate('profile')}
          style={{
            marginTop: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
            paddingBottom: '10px',
            cursor: 'pointer',
            transition: 'all 0.2s ease-out',
            transform: (focus?.section === 'sidebar' && focus?.rowIndex === 7) ? 'scale(1.15)' : 'scale(1)',
            opacity: (focus?.section === 'sidebar' && focus?.rowIndex === 7) ? 1 : 0.8
          }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #22c55e, #16a34a)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '15px',
            fontWeight: 'bold',
            color: '#000',
            border: (focus?.section === 'sidebar' && focus?.rowIndex === 7) ? '2px solid #22c55e' : '2px solid rgba(255,255,255,0.1)',
            boxShadow: (focus?.section === 'sidebar' && focus?.rowIndex === 7) ? '0 0 15px rgba(34,197,94,0.6)' : '0 4px 12px rgba(0,0,0,0.4)',
            transition: 'all 0.2s ease'
          }}>
            {getInitials(user.name)}
          </div>
        </div>
      )}
    </aside>
  );
};

export default Sidebar;
