
import React, { useState, useMemo, useEffect } from 'react';
import Select from 'react-select';
import DatePicker, { registerLocale } from 'react-datepicker';
import es from 'date-fns/locale/es';
import './DashboardExpedientes.css';
import 'react-datepicker/dist/react-datepicker.css';
import 'leaflet/dist/leaflet.css';

import {
  Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, 
  LinearScale, PointElement, LineElement, BarElement, Title, Filler
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { Doughnut, Line, Bar } from 'react-chartjs-2';

import MapaDistritos from '@/components/MapaDistritos';
import { hexToRgba, createVerticalGradient, createHorizontalGradient } from '@/utils/chartUtils';
import { mockData } from '@/data/mockData'; // Importa los datos

// REGISTRAR PLUGINS Y LOCALES
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Filler, ChartDataLabels);
registerLocale('es', es);

const evaluadoresOptions = [...new Set(mockData.map(d => d.evaluador))].map(e => ({ value: e, label: e }));
const estadoOptions = [...new Set(mockData.map(d => d.estado))].map(e => ({ value: e, label: e }));

// COMPONENTES DE UI
const Card = ({ title, children, className = '', headerContent }) => (
    <div className={`card ${className}`}>
        {(title || headerContent) && (
            <div className="card-header">
                {title && <h3 className="card-title">{title}</h3>}
                {headerContent}
            </div>
        )}
        <div className="card-content">
            {children}
        </div>
    </div>
);

// StatCard ahora usa la base de Card para heredar los estilos de degradado
const StatCard = ({ icon, value, label, color }) => (
    <div className={`card stat-card color-${color}`}>
        <div className="stat-card-icon"><i className={`fas ${icon}`}></i></div>
        <div className="stat-card-info">
            <span className="stat-card-value">{value}</span>
            <span className="stat-card-label">{label}</span>
        </div>
    </div>
);

const EvaluadorProgress = ({ evaluador, count, total }) => {
    const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
    return (
        <div className="evaluador-progress">
            <div className="evaluador-info">
                <span className="evaluador-name">{evaluador}</span>
                <span className="evaluador-count">{count} ({percentage}%)</span>
            </div>
            <div className="progress-bar-wrapper">
                <div className="progress-bar-fill" style={{ width: `${percentage}%` }}></div>
            </div>
        </div>
    );
};

const DoughnutLegend = ({ data, chartColors }) => {
    const total = useMemo(() => data.datasets[0]?.data.reduce((acc, val) => acc + val, 0) || 0, [data]);
    if (total === 0) return null;

    return (
        <div className="doughnut-legend">
            {data.labels.map((label, i) => {
                const value = data.datasets[0].data[i];
                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                const color = chartColors[label] || '#ccc';
                return (
                    <div key={label} className="legend-item">
                        <div className="legend-marker" style={{ backgroundColor: color }}></div>
                        <div className="legend-label-group">
                            <span className="legend-label">{label}</span>
                            <span className="legend-value">{value} ({percentage}%)</span>
                        </div>
                    </div>
                );
            })}
        </div>
    );
};


