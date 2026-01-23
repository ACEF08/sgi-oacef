// Icon.jsx
import React from 'react';

const Icon = ({ name, className = '', style = {}, ...props }) => {
  // Mapeo de nombres antiguos a clases de Font Awesome
  const iconMap = {
    // Guardar/Exportar
    'FaSave': 'fa-solid fa-save',
    'FaFileDownload': 'fa-solid fa-file-download',
    'FaFilePdf': 'fa-solid fa-file-pdf',
    
    // Impresión/Búsqueda
    'FaPrint': 'fa-solid fa-print',
    'FaSearch': 'fa-solid fa-search',
    'FaSearchPlus': 'fa-solid fa-search-plus',  // zoom in
    'FaSearchMinus': 'fa-solid fa-search-minus', // zoom out
    
    // Acciones
    'FaPlus': 'fa-solid fa-plus',
    'FaEdit': 'fa-solid fa-edit',
    'FaTimes': 'fa-solid fa-times',
    'FaTrash': 'fa-solid fa-trash',
    'FaSync': 'fa-solid fa-sync',
    
    // Archivos/Documentos
    'FaFile': 'fa-solid fa-file',
    'FaFileAlt': 'fa-solid fa-file-alt',
    'FaFileArchive': 'fa-solid fa-file-archive',
    'FaFileSignature': 'fa-solid fa-file-signature',
    
    // Visualización
    'FaEye': 'fa-solid fa-eye',
    'FaList': 'fa-solid fa-list',
    'FaArchive': 'fa-solid fa-archive'
  };

  const iconClass = iconMap[name] || 'fa-solid fa-question';
  
  return <i className={`${iconClass} ${className}`} style={style} {...props} />;
};

export default Icon;
