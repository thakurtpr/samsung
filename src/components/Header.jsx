import React, { useEffect } from 'react';
import { User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Header = ({ focus }) => {
  const navigate = useNavigate();
  const isFocused = focus.section === 'header';

  useEffect(() => {
    if (!isFocused) return;
    const handleEnter = () => navigate('/profile');
    document.addEventListener('remote-enter', handleEnter);
    return () => document.removeEventListener('remote-enter', handleEnter);
  }, [isFocused, navigate]);

  return (
    <header style={{
      position: 'absolute',
      top: '5%',
      right: '5%',
      zIndex: 50,
      display: 'flex',
      justifyContent: 'flex-end',
      alignItems: 'center'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 24px',
        borderRadius: '9999px',
        background: 'rgba(6, 12, 16, 0.90)',
        backdropFilter: 'blur(12px)',
        border: '1px solid rgba(34, 197, 94, 0.20)',
        transition: "all 220ms cubic-bezier(0.34, 1.56, 0.64, 1)",
        color: isFocused ? '#22C55E' : '#ffffff',
        opacity: isFocused ? 1 : 0.8,
        outline: 'none',
        boxShadow: isFocused ? "0 0 0 2px rgba(34,197,94,0.30), 0 0 24px rgba(34,197,94,0.20)" : "none",
        transform: isFocused ? "scale(1.03)" : "scale(1)",
        boxSizing: 'border-box'
      }}>
        <User size={24} color={isFocused ? "#22C55E" : "#ffffff"} />
        <span style={{
          fontWeight: 'bold',
          fontSize: '18px',
          fontFamily: "'Outfit', sans-serif",
          letterSpacing: '1px'
        }}>Profile</span>
      </div>
    </header>
  );
};

export default Header;
