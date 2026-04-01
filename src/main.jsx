import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Global JS Reset
document.body.style.margin = "0";
document.body.style.padding = "0";
document.body.style.background = "#020408";
document.body.style.color = "#ffffff";
document.body.style.fontFamily = "'Plus Jakarta Sans', sans-serif";
document.body.style.overflow = "hidden";

// Webkit scrollbar hiding injected natively
const cssReset = document.createElement('style');
cssReset.innerHTML = `
  ::-webkit-scrollbar { display: none; }
  * { 
    -ms-overflow-style: none; 
    scrollbar-width: none; 
    box-sizing: border-box; 
    outline: none !important;
    -webkit-tap-highlight-color: transparent;
  }
  h1, h2, h3, h4, h5, h6 { font-family: 'Outfit', sans-serif; margin: 0; }
  p { margin: 0; }
`;
document.head.appendChild(cssReset);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
