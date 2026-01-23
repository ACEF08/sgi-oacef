import { useMemo } from 'react';
import './MapSidebar.css';

const MapSidebar = ({ data, selectedDistrict, onDistrictSelect }) => {

    const expedientesPorDistrito = useMemo(() => {
        if (!data || !Array.isArray(data)) return [];
        const counts = data.reduce((acc, { distrito }) => {
            if (distrito) {
                const upperDistrito = distrito.toUpperCase();
                acc[upperDistrito] = (acc[upperDistrito] || 0) + 1;
            }
            return acc;
        }, {});
        return Object.entries(counts)
            .map(([nombre, count]) => ({ nombre, count }))
            .sort((a, b) => b.count - a.count);
    }, [data]);

    const totalExpedientes = useMemo(() => (data && Array.isArray(data) ? data.length : 0), [data]);

    return (
        <div className="sidebar-content">
            <div className="sidebar-header">
                <h3 className="summary-title">
                    <i className="icon fas fa-map-pin"></i>
                    Expedientes por Distrito
                </h3>
                {/* Botón para limpiar la selección, solo visible si hay un distrito seleccionado */}
                {selectedDistrict && (
                    <button 
                        className="clear-selection-btn" 
                        onClick={() => onDistrictSelect(null)}
                    >
                        <i className="fas fa-times"></i> Mostrar Todos
                    </button>
                )}
            </div>

            {totalExpedientes > 0 ? (
                <ul className="district-list">
                    {expedientesPorDistrito.map(({ nombre, count }) => {
                        const maxCount = expedientesPorDistrito[0].count;
                        const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
                        // Comprueba si este es el distrito seleccionado
                        const isSelected = selectedDistrict === nombre;

                        return (
                            <li 
                                key={nombre} 
                                // Aplica la clase 'selected' si el distrito está activo
                                className={`district-item ${isSelected ? 'selected' : ''}`}
                                // Llama a onDistrictSelect al hacer clic
                                onClick={() => onDistrictSelect(nombre)}
                            >
                                <div className="district-info">
                                    <span className="district-name">{nombre}</span>
                                    <span className="district-count">{count}</span>
                                </div>
                                <div className="progress-bar-container">
                                    <div
                                        className="progress-bar"
                                        style={{ width: `${percentage}%` }}
                                        role="progressbar"
                                        aria-valuenow={percentage}
                                    ></div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <div className="no-results-message">Sin datos de distritos.</div>
            )}
        </div>
    );
};

export default MapSidebar;
