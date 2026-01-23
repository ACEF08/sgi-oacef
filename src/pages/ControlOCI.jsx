import React, { useState, useEffect, useMemo } from 'react';
import './ControlOCI.css';
import { useData } from '../contexts/DataContext'; // Importa el hook

const OCI = () => {
    // Usa el contexto para obtener los datos y el estado de carga
    const { ociData, loading, fetchData } = useData();

    // Estados locales para filtros y paginación
    const [filters, setFilters] = useState({
        expediente: '',
        nombreComercial: '',
        distrito: '',
        estado: ''
    });
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(15);

    // Llama a fetchData solo si los datos no se han cargado todavía
    useEffect(() => {
        if (!ociData) {
            fetchData('oci');
        }
    }, [ociData, fetchData]);

    // Memoiza la transformación de los datos para evitar recalcular en cada render
    const data = useMemo(() => {
        if (!ociData) return [];
        
        const mapped = ociData.map((row, idx) => ({
            id: idx,
            numero: (idx + 1).toString(),
            numeroProc: row[0] || '',
            subprocedimiento: row[1] || '',
            nombreComercial: row[2] || '',
            distrito: row[3] || '',
            gratuito: row[4] || '',
            pago: row[5] || '',
            expediente: row[6] || '',
            fechaExp: row[7] || '',
            mes: row[8] || '',
            infAcef: row[9] || '',
            fecInfAcef: row[10] || '',
            of: row[11] || '',
            fecOf: row[12] || '',
            infFcvs: row[13] || '',
            fecInfFcvs: row[14] || '',
            ra: row[15] || '',
            cert: row[16] || '',
            fecRa: row[17] || '',
            appSAdmin: row[18] || '',
            reconsideracion: row[19] || '',
            apelacion: row[20] || '',
            quimicoEvaluador: row[21] || '',
            fecInicioTramite: row[22] || '',
            fecNotificacion: row[23] || '',
            diasDepNotif: row[24] || '',
            fecSubsanacion: row[25] || '',
            plazo: row[26] || '',
            diasT: row[27] || '',
            diasQFalt: row[28] || '',
            fecVencimiento: row[29] || '',
            diasDespVenc: row[30] || '',
            estado: row[31] || 'PROCEDE',
            observaciones: row[32] || '',
            formato: row[33] || '',
            validar: row[34] || '',
            validarSinMarca: row[35] || '',
            enlaceDrive: row[47] || ''
        }));

        return mapped.sort((a, b) => b.expediente - a.expediente);
    }, [ociData]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
        setCurrentPage(1);
    };

    const clearFilters = () => {
        setFilters({ expediente: '', nombreComercial: '', distrito: '', estado: '' });
        setCurrentPage(1);
    };
    
    const handleRefresh = () => {
        fetchData('oci');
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

    const isLoading = loading.oci;
    const isInitialLoad = !ociData && isLoading;

    if (isInitialLoad) {
        return <div className="loading-overlay"><div>Cargando base de datos OCI...</div></div>;
    }

    return (
        <div className="oci-container">
            <h2 className="oci-title">Control OCI - Todas las columnas</h2>

            <div className="filter-section">
                <div className="filter-grid-oci">
                    <div className="form-group floating">
                        <input type="text" name="expediente" value={filters.expediente} onChange={handleFilterChange} placeholder=" " />
                        <label>Expediente</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="nombreComercial" value={filters.nombreComercial} onChange={handleFilterChange} placeholder=" " />
                        <label>Nombre Comercial</label>
                    </div>
                    <div className="form-group floating">
                        <input type="text" name="distrito" value={filters.distrito} onChange={handleFilterChange} placeholder=" " />
                        <label>Distrito</label>
                    </div>
                    <div className="form-group floating select-group">
                        <select name="estado" value={filters.estado} onChange={handleFilterChange}>
                            <option value="">TODOS</option>
                            <option value="PROCEDE">PROCEDE</option>
                            <option value="NO PROCEDE">NO PROCEDE</option>
                            <option value="EN EVALUACION">EN EVALUACIÓN</option>
                            <option value="OBSERVADO">OBSERVADO</option>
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
                <table className="oci-table">
                    <thead>
                        <tr>
                            <th>N°</th><th>N° PROC</th><th>SUBPROCEDIMIENTO</th><th>NOMBRE COMERCIAL</th><th>DISTRITO</th>
                            <th>GRATUITO</th><th>PAGO S/.</th><th>EXPEDIENTE</th><th>FEC. EXP.</th><th>MES</th>
                            <th>INF. ACEF.</th><th>FEC. INF. ACEF.</th><th>OF.</th><th>FEC. OF.</th><th>INF. FCVS</th>
                            <th>FEC. INF. FCVS</th><th>RA.</th><th>CERT.</th><th>FEC. RA.</th><th>APP. S. ADMIN</th>
                            <th>RECONSIDERACIÓN</th><th>APELACION</th><th>Q.F. EVALUADOR</th><th>FEC. INICIO TRA.</th>
                            <th>FEC. NOT.</th><th>DIAS DEP. NOTIF.</th><th>FEC. SUB.</th><th>PLAZO</th><th>DIAS T.</th>
                            <th>D. Q. FALT.</th><th>FEC. VEN.</th><th>DIAS DESP. VEN.</th><th>ESTADO</th><th>OBSERVACIONES</th>
                            <th>FORMATO</th><th>VALIDAR</th><th>VALIDAR SIN MARCA</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentData.length > 0 ? currentData.map(row => (
                            <tr key={row.id}>
                                <td>{row.numero}</td><td>{row.numeroProc}</td><td>{row.subprocedimiento}</td>
                                <td>{row.nombreComercial}</td><td>{row.distrito}</td><td>{row.gratuito}</td>
                                <td>{row.pago}</td><td><strong>{row.expediente}</strong></td><td>{row.fechaExp}</td><td>{row.mes}</td>
                                <td>{row.infAcef}</td><td>{row.fecInfAcef}</td><td>{row.of}</td><td>{row.fecOf}</td>
                                <td>{row.infFcvs}</td><td>{row.fecInfFcvs}</td><td>{row.ra}</td><td>{row.cert}</td>
                                <td>{row.fecRa}</td><td>{row.appSAdmin}</td><td>{row.reconsideracion}</td>
                                <td>{row.apelacion}</td><td>{row.quimicoEvaluador}</td><td>{row.fecInicioTramite}</td>
                                <td>{row.fecNotificacion}</td>
                                <td className={Number(row.diasDepNotif) > 7 ? 'text-red' : ''}>{row.diasDepNotif || '-'}</td>
                                <td>{row.fecSubsanacion}</td><td>{row.plazo}</td><td>{row.diasT}</td>
                                <td>{row.diasQFalt}</td><td>{row.fecVencimiento}</td><td>{row.diasDespVenc}</td>
                                <td><span className={`status-chip status-${row.estado.toLowerCase().replace(/\s+/g, '-')}`}>{row.estado}</span></td>
                                <td>{row.observaciones}</td><td>{row.formato}</td><td>{row.validar}</td>
                                <td>{row.validarSinMarca}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan="37" style={{textAlign: 'center', padding: '40px'}}>No se encontraron registros.</td>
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
                        <option value={10}>10</option>
                        <option value={15}>15</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                </div>
            </div>
        </div>
    );
};

export default OCI;
