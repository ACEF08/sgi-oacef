import { useState, useMemo } from 'react';
import { mockData } from '@/data/mockData';
import MapaDistritos from '@/components/MapaDistritos';
import MapSidebar from '@/components/MapSidebar';

import './Geolocalizacion.css';
import './ViewToggle.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

const Geolocalizacion = () => {
  const [viewMode, setViewMode] = useState('cluster');
  // Nuevo estado para el distrito seleccionado
  const [selectedDistrict, setSelectedDistrict] = useState(null);

  const totalExpedientes = useMemo(() => (mockData && Array.isArray(mockData) ? mockData.length : 0), [mockData]);

  // Filtra los datos que se mostrarán en el mapa según el distrito seleccionado
  const filteredData = useMemo(() => {
    if (!selectedDistrict) {
      return mockData; // Si no hay selección, muestra todos
    }
    return mockData.filter(
      (item) => item.distrito.toUpperCase() === selectedDistrict
    );
  }, [selectedDistrict]);

  return (
    <div className="geolocalizacion-page">
      <div className="page-header">
        <h1 className="dashboard-title">
            <i className="fas fa-map-marked-alt page-title-icon"></i>
            Geolocalización de Establecimientos
        </h1>
        
        <div className="view-toggle" data-view-mode={viewMode}>
          <div className="toggle-slider"></div>
          <button
            className={`toggle-btn ${viewMode === 'cluster' ? 'active' : ''}`}
            onClick={() => setViewMode('cluster')}
          >
            Agrupación
          </button>
          <button
            className={`toggle-btn ${viewMode === 'heatmap' ? 'active' : ''}`}
            onClick={() => setViewMode('heatmap')}
          >
            Mapa de Calor
          </button>
        </div>
      </div>

      <div className="geolocalizacion-container">
        <div className="map-card">
          {/* El mapa ahora recibe los datos filtrados */}
          <MapaDistritos data={filteredData} viewMode={viewMode} key={selectedDistrict} />
        </div>

        <div className="sidebar-column">
          <div className="resumen-card">
            <div className="total-expedientes">
                <span className="total-number">{totalExpedientes}</span>
                <span className="total-label">Expedientes Totales</span>
            </div>
          </div>

          <div className="sidebar-card">
            {/* La barra lateral recibe el distrito seleccionado y la función para cambiarlo */}
            <MapSidebar 
              data={mockData} 
              selectedDistrict={selectedDistrict} 
              onDistrictSelect={setSelectedDistrict} 
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Geolocalizacion;
