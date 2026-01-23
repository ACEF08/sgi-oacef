import React, { useState, useEffect, useMemo } from 'react';
import './Consultas.css';
import { useData } from '../contexts/DataContext'; // Importa el hook

const Consultas = () => {
    // Usa el contexto para obtener los datos y el estado de carga
    const { consultasData, loading, fetchData } = useData();

    // El resto de los estados son locales al componente
    const [filters, setFilters] = useState({
        exp: '',
        fecExp: '',
        solicitud: '',
        nomComercial: '',
        ruc: '',
        direccion: '',
        distrito: '',
        cqfp: '',
        nomQf: '',
        nomPropietarioRep: '',
        qfEvaluador: '',
        estado: ''
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(5);

    // Llama a fetchData solo si los datos no se han cargado todavía
    useEffect(() => {
        if (!consultasData) {
            fetchData('consultas');
        }
    }, [consultasData, fetchData]);

    // Memoiza la transformación de los datos para evitar recalcular en cada render
    const data = useMemo(() => {
        if (!consultasData) return [];
        
        const formatted = consultasData.map((item, index) => ({
            id: index + 1,
            exp: item.exp || '',
            fecExp: item.fecExp || '',
            solicitud: item.solicitud || '',
            nomComercial: item.nomComercial || '',
            ruc: item.ruc || '',
            direccion: item.direccion || '',
            distrito: item.distrito || '',
            diasLabEeff: item.diasLabEEFF || '',
            horarioEeff: item.horarioEEFF || '',
            cqfp: item.cQFP || '',
            nomQf: item.nomQF || '',
            diasLabQf: item.diasLabQF || '',
            horarioQf: item.horarioQF || '',
            nomPropietarioRep: item.nomPropietarioRep || '',
            pago: item.pago || '',
            nFactura: item.nFactura || '',
            qfEvaluador: item.qfEvaluador || '',
            estado: item.estado || 'PROCEDE',
            expDeriv: item.expDeriv || 0
        }));

        return formatted.sort((a, b) => b.expDeriv - a.expDeriv);
    }, [consultasData]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setFilters({
            exp: '', fecExp: '', solicitud: '', nomComercial: '', ruc: '', 
            direccion: '', distrito: '', cqfp: '', nomQf: '', 
            nomPropietarioRep: '', qfEvaluador: '', estado: ''
        });
        setCurrentPage(1);
    };
    
    const handleRefresh = () => {
        fetchData('consultas');
    };

    const filteredData = useMemo(() => {
        if (data.length === 0) return [];
        
        return data.filter(row => {
            return Object.entries(filters).every(([key, value]) => {
                if (!value || value.trim() === '') return true;
                const rowValue = row[key] ? row[key].toString().toLowerCase() : '';
                const filterValue = value.toString().toLowerCase();
                return rowValue.includes(filterValue);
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

    // Determina el estado de carga para este componente específico
    const isLoading = loading.consultas;
    const isInitialLoad = !consultasData && isLoading;

    if (isInitialLoad) {
        return <div className="loading-overlay"><div>Cargando base de datos inicial...</div></div>;
    }

    return (
        <div className="consultas-container">
            <h2 className="consultas-title">Consulta Maestra de Expedientes</h2>

            <div className="filter-section">
                <div className="filter-grid-consultas">
                    {/* Campos de filtro (sin cambios) */}
                     <div className="form-group floating">
                        <input type="text" name="exp" value={filters.exp} onChange={handleFilterChange} placeholder=" " />
                        <label>N° Expediente</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="fecExp" value={filters.fecExp} onChange={handleFilterChange} placeholder=" " />
                        <label>Fecha Expediente</label>
                    </div>
                     <div className="form-group floating">
                        <input type="text" name="solicitud" value={filters.solicitud} onChange={handleFilterChange} placeholder=" " />
                        <label>Solicitud</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="nomComercial" value={filters.nomComercial} onChange={handleFilterChange} placeholder=" " />
                        <label>Nombre Comercial</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="ruc" value={filters.ruc} onChange={handleFilterChange} placeholder=" " />
                        <label>RUC</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="direccion" value={filters.direccion} onChange={handleFilterChange} placeholder=" " />
                        <label>Dirección</label>
                    </div>
                     <div className="form-group floating">
                        <input type="text" name="distrito" value={filters.distrito} onChange={handleFilterChange} placeholder=" " />
                        <label>Distrito</label>
                    </div>
                     <div className="form-group floating">
                        <input type="text" name="cqfp" value={filters.cqfp} onChange={handleFilterChange} placeholder=" " />
                        <label>C.Q.F.P.</label>
                    </div>
                     <div className="form-group floating">
                        <input type="text" name="nomQf" value={filters.nomQf} onChange={handleFilterChange} placeholder=" " />
                        <label>Nombre Q.F.</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="nomPropietarioRep" value={filters.nomPropietarioRep} onChange={handleFilterChange} placeholder=" " />
                        <label>Representante Legal</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="qfEvaluador" value={filters.qfEvaluador} onChange={handleFilterChange} placeholder=" " />
                        <label>Q.F. Evaluador</label>
                    </div>
                    <div className="form-group floating select-group">
                        <select name="estado" value={filters.estado} onChange={handleFilterChange} required>
                            <option value="">TODOS</option>
                            <option value="PROCEDE">PROCEDE</option>
                            <option value="NO PROCEDE">NO PROCEDE</option>
                            <option value="EN EVALUACION">EN EVALUACIÓN</option>
                        </select>
                        <label>Estado</label>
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
                <table className="consultas-table">
                    <thead>
                        <tr>
                            <th>EXP.</th><th>FEC. EXP</th><th>SOLICITUD</th><th>NOM. COMERCIAL</th>
                            <th>RUC</th><th>DIRECCION</th><th>DISTRITO</th><th>DIAS LAB. EEFF</th>
                            <th>HORARIO DEL EEFF.</th><th>C.Q.F.P.</th><th>NOM. Q.F.</th>
                            <th>DIAS LAB Q.F.</th><th>HORARIO Q.F.</th><th>NOM. PROPIETARIO / REP. LEG.</th>
                            <th>PAGO S/.</th><th>N° FACTURA</th><th>Q.F. EVALUADOR</th><th>ESTADO</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentData.length > 0 ? currentData.map(row => (
                            <tr key={row.id}>
                                <td>{row.exp}</td><td>{row.fecExp}</td><td>{row.solicitud}</td><td>{row.nomComercial}</td>
                                <td>{row.ruc}</td><td>{row.direccion}</td><td>{row.distrito}</td><td>{row.diasLabEeff}</td>
                                <td>{row.horarioEeff}</td><td>{row.cqfp}</td><td>{row.nomQf}</td>
                                <td>{row.diasLabQf}</td><td>{row.horarioQf}</td><td>{row.nomPropietarioRep}</td>
                                <td>{row.pago}</td><td>{row.nFactura}</td><td>{row.qfEvaluador}</td>
                                <td>
                                    <span className={`status-chip status-${row.estado.toLowerCase().replace(/\s+/g, '-')}`}>
                                        {row.estado}
                                    </span>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="18" style={{textAlign: 'center', padding: '40px'}}>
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
                        <button key={item} onClick={() => setCurrentPage(item)} className={currentPage === item ? 'active-page' : ''}>
                            {item}
                        </button>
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

export default Consultas;
