// AdminExpedientes.jsx - Versión Completa: Lista + Delete + Export; Edit redirige a RegistroExpedientes
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import DataTable from 'react-data-table-component';
import { StyleSheetManager } from 'styled-components';
import isPropValid from '@emotion/is-prop-valid';
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import { parse, format, isValid } from 'date-fns';

import 'react-toastify/dist/ReactToastify.css';
import './AdminExpedientes.css';

const API_URL = process.env.API_URL;

// Helper para parsear fechas
const parseDate = (dateString) => {
    if (!dateString) return null;
    try {
        let date = parse(dateString, 'dd/MM/yyyy', new Date());
        if (isValid(date)) return date;
        date = new Date(dateString);
        if (isValid(date)) return date;
        return null;
    } catch (e) {
        return null;
    }
};

// Helper para parsear horarios (usado en celdas de tabla y carga de datos)
const parseHorario = (str) => {
    if (!str) return { dias: '', horas: '' };
    const upperStr = str.toUpperCase();
    const timeRegex = /(\d{1,2}:\d{2}\s*A\s*\d{1,2}:\d{2})/g;
    const times = upperStr.match(timeRegex) || [];
    if (times.length > 0) {
        const horas = times.join('; ');
        let daysStr = upperStr;
        times.forEach(time => {
            const deTime = `DE ${time}`;
            daysStr = daysStr.replace(deTime, '').replace(time, '');
        });
        daysStr = daysStr.replace(/:\s*;/g, ';').replace(/\s*;\s*/g, '; ').replace(/\s+/g, ' ').replace(/[:;,\.]+$/g, '').replace(/\s+/g, ' ').trim();
        return { dias: daysStr, horas };
    } else {
        return { dias: upperStr, horas: '' };
    }
};

