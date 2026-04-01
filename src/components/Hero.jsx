import React from 'react';
import { Play, Info } from 'lucide-react';

const Hero = ({ isFocused, focusedCol }) => {
  const heroImage = "https://picsum.photos/seed/money-heist-banner/1920/1080";

  const isPlayFocused = isFocused && focusedCol === 0;
  const isInfoFocused = isFocused && focusedCol === 1;

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      height: '600px',
      borderRadius: '24px',
      overflow: 'hidden',
      marginBottom: '40px',
      backgroundColor: '#0a1520',
      boxShadow: isFocused ? '0 0 40px rgba(0,0,0,0.5)' : 'none',
      transition: 'all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
      transform: isFocused ? 'scale(1.01)' : 'scale(1)'
    }}>
      <div style={{
        position: 'absolute',
        inset: 0,
        zIndex: 0
      }}>
        <img 
          src={heroImage} 
          alt="Money Heist" 
          style={{ 
            width: '100%', 
            height: '100%', 
            objectFit: 'cover',
            objectPosition: 'top',
            opacity: 0.7,
            transition: 'transform 700ms ease',
            transform: isFocused ? 'scale(1.05)' : 'scale(1)'
          }}
        />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to right, #020408 0%, rgba(2,4,8,0.4) 50%, transparent 100%)'
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(to top, #020408 0%, transparent 40%)'
        }} />
      </div>

      <div style={{
        position: 'relative',
        zIndex: 10,
        height: '100%',
        paddingLeft: '64px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
          <span style={{ color: '#22C55E', fontWeight: 'bold', fontSize: '24px' }}>N</span>
          <span style={{ color: '#9CA3AF', fontWeight: 'bold', letterSpacing: '0.2em', fontSize: '14px' }}>S E R I E S</span>
        </div>

        <h1 style={{ fontSize: '72px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff', margin: 0 }}>
          MONEY <span style={{ color: '#22C55E' }}>HEIST</span>
        </h1>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', fontSize: '14px', fontWeight: 'bold', marginBottom: '24px' }}>
          <span style={{ color: '#22C55E' }}>98% Match</span>
          <span style={{ border: '1px solid rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '4px', color: '#D1D5DB' }}>TV-MA</span>
          <span style={{ color: '#D1D5DB' }}>8.8/10 IMDb</span>
        </div>

        <p style={{ fontSize: '18px', color: '#9CA3AF', marginBottom: '40px', maxWidth: '600px', lineHeight: '1.6' }}>
          Eight thieves take hostages and lock themselves in the Royal Mint of Spain as a criminal mastermind manipulates the police to carry out his plan.
        </p>

        <div style={{ display: 'flex', gap: '16px' }}>
          <HeroBtn 
            icon={Play} 
            text="Play" 
            isFocused={isPlayFocused} 
          />
          <HeroBtn 
            icon={Info} 
            text="More Info" 
            isFocused={isInfoFocused} 
          />
        </div>
      </div>
    </div>
  );
};

const HeroBtn = ({ icon: Icon, text, isFocused }) => (
  <div style={{
    background: isFocused ? "#22C55E" : "rgba(255,255,255,0.1)",
    color: isFocused ? "#000" : "#fff",
    transform: isFocused ? "scale(1.05)" : "scale(1)",
    boxShadow: isFocused ? "0 0 20px rgba(34,197,94,0.4)" : "none",
    transition: "all 0.2s ease-out",
    borderRadius: "12px",
    height: "56px",
    padding: '0 32px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontWeight: 'bold',
    fontSize: '18px',
    border: isFocused ? '2px solid #22C55E' : '1px solid rgba(255,255,255,0.2)'
  }}>
    <Icon size={24} fill={isFocused ? "currentColor" : "none"} />
    <span>{text}</span>
  </div>
);

export default Hero;
