import { useState, useEffect } from 'react';

const PAGE_CONFIGS = {
  details: {
    maxRows: 4, // 0: Back, 1: Player, 2: Actions, 3: Recommended
    maxCols: [1, 7, 2, 4]
  },
  home: {
    maxRows: 6, // 0: Live, 1: Hero, 2-5: Rows
    maxCols: [2, 4, 6, 6, 6, 6] // col 0 is sidebar, col 1+ is content
  },
  library: {
    maxRows: 10,
    maxCols: [12, 12, 12, 5, 3, 4, 4, 4, 4, 4] // Back, Search, Keyboard, Categories, Filters, Grid...
  },
  profile: {
    maxRows: 6,
    maxCols: [1, 6, 3, 10, 10, 10]
  },
  default: {
    maxRows: 10,
    maxCols: Array(11).fill(10)
  }
};

export const useRemoteNavigation = (pageId = 'default', initialRow = 0, initialCol = 0) => {
  const [rowIndex, setRowIndex] = useState(initialRow);
  const [colIndex, setColIndex] = useState(initialCol);

  useEffect(() => {
    const config = PAGE_CONFIGS[pageId] || PAGE_CONFIGS.default;

    const handleKeyDown = (e) => {
      const key = e.key;
      let r = rowIndex;
      let c = colIndex;
      let updated = false;

      switch(key) {
        case 'ArrowRight':
          if (c < config.maxCols[r] - 1) {
            c += 1;
            updated = true;
          }
          break;
        case 'ArrowLeft':
          if (c > 0) {
            c -= 1;
            updated = true;
          }
          break;
        case 'ArrowDown':
          if (r < config.maxRows) {
            r += 1;
            // clamp column to next row's length
            c = Math.min(c, config.maxCols[r] - 1);
            updated = true;
          }
          break;
        case 'ArrowUp':
          if (r > 0) {
            r -= 1;
            c = Math.min(c, config.maxCols[r] - 1);
            updated = true;
          }
          break;
        case 'Enter':
          e.preventDefault();
          document.dispatchEvent(new CustomEvent('remote-enter', { detail: { rowIndex, colIndex } }));
          break;
        case 'Escape':
        case 'Backspace':
          e.preventDefault();
          document.dispatchEvent(new CustomEvent('remote-back'));
          break;
        default:
          break;
      }

      if (updated) {
        // Stop default scrolling behavior for D-PAD UI
        e.preventDefault();
        setRowIndex(r);
        setColIndex(c);
      }
    };

    // Capture standard keys but don't bind when a nested menu is capturing keys
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rowIndex, colIndex, pageId]);

  return { rowIndex, colIndex };
};
