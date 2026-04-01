// Random mock data for movies.
// We use picsum.photos for poster dummies, picking different seed numbers per movie.

const generateMovieRow = (rowTitle, count, seedStart) => {
  return {
    id: `row-${seedStart}`,
    title: rowTitle,
    items: Array.from({ length: count }).map((_, i) => {
      const idStr = `${seedStart}-${i}`;
      return {
        id: idStr,
        title: `Movie ${idStr}`,
        // vertical poster ratio
        imagePreviewUrl: `https://picsum.photos/seed/${idStr}/300/450`,
        // banner ratio
        imageBannerUrl: `https://picsum.photos/seed/${idStr}-banner/1280/720`, 
        rating: (Math.random() * (9.9 - 5.0) + 5.0).toFixed(1)
      };
    })
  };
};

export const movieData = [
  generateMovieRow("Trending Now", 20, "trending"),
  generateMovieRow("New this week", 20, "new"),
  generateMovieRow("Action & Adventure", 20, "action"),
  generateMovieRow("Binge-worthy Dramas", 20, "drama"),
  generateMovieRow("Comedy Classics", 20, "comedy"),
];
