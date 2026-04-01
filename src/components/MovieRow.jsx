import React from 'react';
import MovieCard from './MovieCard';

const MovieRow = ({ title, movies, isActive, focusedCol }) => {
  return (
    <div style={{
      marginBottom: '56px',
      position: 'relative',
      width: '100%',
      boxSizing: 'border-box'
    }}>
      <h2 style={{
        fontSize: '24px',
        fontWeight: 'bold',
        marginBottom: '16px',
        color: isActive ? '#ffffff' : '#4B5563',
        transition: 'color 0.2s ease-out'
      }}>
        {title}
      </h2>

      <div style={{
        display: 'flex',
        gap: '16px',
        overflowX: 'visible',
        width: '100%'
      }}>
        {movies.map((movie, index) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            isFocused={isActive && focusedCol === index}
          />
        ))}
      </div>
    </div>
  );
};

export default MovieRow;
