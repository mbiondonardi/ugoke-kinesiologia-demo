import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// Fuente del modo dislexia: el navegador solo la descarga cuando ese modo está activo
import '@fontsource/opendyslexic/latin-400.css';
import '@fontsource/opendyslexic/latin-700.css';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
