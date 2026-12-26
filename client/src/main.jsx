import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import './styles.css';
import App from './App.jsx';
import Admin from './Admin.jsx';

const isAdmin = window.location.pathname.replace(/\/$/, '') === '/admin';
createRoot(document.getElementById('root')).render(<StrictMode>{isAdmin ? <Admin /> : <App />}</StrictMode>);
