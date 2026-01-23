import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from '@/App.jsx';
import { DataProvider } from './contexts/DataContext'; // Importa el DataProvider

// Hoja de estilos principal de la aplicación
import './index.css';

// ¡CORRECCIÓN CRÍTICA! Importamos los estilos y el JavaScript de Bootstrap
// que son fundamentales para el diseño y la interactividad de toda la aplicación.
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <DataProvider>
        <App />
      </DataProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
