import React, { useEffect, useRef } from 'react';

const MovieCard = ({ movie, isFocused }) => {
  const cardRef = useRef(null);

  useEffect(() => {
    if (isFocused && cardRef.current) {
      cardRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [isFocused]);

  return (
    <div
      ref={cardRef}
      style={{
        position: 'relative',
        width: '220px',
        height: '330px',
        borderRadius: '16px',
        overflow: 'hidden',
        flexShrink: 0,
        transition: "all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)",
        zIndex: isFocused ? 50 : 10,
        transform: isFocused ? "scale(1.1)" : "scale(1)",
        boxShadow: isFocused ? "0 0 30px rgba(34,197,94,0.5)" : "none",
        border: isFocused ? "2px solid #22C55E" : "1px solid rgba(255, 255, 255, 0.1)",
        outline: 'none'
      }}
    >
      <img
        src={movie.imagePreviewUrl}
        alt={movie.title}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: isFocused ? 'brightness(1.2)' : 'brightness(0.7)'
        }}
      />
      <div style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        padding: '16px',
        width: '100%',
        background: 'linear-gradient(transparent, rgba(0,0,0,0.9))'
      }}>
        <h3 style={{
          margin: 0,
          fontSize: '16px',
          fontWeight: 'bold',
          color: '#fff',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis'
        }}>
          {movie.title}
        </h3>
        {movie.rating && (
          <div style={{ color: '#22C55E', fontSize: '12px', marginTop: '4px', fontWeight: 'bold' }}>
            {movie.rating} Match
          </div>
        )}
      </div>
    </div>
  );
};

export default MovieCard;
