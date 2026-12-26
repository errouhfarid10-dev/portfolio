import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/instrument-sans';
import './styles.css';
import App from './App.jsx';
import Admin from './Admin.jsx';
import AdminOnline from './AdminOnline.jsx';
import { REPO } from './site.js';

const isAdmin = window.location.pathname.replace(/\/$/, '').endsWith('/admin');
createRoot(document.getElementById('root')).render(<StrictMode>{!isAdmin ? <App /> : REPO ? <AdminOnline /> : <Admin />}</StrictMode>);
