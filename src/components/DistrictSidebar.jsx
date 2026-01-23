
import React from 'react';

const DistrictSidebar = ({ districts, onDistrictSelect, onSearch }) => {

    return (
        <div className="bg-light bg-opacity-75 rounded-4 shadow p-4 h-100">
            {/* Buscador */}
            <div className="form-floating mb-4">
                <input 
                    type="text" 
                    id="search-input" 
                    className="form-control form-control-lg rounded-pill shadow-sm" 
                    placeholder="Buscar..."
                    onChange={(e) => onSearch(e.target.value)}
                />
                <label htmlFor="search-input" className="text-primary fw-bold">
                    <i className="bi bi-search me-2"></i>Buscar...
                </label>
            </div>

            {/* Estadísticas por Distrito */}
            <div className="card border-0 bg-transparent">
                <div className="card-header bg-primary bg-opacity-75 text-white rounded-top-4">
                    <div className="d-flex align-items-center">
                        <i className="bi bi-geo-alt-fill fs-3 me-3"></i>
                        <h5 className="mb-0 fw-bold">Distribución por Distritos</h5>
                    </div>
                </div>
                
                <div className="card-body p-0">
                    <ul id="district-list" className="list-group list-group-flush" style={{maxHeight: '400px', overflowY: 'auto'}}>
                        {districts.length > 0 ? (
                            districts.map(district => (
                                <li 
                                    key={district.nombre}
                                    className="list-group-item list-group-item-action bg-light bg-opacity-50 border-0 rounded-3 mb-1"
                                    onClick={() => onDistrictSelect(district.nombre)}
                                    style={{cursor: 'pointer'}}
                                >
                                    <div className="d-flex justify-content-between align-items-center">
                                        <span className="fw-semibold text-charcoal">{district.nombre}</span>
                                        <span className="badge bg-primary-subtle text-primary-dark fw-bold rounded-pill">{district.count}</span>
                                    </div>
                                </li>
                            ))
                        ) : (
                            <li className="list-group-item bg-transparent border-0">
                                <div className="d-flex justify-content-center p-3">
                                    <span className="text-muted">No se encontraron resultados.</span>
                                </div>
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default DistrictSidebar;
