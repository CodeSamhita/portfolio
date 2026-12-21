import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/unbounded';
import '@fontsource-variable/instrument-sans';
import './index.css';
import Splash from './Splash.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Splash />
  </StrictMode>,
);
