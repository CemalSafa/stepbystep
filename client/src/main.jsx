import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './auth/AuthProvider.jsx';
import { SettingsProvider } from './settings/SettingsProvider.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Outermost: the settings are the device's, so they apply on the login page too */}
    <SettingsProvider>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </SettingsProvider>
  </StrictMode>,
);
