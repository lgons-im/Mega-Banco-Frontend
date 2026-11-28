import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './components/Toast.jsx';
import { ProductosProvider } from './hooks/useProductos.jsx';
import { ConfirmProvider } from './components/Confirm.jsx';
import './styles/theme.css';
import './styles/extra.css';
import './styles/banco.css';

// reducedMotion="user": si la persona pidió menos movimiento en su sistema, las animaciones se simplifican
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AuthProvider><ToastProvider><ConfirmProvider><ProductosProvider><App /></ProductosProvider></ConfirmProvider></ToastProvider></AuthProvider>
      </BrowserRouter>
    </MotionConfig>
  </React.StrictMode>
);