// COMPONENTE PRINCIPAL
const DashboardExpedientes = () => {
    const [data] = useState(mockData);
    const [filters, setFilters] = useState({ searchTerm: '', estado: null, evaluador: null, startDate: null, endDate: null });
    const [sorting, setSorting] = useState({ field: 'fecha', order: 'desc' });
    const [currentPage, setCurrentPage] = useState(1);
    const [chartColors, setChartColors] = useState({});
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const itemsPerPage = 10;

    useEffect(() => {
        const rootStyles = getComputedStyle(document.documentElement);
        setChartColors({
            AUTORIZADO: rootStyles.getPropertyValue('--color-success').trim(),
            'EN PROCESO': rootStyles.getPropertyValue('--color-info').trim(),
            OBSERVADO: rootStyles.getPropertyValue('--color-warning').trim(),
            DENEGADO: rootStyles.getPropertyValue('--color-danger').trim(),
            PROGRAMACION: rootStyles.getPropertyValue('--color-purple').trim(),
            primary: rootStyles.getPropertyValue('--color-primary').trim(),
            primaryLight: rootStyles.getPropertyValue('--color-primary-light').trim(),
            textPrimary: rootStyles.getPropertyValue('--color-text-primary').trim(),
            textSecondary: rootStyles.getPropertyValue('--color-text-secondary').trim(),
            border: rootStyles.getPropertyValue('--color-border').trim(),
            bgContent: rootStyles.getPropertyValue('--color-bg-content').trim(),
        });
    }, []);

    const handleFilterChange = (name, value) => { setFilters(prev => ({ ...prev, [name]: value })); setCurrentPage(1); };
    const handleSort = (field) => { setSorting({ field, order: sorting.field === field && sorting.order === 'asc' ? 'desc' : 'asc' }); };

    const filteredData = useMemo(() => data.filter(item => {
        const itemDate = new Date(item.fecha);
        return (
            (!filters.searchTerm || [item.expediente, item.nombreComercial, item.ruc].some(v => v.toLowerCase().includes(filters.searchTerm.toLowerCase()))) &&
            (!filters.estado || item.estado === filters.estado.value) &&
            (!filters.evaluador || item.evaluador === filters.evaluador.value) &&
            (!filters.startDate || itemDate >= filters.startDate) &&
            (!filters.endDate || itemDate <= filters.endDate) &&
            (!selectedDistrict || item.distrito.toUpperCase() === selectedDistrict.toUpperCase())
        );
    }), [data, filters, selectedDistrict]);

    const sortedData = useMemo(() => [...filteredData].sort((a, b) => {
        const fieldA = a[sorting.field], fieldB = b[sorting.field];
        let comparison = String(fieldA).localeCompare(String(fieldB), 'es', { numeric: true });
        return sorting.order === 'desc' ? -comparison : comparison;
    }), [filteredData, sorting]);

    const paginatedData = useMemo(() => sortedData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage), [sortedData, currentPage]);
    const totalPages = Math.ceil(sortedData.length / itemsPerPage);
    
    const statsPorEstado = useMemo(() => filteredData.reduce((acc, { estado }) => ({ ...acc, [estado]: (acc[estado] || 0) + 1 }), {}), [filteredData]);
    const statsPorEvaluador = useMemo(() => evaluadoresOptions.map(opt => ({ evaluador: opt.value, count: filteredData.filter(d => d.evaluador === opt.value).length })).sort((a, b) => b.count - a.count), [filteredData]);

    const lineChartData = useMemo(() => {
        if (!chartColors.primary) return { labels: [], datasets: [] };
        const monthlyBreakdown = {};
        filteredData.forEach(item => {
            const month = new Date(item.fecha).toLocaleString('es-ES', { month: 'short', year: '2-digit' });
            if (!monthlyBreakdown[month]) monthlyBreakdown[month] = { total: 0 };
            monthlyBreakdown[month].total += 1;
        });
        const labels = Object.keys(monthlyBreakdown).sort((a, b) => new Date(`01 ${a.replace('.', '')}`) - new Date(`01 ${b.replace('.', '')}`));
        return {
            labels,
            datasets: [{
                label: 'Total Expedientes',
                data: labels.map(label => monthlyBreakdown[label].total),
                borderColor: chartColors.primary,
                backgroundColor: (context) => createVerticalGradient(context.chart.ctx, context.chart.chartArea, chartColors.primary),
                fill: true, tension: 0.4, pointRadius: 2, pointHoverRadius: 8,
                pointBackgroundColor: chartColors.primary, pointBorderColor: '#fff',
            }]
        };
    }, [filteredData, chartColors]);

    const doughnutData = useMemo(() => {
        const states = filteredData.reduce((acc, { estado }) => ({ ...acc, [estado]: (acc[estado] || 0) + 1 }), {});
        const sortedStates = Object.entries(states).sort((a, b) => b[1] - a[1]);
        return {
            labels: sortedStates.map(s => s[0]),
            datasets: [{
                data: sortedStates.map(s => s[1]),
                backgroundColor: sortedStates.map(s => chartColors[s[0]] || '#ccc'),
                borderColor: chartColors.bgContent, borderWidth: 4, hoverOffset: 8, borderRadius: 4,
            }]
        };
    }, [filteredData, chartColors]);

    const barData = useMemo(() => {
        const types = filteredData.reduce((acc, { solicitud }) => ({ ...acc, [solicitud]: (acc[solicitud] || 0) + 1 }), {});
        const sortedTypes = Object.entries(types).sort(([, a], [, b]) => a - b);
        return {
            labels: sortedTypes.map(([label]) => label),
            datasets: [{
                data: sortedTypes.map(([, data]) => data),
                backgroundColor: (context) => createHorizontalGradient(context.chart.ctx, context.chart.chartArea, chartColors.primaryLight, chartColors.primary),
                borderRadius: 6, barThickness: 16,
            }]
        };
    }, [filteredData, chartColors]);

    const chartOptions = (type) => ({
        responsive: true, maintainAspectRatio: false,
        scales: type === 'bar' ? {
            x: { beginAtZero: true, grid: { display: false }, ticks: { display: false } },
            y: { grid: { display: false }, ticks: { color: chartColors.textPrimary, font: { size: 11 } } }
        } : type === 'line' ? {
            y: { beginAtZero: true, grid: { color: chartColors.border ? hexToRgba(chartColors.border, 0.5) : 'rgba(0,0,0,0.1)' }, ticks: { color: chartColors.textSecondary } },
            x: { grid: { display: false }, ticks: { color: chartColors.textSecondary } }
        } : {},
        plugins: {
            legend: { display: false },
            tooltip: { backgroundColor: chartColors.bgContent, titleColor: chartColors.textPrimary, bodyColor: chartColors.textSecondary, borderColor: chartColors.border, borderWidth: 1, padding: 12 },
            datalabels: type === 'bar' ? {
                anchor: 'end', align: 'end', color: chartColors.textSecondary,
                font: { weight: '600', size: 12 }, formatter: (v) => v > 0 ? v : '', padding: 4
            } : { display: false },
        },
        ...(type === 'doughnut' && { cutout: '75%' })
    });
    
    return (
        <div className="dashboard-layout">
            <header className="dashboard-header">
                <h1 className="dashboard-title"><i className="fas fa-chart-line"></i> Dashboard Analítico</h1>
            </header>

            <main className="main-content">
                <div className="dashboard-stats">
                    <StatCard icon="fa-file-alt" value={filteredData.length} label="Total Expedientes" color="primary" />
                    <StatCard icon="fa-check-circle" value={statsPorEstado['AUTORIZADO'] || 0} label="Autorizados" color="success" />
                    <StatCard icon="fa-cogs" value={statsPorEstado['EN PROCESO'] || 0} label="En Proceso" color="info" />
                    <StatCard icon="fa-exclamation-triangle" value={statsPorEstado['OBSERVADO'] || 0} label="Observados" color="warning" />
                    <StatCard icon="fa-times-circle" value={statsPorEstado['DENEGADO'] || 0} label="Denegados" color="danger" />
                    <StatCard icon="fa-calendar-check" value={statsPorEstado['PROGRAMACION'] || 0} label="Programados" color="purple" />
                </div>
                
                <Card title="Análisis Geográfico de Expedientes" className="map-card">
                    <MapaDistritos data={filteredData} onDistrictSelect={setSelectedDistrict} selectedDistrictFromDash={selectedDistrict} />
                </Card>

                <div className="charts-grid">
                    <Card title="Evolución Mensual de Expedientes">
                        <Line data={lineChartData} options={chartOptions('line')} />
                    </Card>
                     <Card title="Distribución de Estados" className="doughnut-card">
                        <div className="doughnut-chart-container">
                            <div className="doughnut-chart-wrapper">
                                <Doughnut data={doughnutData} options={chartOptions('doughnut')} />
                                <div className="doughnut-total">
                                    <span className="total-value">{filteredData.length}</span>
                                    <span className="total-label">TOTAL</span>
                                </div>
                            </div>
                            <DoughnutLegend data={doughnutData} chartColors={chartColors} />
                        </div>
                    </Card>
                    <Card title="Volumen por Tipo de Solicitud">
                        <Bar data={barData} options={chartOptions('bar')} />
                    </Card>
                </div>
                
                <Card title="Lista de Expedientes Filtrados" className="table-card">
                     <div className="table-wrapper">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    {['fecha', 'expediente', 'nombreComercial', 'evaluador', 'estado'].map(field => (
                                        <th key={field} onClick={() => handleSort(field)}>
                                            {field.replace('nombreComercial', 'Razón Social').replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                            <i className={`fas fa-sort${sorting.field === field ? (sorting.order === 'asc' ? '-up' : '-down') : ''}`}></i>
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.length > 0 ? paginatedData.map(item => (
                                    <tr key={item.id}>
                                        <td>{new Date(item.fecha).toLocaleDateString('es-ES')}</td>
                                        <td>{item.expediente}</td>
                                        <td>{item.nombreComercial}</td>
                                        <td>{item.evaluador}</td>
                                        <td><span className={`status-badge status-${item.estado.toLowerCase().replace(/ /g, '-')}`}>{item.estado}</span></td>
                                    </tr>
                                )) : <tr><td colSpan="5">No se encontraron registros.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 1 && (
                        <div className="pagination-controls">
                            <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Anterior</button>
                            <span>Página {currentPage} de {totalPages}</span>
                            <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>Siguiente</button>
                        </div>
                    )}
                </Card>
            </main>

            <aside className="sidebar-content">
                <Card title="Filtros Globales">
                    <div className="filter-controls">
                        <input type="text" placeholder="Buscar por Expediente, RUC..." className="form-control" value={filters.searchTerm} onChange={e => handleFilterChange('searchTerm', e.target.value)} />
                        <Select options={estadoOptions} isClearable placeholder="Filtrar por Estado" onChange={val => handleFilterChange('estado', val)} classNamePrefix="dash-select" />
                        <Select options={evaluadoresOptions} isClearable placeholder="Filtrar por Evaluador" onChange={val => handleFilterChange('evaluador', val)} classNamePrefix="dash-select" />
                        <DatePicker selected={filters.startDate} onChange={date => handleFilterChange('startDate', date)} isClearable placeholderText="Fecha de Inicio" className="form-control" locale="es" />
                        <DatePicker selected={filters.endDate} onChange={date => handleFilterChange('endDate', date)} isClearable placeholderText="Fecha de Fin" className="form-control" locale="es" />
                        <button className='form-control' onClick={() => { setFilters({ searchTerm: '', estado: null, evaluador: null, startDate: null, endDate: null }); setSelectedDistrict(null); }}>Limpiar Filtros</button>
                    </div>
                </Card>
                
                <Card title="Carga por Evaluador" className="evaluadores-card">
                    {statsPorEvaluador.map(item => <EvaluadorProgress key={item.evaluador} evaluador={item.evaluador} count={item.count} total={filteredData.length} />)}
                </Card>
            </aside>
        </div>
    );
};

export default DashboardExpedientes;
