import React, { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet';
import MarkerClusterGroup from '@changey/react-leaflet-markercluster';
import L, { Icon } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './MapaDistritos.css';
import 'leaflet.heat';

const MapUpdater = ({ viewMode, points }) => {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 100);
    return () => clearTimeout(timer);
  }, [map, viewMode, points]);
  return null;
};

const customIcon = new Icon({
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  shadowSize: [41, 41],
});

const getRandomCoordInPolygon = (polygon) => {
  const bounds = L.geoJSON(polygon).getBounds();
  const x_min = bounds.getWest();
  const x_max = bounds.getEast();
  const y_min = bounds.getSouth();
  const y_max = bounds.getNorth();
  const lat = y_min + (Math.random() * (y_max - y_min));
  const lng = x_min + (Math.random() * (x_max - x_min));
  return [lat, lng];
};

const ClusterView = ({ points }) => (
  <MarkerClusterGroup chunkedLoading>
    {points.map((point, index) => (
      <Marker key={index} position={point.coords} icon={customIcon}>
        <Tooltip>
          <div className="map-tooltip">
            <div className="tooltip-title">{point.nombreComercial}</div>
            <div className="tooltip-content">Expediente: <strong>{point.expediente}</strong></div>
            <div className="tooltip-content">Distrito: <strong>{point.distrito}</strong></div>
          </div>
        </Tooltip>
      </Marker>
    ))}
  </MarkerClusterGroup>
);

const HeatmapLayer = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (!points || points.length === 0) return;
    const heatPoints = points.map(point => [point.coords[0], point.coords[1], 1]);
    const heatLayer = L.heatLayer(heatPoints, {
      radius: 25, blur: 15, maxZoom: 18, gradient: { 0.4: 'blue', 0.65: 'lime', 1: 'red' },
    }).addTo(map);
    return () => { map.removeLayer(heatLayer); };
  }, [map, points]);
  return null;
};

const MapaDistritos = ({ data, viewMode }) => {
  const [geoJsonData, setGeoJsonData] = React.useState(null);

  useEffect(() => {
    fetch('/distritos.geojson')
      .then(res => res.json())
      .then(geoData => setGeoJsonData(geoData))
      .catch(error => console.error("Error loading GeoJSON:", error));
  }, []);

  // ==========================================================================
  // CORRECCIÓN DE ROBUSTEZ
  // ==========================================================================
  const pointsWithCoords = useMemo(() => {
    // Guardia inicial para los datos principales
    if (!data || !Array.isArray(data) || !geoJsonData) return [];

    return data.map(expediente => {
        // --- GUARDIA DE SEGURIDAD POR REGISTRO ---
        // Si el expediente es nulo, o no tiene distrito, o el distrito no es un string,
        // se devuelve null para que sea filtrado y no cause un error.
        if (!expediente || typeof expediente.distrito !== 'string') {
          return null;
        }

        const expedienteDistritoUpper = expediente.distrito.toUpperCase();
        
        // Buscamos el polígono del distrito correspondiente en el GeoJSON
        const districtFeature = geoJsonData.features.find(
          f => f.properties.distrito.toUpperCase() === expedienteDistritoUpper
        );

        // Si encontramos el distrito, generamos coordenadas y devolvemos el objeto completo
        if (districtFeature) {
          return {
            ...expediente,
            coords: getRandomCoordInPolygon(districtFeature),
          };
        }
        
        return null; // Se devuelve null si no se encontró el distrito en el GeoJSON
      })
      .filter(Boolean); // Limpiamos de la lista todos los registros que devolvimos como nulos
  }, [data, geoJsonData]);

  if (!geoJsonData) {
    return <div className="map-loading">Cargando datos geoespaciales...</div>;
  }

  return (
    <MapContainer
      center={[-12.18, -76.95]}
      zoom={10}
      scrollWheelZoom={true}
      style={{ height: '100%', width: '100%' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
      />

      {viewMode === 'cluster' && <ClusterView points={pointsWithCoords} />}
      {viewMode === 'heatmap' && <HeatmapLayer points={pointsWithCoords} />}

      <MapUpdater viewMode={viewMode} points={pointsWithCoords} />

    </MapContainer>
  );
};

export default MapaDistritos;
