// main.jsx - El punto de entrada del Frontend
import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom' // Importamos el componente que maneja la navegación
import App from './App.jsx'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* Envolvemos toda la aplicación con BrowserRouter para habilitar la navegación */}
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
)