const AdminExpedientes = () => {
    const navigate = useNavigate();
    const [data, setData] = useState([]); // Paginated data
    const [fullData, setFullData] = useState([]); // Full filtered data for export
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const [perPage, setPerPage] = useState(10);
    const [totalRows, setTotalRows] = useState(0);

    // Simple debounce implementation
    const debounce = (func, wait) => {
        let timeout;
        return (...args) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    };

    const debouncedSetSearch = useMemo(() => debounce(setSearchTerm, 300), []);

    const fetchData = useCallback(async (pageNum = 1, search = '') => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                type: 'expedientes',
                filter: search
            });
            const response = await fetch(`${API_URL}?${params.toString()}`);
            if (!response.ok) {
                throw new Error(`Error al obtener los datos: ${response.statusText}`);
            }
            const result = await response.json();
            if (result.error) {
                throw new Error(`Error de la API: ${result.error}`);
            }
            let processedData = (result.data || []).map(record => {
                // Process horarios for display compatibility (legacy/full strings)
                const eeffFull = record.diasHorario || record.horasFuncionamiento || '';
                const eeffParsed = parseHorario(eeffFull);
                const dtFull = record.diasLaborDT || record.horasLaborDT || '';
                const dtParsed = parseHorario(dtFull);
                const asistFull = record.diasLaborAsistente || record.horasLaborAsistente || '';
                const asistParsed = parseHorario(asistFull);
                return {
                    ...record,
                    // Override for export and sort, but cells will use parse anyway
                    diasHorario: eeffParsed.dias,
                    horasFuncionamiento: eeffParsed.horas,
                    diasLaborDT: dtParsed.dias,
                    horasLaborDT: dtParsed.horas,
                    diasLaborAsistente: asistParsed.dias,
                    horasLaborAsistente: asistParsed.horas,
                };
            });
            const filtered = processedData.filter(item => 
                Object.values(item).some(val => String(val).toLowerCase().includes(search.toLowerCase()))
            );
            setFullData(filtered); // Set full filtered data
            const start = (pageNum - 1) * perPage;
            const end = start + perPage;
            setData(filtered.slice(start, end));
            setTotalRows(filtered.length);
        } catch (error) {
            console.error("Fetch Error:", error);
            toast.error(`Error al cargar datos: ${error.message}`);
        } finally {
            setLoading(false);
        }
    }, [perPage]);

    useEffect(() => {
        fetchData(1, searchTerm);
    }, [searchTerm, fetchData]);

    const handleEdit = useCallback((record) => {
        navigate(`/solicitudes/registro-expedientes/${record.numeroExpediente}`);
    }, [navigate]);

    const handleDelete = useCallback((record) => {
        Swal.fire({
            title: '¿Estás seguro?',
            text: `Deseas eliminar el expediente N° ${record.numeroExpediente}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, eliminar!'
        }).then(async (result) => {
            if (result.isConfirmed) {
                setLoading(true);
                try {
                    // FIXED: Use FormData to avoid JSON preflight CORS
                    const formDataPost = new FormData();
                    formDataPost.append('action', 'delete');
                    formDataPost.append('type', 'expedientes');
                    formDataPost.append('data', JSON.stringify({ numeroExpediente: record.numeroExpediente }));

                    const response = await fetch(API_URL, {
                        method: 'POST',
                        body: formDataPost  // Browser auto-sets multipart/form-data
                    });

                    const res = await response.json();

                    if (res.success) {
                        toast.success(res.message);
                        fetchData(page, searchTerm);
                    } else {
                        throw new Error(res.message || 'Error al eliminar');
                    }
                } catch (error) {
                    console.error("Delete Error:", error);
                    Swal.fire('Error', `No se pudo eliminar: ${error.message}`, 'error');
                } finally {
                    setLoading(false);
                }
            }
        });
    }, [page, searchTerm, fetchData]);

    const dateSort = useCallback((rowA, rowB, field) => {
        const dateA = parseDate(rowA[field]) || 0;
        const dateB = parseDate(rowB[field]) || 0;
        return dateA - dateB;
    }, []);

    const columns = useMemo(() => [
        { name: 'Cód. Solic. Ext.', selector: row => row.solicitudExterna, sortable: true, width: '100px' },
        { name: 'N° Exp.', selector: row => row.numeroExpediente, sortable: true, width: '80px' },
        {
            name: 'Fecha Exp.',
            selector: row => row.fechaExpediente,
            sortable: true,
            sortFunction: (rowA, rowB) => dateSort(rowA, rowB, 'fechaExpediente'),
            cell: row => {
                const date = parseDate(row.fechaExpediente);
                return date ? format(date, 'dd/MM/yyyy') : 'N/A';
            },
            width: '100px'
        },
        { name: 'Mes', selector: row => row.mes, sortable: true, width: '80px' },
        { name: 'Cód. EEFF', selector: row => row.codigoEEFF, sortable: true, width: '100px' },
        { name: 'Formato', selector: row => row.formato, sortable: true, width: '100px' },
        { name: 'Tipo Solicitud', selector: row => row.tipoSolicitud, sortable: true, width: '120px' },
        { name: 'Nombre Comercial', selector: row => row.nombreComercial, sortable: true, wrap: true, minWidth: '150px' },
        { name: 'RUC', selector: row => row.ruc, sortable: true, width: '100px' },
        { name: 'Clase', selector: row => row.clase, sortable: true, width: '150px' },
        { name: 'Dirección', selector: row => row.direccionEstablecimiento, sortable: true, wrap: true, minWidth: '150px' },
        { name: 'Distrito', selector: row => row.distrito, sortable: true, width: '150px' },
        { 
            name: 'Días Horario', 
            selector: row => row.diasHorario, 
            sortable: true, 
            cell: row => parseHorario(row.diasHorario || '').dias || 'N/A',
            width: '100px' 
        },
        { 
            name: 'Horas Func.', 
            selector: row => row.horasFuncionamiento, 
            sortable: true, 
            cell: row => parseHorario(row.horasFuncionamiento || row.diasHorario || '').horas || 'N/A',
            width: '100px' 
        },
        { name: 'Representante', selector: row => row.nombreRepresentante, sortable: true, wrap: true, minWidth: '120px' },
        { name: 'DNI Rep.', selector: row => row.dniRepresentante, sortable: true, width: '100px' },
        { name: 'Dir. Fiscal', selector: row => row.direccionFiscal, sortable: true, wrap: true, minWidth: '120px' },
        { name: 'Correo EEFF', selector: row => row.correoEEFF, sortable: true, width: '120px' },
        { name: 'Tel. EEFF', selector: row => row.telefonoEEFF, sortable: true, width: '100px' },
        { name: 'Director Técnico', selector: row => row.nombreDirectorTecnico, sortable: true, wrap: true, minWidth: '150px' },
        { name: 'CQFP DT', selector: row => row.cqfpDirector, sortable: true, width: '100px' },
        { name: 'Tipo Doc DT', selector: row => row.tipoDocDT, sortable: true, width: '100px' },
        { name: 'N° Doc DT', selector: row => row.numDocDT, sortable: true, width: '100px' },
        { name: 'Tel. DT', selector: row => row.telefonoDirector, sortable: true, width: '100px' },
        { name: 'Correo DT', selector: row => row.correoDirector, sortable: true, width: '120px' },
        { 
            name: 'Días DT', 
            selector: row => row.diasLaborDT, 
            sortable: true, 
            cell: row => parseHorario(row.diasLaborDT || '').dias || 'N/A',
            width: '100px' 
        },
        { 
            name: 'Horas DT', 
            selector: row => row.horasLaborDT, 
            sortable: true, 
            cell: row => parseHorario(row.horasLaborDT || row.diasLaborDT || '').horas || 'N/A',
            width: '100px' 
        },
        { name: 'Asistente', selector: row => row.nombreQuimicoAsistente, sortable: true, wrap: true, minWidth: '120px' },
        { name: 'CQFP Asistente', selector: row => row.cqfpAsistente, sortable: true, width: '120px' },
        { name: 'Tipo Doc Asist.', selector: row => row.tipoDocAsistente, sortable: true, width: '100px' },
        { name: 'N° Doc Asist.', selector: row => row.numDocAsistente, sortable: true, width: '100px' },
        { 
            name: 'Días Asist.', 
            selector: row => row.diasLaborAsistente, 
            sortable: true, 
            cell: row => parseHorario(row.diasLaborAsistente || '').dias || 'N/A',
            width: '100px' 
        },
        { 
            name: 'Horas Asist.', 
            selector: row => row.horasLaborAsistente, 
            sortable: true, 
            cell: row => parseHorario(row.horasLaborAsistente || row.diasLaborAsistente || '').horas || 'N/A',
            width: '100px' 
        },
        { name: 'Psicotrópicos', selector: row => row.manejoPsicotropicos ? 'SI' : 'NO', sortable: true, width: '100px' },
        { name: 'Estupefacientes', selector: row => row.manejoEstupefacientes ? 'SI' : 'NO', sortable: true, width: '110px' },
        { name: 'IVB', selector: row => row.manejoIVB ? 'SI' : 'NO', sortable: true, width: '70px' },
        { name: 'Domicilio', selector: row => row.comercializacionDomicilio ? 'SI' : 'NO', sortable: true, width: '90px' },
        { name: 'Preparados', selector: row => row.manejoPreparados ? 'SI' : 'NO', sortable: true, width: '90px' },
        { name: 'Dispensación', selector: row => row.dispensacion ? 'SI' : 'NO', sortable: true, width: '100px' },
        { name: 'Pago (S/.)', selector: row => row.pago, sortable: true, width: '80px' },
        { name: 'N° Factura', selector: row => row.numeroFactura, sortable: true, width: '100px' },
        { name: 'Evaluador', selector: row => row.quimicoEvaluador, sortable: true, width: '100px' },
        { name: 'Estado', selector: row => row.estadoTramite, sortable: true, width: '120px' },
        { name: 'Observaciones', selector: row => row.observaciones, sortable: true, wrap: true, minWidth: '150px' },
        { name: 'Fecha Registro', selector: row => row.fechaRegistro, sortable: true, width: '110px' },
        { name: 'Últ. Actualiz.', selector: row => row.fechaUltimaActualizacion, sortable: true, width: '110px' },
        { name: 'Usuario', selector: row => row.userEmail, sortable: true, width: '120px' },
        {
            name: 'Acciones',
            cell: row => (
                <div className="action-buttons">
                    <button className="btn btn-sm btn-primary me-1" onClick={() => handleEdit(row)} aria-label={`Editar ${row.numeroExpediente}`} title="Editar">
                        <i className="bx bx-pencil"></i>
                    </button>
                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(row)} aria-label={`Eliminar ${row.numeroExpediente}`} title="Eliminar">
                        <i className="bx bx-trash"></i>
                    </button>
                </div>
            ),
            width: '120px',
            ignoreRowClick: true,
            allowOverflow: true
        },
    ], [handleEdit, handleDelete, dateSort]);

    const CustomPagination = ({ rowsPerPage, rowCount, currentPage }) => (
        <div className="custom-pagination">
            <span>Filas por página: </span>
            <select value={rowsPerPage} onChange={e => { setPerPage(Number(e.target.value)); setPage(1); }}>
                {[10, 25, 50].map(num => <option key={num}>{num}</option>)}
            </select>
            <span className="ms-3">{`Página ${currentPage} de ${Math.ceil(rowCount / rowsPerPage)}`}</span>
            <button onClick={() => setPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1}>Anterior</button>
            <button onClick={() => setPage(p => Math.min(p + 1, Math.ceil(rowCount / rowsPerPage)))} disabled={currentPage === Math.ceil(rowCount / rowsPerPage)}>Siguiente</button>
        </div>
    );

    const handleExport = useCallback(() => {
        if (fullData.length === 0) {
            toast.info('No hay datos para exportar.');
            return;
        }
        try {
            const headers = Object.keys(fullData[0]).join(',');
            const rows = fullData.map(row => Object.values(row).map(val => `"${val}"`).join(',')).join('\n');
            const csv = `${headers}\n${rows}`;
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'expedientes.csv';
            a.click();
            window.URL.revokeObjectURL(url);
            toast.success('Exportado exitosamente.');
        } catch (err) {
            toast.error('Error al exportar.');
        }
    }, [fullData]);

    const filteredData = useMemo(() => data, [data]);

    const renderDataTable = () => (
        <StyleSheetManager shouldForwardProp={isPropValid}>
            <DataTable
                columns={columns}
                data={filteredData}
                progressPending={loading}
                pagination={false}
                responsive
                highlightOnHover
                defaultSortFieldId={1}
                customStyles={{
                    table: { style: { minHeight: '400px' } },
                    rows: { style: { minHeight: '60px' } }
                }}
            />
        </StyleSheetManager>
    );

    const handleNew = useCallback(() => {
        navigate('/solicitudes/registro-expedientes');
    }, [navigate]);

    return (
        <div className="container-fluid mt-4">
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />

            <ul className="nav nav-tabs">
                <li className="nav-item">
                    <button className={`nav-link active`}>
                        <i className="bx bx-list-ul me-2"></i>Lista de Expedientes
                    </button>
                </li>
                <li className="nav-item">
                    <button className="nav-link" onClick={handleNew}>
                        <i className="bx bx-plus me-2"></i>Nuevo Expediente
                    </button>
                </li>
            </ul>

            <div className="tab-content p-3 border border-top-0">
                <div className="card shadow-sm">
                    <div className="card-header bg-light d-flex justify-content-between align-items-center">
                        <input
                            type="text"
                            className="form-control w-50"
                            placeholder="Buscar en todos los campos..."
                            value={searchTerm}
                            onChange={(e) => debouncedSetSearch(e.target.value)}
                        />
                        <div>
                            <button className="btn btn-outline-success me-2" onClick={handleExport} title="Exportar a CSV">
                                <i className="bx bx-download me-1"></i>Exportar
                            </button>
                            <CustomPagination
                                rowsPerPage={perPage}
                                rowCount={totalRows}
                                currentPage={page}
                            />
                        </div>
                    </div>
                    <div className="card-body">
                        {renderDataTable()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminExpedientes;
