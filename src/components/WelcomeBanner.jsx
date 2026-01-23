import React, { useContext } from 'react';
import './WelcomeBanner.css'; // Vinculamos la hoja de estilos dedicada
import { AuthContext } from '@/context/AuthContext';

const WelcomeBanner = () => {
  const { user } = useContext(AuthContext);
  return (
    <div className="card-header bg-gradient-primary text-white text-center py-5 position-relative overflow-hidden border-0 shadow-lg">
      {/* Superposición de patrón de textura para un look más premium */}
      <div className="position-absolute top-0 start-0 w-100 h-100 banner-texture"></div>
      
      {/* Contenido del banner */}
      <div className="position-relative text-white">
        <p className="lead mb-1">Bienvenido, {user?.nombres} {user?.apellidos}</p>
        <h1 className="display-5 fw-bold mb-3">Sistema de Gestión de Información O-ACEF</h1>
        <p className="lead mb-4">Plataforma de Registro, Control y seguimiento de Expedientes</p>
        
        {/* Botón que abre el modal de consultas. Es importante que el `data-bs-target` coincida con el ID del modal */}
        <button 
          className="btn btn-light btn-lg px-5 rounded-pill hover-scale"
          data-bs-toggle="modal"
          data-bs-target="#consultaModal" // Este ID es clave
        >
          <i className='bx bxs-calendar-check me-2'></i>Planificación de Consultas
        </button>
      </div>
    </div>
  );
};

export default WelcomeBanner;
