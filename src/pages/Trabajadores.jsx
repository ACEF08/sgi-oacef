import React, { useState, useEffect, useMemo } from 'react';
import './Trabajadores.css';
import { useData } from '../contexts/DataContext'; // Importa el hook

const Trabajadores = () => {
    // Usa el contexto para los datos y el estado de carga
    const { trabajadoresData, loading, fetchData } = useData();

    // Estados locales para filtros y paginación
    const [filters, setFilters] = useState({
        nombresApellidos: '',
        dni: '',
        cqfp: '',
        dependencia: ''
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // Llama a fetchData solo si los datos no se han cargado todavía
    useEffect(() => {
        if (!trabajadoresData) {
            fetchData('trabajadores');
        }
    }, [trabajadoresData, fetchData]);

    const data = useMemo(() => trabajadoresData || [], [trabajadoresData]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setFilters({ nombresApellidos: '', dni: '', cqfp: '', dependencia: '' });
        setCurrentPage(1);
    };

    const handleRefresh = () => {
        fetchData('trabajadores');
    };

    const filteredData = useMemo(() => {
        if (data.length === 0) return [];
        return data.filter(row => {
            return Object.entries(filters).every(([key, value]) => {
                if (!value || value.trim() === '') return true;
                const rowValue = row[key] ? row[key].toString().toLowerCase() : '';
                return rowValue.includes(value.toLowerCase());
            });
        });
    }, [data, filters]);

    const totalPages = Math.ceil(filteredData.length / rowsPerPage);
    const currentData = useMemo(() => 
        filteredData.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage), 
        [filteredData, currentPage, rowsPerPage]
    );

    const getPaginationGroup = () => {
        let start = Math.floor((currentPage - 1) / 5) * 5;
        const end = start + 5 > totalPages ? totalPages : start + 5;
        return new Array(end - start).fill().map((_, idx) => start + idx + 1);
    };

    const isLoading = loading.trabajadores;
    const isInitialLoad = !trabajadoresData && isLoading;

    if (isInitialLoad) {
        return <div className="loading-overlay"><div>Cargando base de datos de trabajadores...</div></div>;
    }

    return (
        <div className="trabajadores-container">
            <h2 className="trabajadores-title">Módulo de Trabajadores</h2>

            <div className="filter-section">
                <div className="filter-grid-trabajadores">
                    <div className="form-group floating">
                        <input type="text" name="nombresApellidos" value={filters.nombresApellidos} onChange={handleFilterChange} placeholder=" " />
                        <label>Nombres y Apellidos</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="dni" value={filters.dni} onChange={handleFilterChange} placeholder=" " />
                        <label>DNI</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="cqfp" value={filters.cqfp} onChange={handleFilterChange} placeholder=" " />
                        <label>CQFP</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="dependencia" value={filters.dependencia} onChange={handleFilterChange} placeholder=" " />
                        <label>Dependencia</label>
                    </div>
                </div>
                <div className="button-group">
                    <button onClick={clearFilters} className="btn-limpiar">Limpiar Filtros</button>
                    <button onClick={handleRefresh} className="btn-consultar" disabled={isLoading}>
                        {isLoading ? 'Actualizando...' : 'Refrescar Datos'}
                    </button>
                </div>
            </div>

            <div className="table-container">
                {isLoading && !isInitialLoad && <div className="loading-scrim"><div>Actualizando...</div></div>}
                <table className="trabajadores-table">
                    <thead>
                        <tr>
                            <th>N°</th><th>NOMBRES Y APELLIDOS</th><th>TIPO DE SERVICIO</th><th>DEPENDENCIA</th>
                            <th>RIS</th><th>CELULAR</th><th>DNI</th><th>CONTRATO</th><th>CQFP</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentData.length > 0 ? currentData.map((row, index) => (
                            <tr key={index}>
                                <td>{row.numero}</td><td>{row.nombresApellidos}</td><td>{row.tipoServicio}</td>
                                <td>{row.dependencia}</td><td>{row.ris}</td><td>{row.celular}</td>
                                <td>{row.dni}</td><td>{row.contrato}</td><td>{row.cqfp}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="9" style={{textAlign: 'center', padding: '40px'}}>
                                    No se encontraron registros.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {totalPages > 1 && (
                <div className="pagination-footer">
                    <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>Primera</button>
                    <button onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}>‹</button>
                    {getPaginationGroup().map(item => (
                        <button key={item} onClick={() => setCurrentPage(item)} className={currentPage === item ? 'active-page' : ''}>{item}</button>
                    ))}
                    <button onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages}>›</button>
                    <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}>Última</button>
                    <span className="page-indicator">Página {currentPage} de {totalPages}</span>
                </div>
            )}

            <div className="table-info">
                <span>Total: <strong>{filteredData.length}</strong> registros</span>
                <div className='pagination-controls'>
                    <span>Filas:</span>
                    <select value={rowsPerPage} onChange={e => { setRowsPerPage(+e.target.value); setCurrentPage(1); }}>
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                </div>
            </div>
        </div>
    );
};

export default Trabajadores;
