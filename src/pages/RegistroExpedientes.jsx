// RegistroExpedientes.jsx - Versión Mejorada con interfaz de horarios visual
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Select from 'react-select';
import DatePicker, { registerLocale } from 'react-datepicker';
import es from 'date-fns/locale/es';
import { toast, ToastContainer } from 'react-toastify';
import Swal from 'sweetalert2';
import { format, parse } from 'date-fns';

import FormInput from '@/components/common/FormInput';

import 'react-datepicker/dist/react-datepicker.css';
import 'react-toastify/dist/ReactToastify.css';
import './RegistroExpedientes.css';

registerLocale('es', es);

const API_URL = 'https://script.google.com/macros/s/AKfycbzI_V0c90EQB7CPkzOC-0IMh9gIEBCRAbgBjuu6KdbNfo6rVVIWVigZb0j7aYtE6amq/exec';

const dayOrder = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO', 'DOMINGO'];

const isValidDate = (date) => date instanceof Date && !isNaN(date.getTime());

const validateScheduleData = (scheduleData, fieldName = '') => {
    // Check if at least one day is selected
    const hasSelectedDays = Object.values(scheduleData.days).some(day => day);
    if (!hasSelectedDays) {
        toast.warn(`${fieldName}Debe seleccionar al menos un día de la semana.`);
        return false;
    }
    
    // Check if time slots are valid
    for (const [day, isSelected] of Object.entries(scheduleData.days)) {
        if (isSelected) {
            const slots = scheduleData.timeSlots[day];
            if (!slots || slots.length === 0) {
                toast.warn(`${fieldName}Debe especificar al menos un horario para ${day}.`);
                return false;
            }
            
            for (const slot of slots) {
                if (!slot.start || !slot.end) {
                    toast.warn(`${fieldName}Horario incompleto para ${day}.`);
                    return false;
                }
                
                const start = new Date(`2000-01-01T${slot.start}:00`);
                const end = new Date(`2000-01-01T${slot.end}:00`);
                if (start >= end) {
                    toast.error(`${fieldName}Hora de fin debe ser posterior a la de inicio para ${day}: ${slot.start} A ${slot.end}`);
                    return false;
                }
            }
        }
    }
    
    return true;
};

const FormSelectSearchable = ({ id, label, options, value, onChange, required = false }) => {
    const selectOptions = useMemo(() => options.map(opt => (typeof opt === 'string' ? { value: opt, label: opt } : opt)), [options]);
    const selectedValue = selectOptions.find(opt => opt.value === value);

    const handleChange = useCallback((selectedOption) => {
        onChange({ target: { name: id, value: selectedOption ? selectedOption.value : '' } });
    }, [id, onChange]);

    return (
        <div className={`form-group floating searchable ${required && !value ? 'required' : ''}`}>
            <Select
                id={id}
                name={id}
                options={selectOptions}
                value={selectedValue}
                onChange={handleChange}
                placeholder=""
                classNamePrefix="react-select"
                noOptionsMessage={() => "No hay opciones"}
                styles={{ menuPortal: base => ({ ...base, zIndex: 9999 }) }}
                menuPortalTarget={document.body}
            />
            <label htmlFor={id} className={value ? 'active' : ''}>
                {label} {required && <span className="required-mark">*</span>}
            </label>
        </div>
    );
};

const FormDatePicker = ({ id, label, selected, onChange, required = false }) => {
    const handleChange = useCallback((date) => {
        onChange({ target: { name: id, value: date } });
    }, [id, onChange]);

    return (
        <div className={`form-group floating date-picker-wrapper ${required && !selected ? 'required' : ''}`}>
            <DatePicker
                id={id}
                name={id}
                selected={isValidDate(selected) ? selected : null}
                onChange={handleChange}
                dateFormat="dd/MM/yyyy"
                locale="es"
                className="date-picker-input"
                placeholderText=" "
            />
            <label htmlFor={id}>
                {label} {required && <span className="required-mark">*</span>}
            </label>
        </div>
    );
};

const FormTextarea = ({ id, label, value, onChange, placeholder, required = false }) => (
    <div className={`form-group floating ${required && !value ? 'required' : ''}`}>
        <textarea 
            id={id} 
            name={id} 
            placeholder={placeholder || " "} 
            rows="3" 
            value={value || ''} 
            onChange={onChange}
            style={{ textTransform: 'uppercase' }}
            onInput={(e) => { e.target.value = e.target.value.toUpperCase(); }}
        />
        <label htmlFor={id}>
            {label} {required && <span className="required-mark">*</span>}
        </label>
    </div>
);

const FormCheckbox = ({ id, label, checked, onChange }) => (
    <div className="toggle-switch-wrapper">
        <label className="toggle-switch-label" htmlFor={id}>{label}</label>
        <label className="toggle-switch">
            <input type="checkbox" id={id} name={id} checked={checked} onChange={onChange} />
            <span className="slider"></span>
        </label>
    </div>
);

const NavTab = ({ active, onClick, children, icon }) => (
    <button type="button" className={`nav-tab ${active ? 'active' : ''}`} onClick={onClick}>
        <i className={`${icon} me-2`}></i>
        {children}
    </button>
);

// Componente para entrada de horarios mejorada
const ScheduleInput = ({ id, label, scheduleData, onChange, required = false }) => {
    const handleDayChange = (day) => {
        const newDays = { ...scheduleData.days, [day]: !scheduleData.days[day] };
        const newTimeSlots = { ...scheduleData.timeSlots };
        
        // If day is being unchecked, clear its time slots
        if (!newDays[day]) {
            newTimeSlots[day] = [];
        } 
        // If day is being checked and has no time slots, add a default one
        else if (!newTimeSlots[day] || newTimeSlots[day].length === 0) {
            newTimeSlots[day] = [{ start: '08:00', end: '18:00' }];
        }
        
        onChange({
            target: {
                name: id,
                value: { days: newDays, timeSlots: newTimeSlots }
            }
        });
    };
    
    const handleTimeChange = (day, slotIndex, field, value) => {
        const newTimeSlots = { ...scheduleData.timeSlots };
        if (!newTimeSlots[day]) {
            newTimeSlots[day] = [{ start: '08:00', end: '18:00' }];
        }
        newTimeSlots[day][slotIndex] = { ...newTimeSlots[day][slotIndex], [field]: value };
        
        onChange({
            target: {
                name: id,
                value: { ...scheduleData, timeSlots: newTimeSlots }
            }
        });
    };
    
    const addTimeSlot = (day) => {
        const newTimeSlots = { ...scheduleData.timeSlots };
        if (!newTimeSlots[day]) {
            newTimeSlots[day] = [];
        }
        newTimeSlots[day].push({ start: '08:00', end: '18:00' });
        
        onChange({
            target: {
                name: id,
                value: { ...scheduleData, timeSlots: newTimeSlots }
            }
        });
    };
    
    const removeTimeSlot = (day, slotIndex) => {
        const newTimeSlots = { ...scheduleData.timeSlots };
        if (newTimeSlots[day] && newTimeSlots[day].length > 1) {
            newTimeSlots[day].splice(slotIndex, 1);
        }
        
        onChange({
            target: {
                name: id,
                value: { ...scheduleData, timeSlots: newTimeSlots }
            }
        });
    };
    
    const hasSelectedDays = Object.values(scheduleData.days).some(day => day);
    
    return (
        <div className={`schedule-input ${required && !hasSelectedDays ? 'required' : ''}`}>
            <label className={hasSelectedDays ? 'active' : ''}>
                {label} {required && <span className="required-mark">*</span>}
            </label>
            
            <div className="schedule-table-container">
                <table className="schedule-input-table">
                    <thead>
                        <tr>
                            <th>Día</th>
                            <th>Horario</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {dayOrder.map(day => (
                            <tr key={day}>
                                <td>
                                    <div className="day-checkbox">
                                        <input
                                            type="checkbox"
                                            id={`${id}-${day}`}
                                            checked={!!scheduleData.days[day]}
                                            onChange={() => handleDayChange(day)}
                                        />
                                        <label htmlFor={`${id}-${day}`}>{day}</label>
                                    </div>
                                </td>
                                <td>
                                    {scheduleData.days[day] && (
                                        <div className="time-slots">
                                            {(scheduleData.timeSlots[day] || [{ start: '08:00', end: '18:00' }]).map((slot, index) => (
                                                <div key={index} className="time-slot">
                                                    <input
                                                        type="time"
                                                        value={slot.start}
                                                        onChange={(e) => handleTimeChange(day, index, 'start', e.target.value)}
                                                        className="time-input"
                                                    />
                                                    <span>a</span>
                                                    <input
                                                        type="time"
                                                        value={slot.end}
                                                        onChange={(e) => handleTimeChange(day, index, 'end', e.target.value)}
                                                        className="time-input"
                                                    />
                                                    {scheduleData.timeSlots[day] && scheduleData.timeSlots[day].length > 1 && (
                                                        <button
                                                            type="button"
                                                            className="btn-remove-slot"
                                                            onClick={() => removeTimeSlot(day, index)}
                                                        >
                                                            <i className="bx bx-trash"></i>
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </td>
                                <td>
                                    {scheduleData.days[day] && (
                                        <button
                                            type="button"
                                            className="btn-add-slot"
                                            onClick={() => addTimeSlot(day)}
                                        >
                                            <i className="bx bx-plus"></i> Agregar horario
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            
            <div className="schedule-summary">
                <h6>Resumen de horarios:</h6>
                <table className="schedule-table">
                    <thead>
                        <tr>
                            <th>Día</th>
                            <th>Horario(s)</th>
                        </tr>
                    </thead>
                    <tbody>
                        {dayOrder.map(day => (
                            scheduleData.days[day] && (
                                <tr key={day}>
                                    <td>{day}</td>
                                    <td>
                                        {(scheduleData.timeSlots[day] || [{ start: '08:00', end: '18:00' }])
                                            .map(slot => `${slot.start} a ${slot.end}`)
                                            .join(', ')}
                                    </td>
                                </tr>
                            )
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

// Mapeo de formatos a tipos de solicitud permitidos
const formatoToTipos = {
    'A': ['FUNCIONAMIENTO', 'TRASLADO'],
    'A-1': ['FUNCIONAMIENTO'],
    'A-2': ['AMPLIACION DE AREAS', 'MODIFICACION DE AREAS'],
    'A-3': ['CERTIFICACION DE BPOF', 'RENOVACION DE CERTIFICACION BPOF'],
    'LC': ['COMERCIALIZACION DE DERIVADOS DE CANNABIS', 'CANCELACIÓN DE LICENCIA DE CANNABIS'],
    'ANEXO': ['CAMBIO DE HOJA EN EL EXP ASF', 'CAMBIO QF. POR COVID', 'DECLARACION JURADA', 'REMPLAZO DE FORMATO', 'ADJUNTAR AL EXPEDIENTE', 'OTROS PROCEDIMIENTOS TUPA'],
    'COMUNICACIÓN': [
        'AREA DE PREPARADOS FARMACEUTICOS', 'ASISTENCIA TECNICA', 'AUTORIZACION OFICINA ESP.', 'CAMBIO DENOMINACION A BOTICA ESPECIALIZADA',
        'CAMBIO DT EN FUNCIONAMIENTO', 'CIERRE DEFINITIVO', 'CIERRE TEMPORAL', 'COMERCIALIZACION A DOMICILIO',
        'COMERCIALIZACION DE PRODUCTOS CONTROLADOS: ESTUPEFACIENTES', 'COMERCIALIZACION DE PRODUCTOS CONTROLADOS: PSICOT y ESTUPEFAC',
        'COMERCIALIZACION DE PRODUCTOS CONTROLADOS: PSICOTROPICOS', 'CROQUIS MODIFICACION DE AREAS', 'DISPENSACION DE F. MAGISTRALES',
        'DISPENSACION DE PREP. FAR. MAGISTRALES Y OFICINALES', 'DISPENSACION DE PREPARADOS FARMACEUTICOS  TERCERIZADOS',
        'DISPENSACION DE PREPARADOS FARMACEUTICOS OFICINALES', 'ELABORACION DE PREP. FAR. MAGISTRALES Y OFICINALES',
        'ELABORACION DE PREP. FAR. MAGISTRALES, OFICINALES Y HOMEOPATICOS', 'ELABORACION DE PREPARADOS FARMACEUTICOS MAGISTRALES',
        'ELABORACION DE PREPARADOS FARMACEUTICOS OFICINALES', 'ELABORACION DE PREPARADOS FARMACEUTICOS HOMEOPATICOS',
        'FUSION DE SOCIEDADES', 'MANEJA PSICOTROPICOS DE LA LISTA IIA-IB-IIC', 'MANEJA PSICOTROPICOS LISTA IV  A', 'MANEJA PSICOTROPICOS LISTA IV B',
        'MANEJO DE ESTUPEFACIENTES DERIVADOS DE CANNABIS', 'MODIFICACION DE CLASE', 'MODIFICACION DE DIRECCION',
        'MODIFICACION DE HORARIO DE FUNCIONAMIENTO', 'MODIFICACION DE HORARIO DEL DT', 'MODIFICACION DE HORARIO DEL Q.F. ASIS',
        'MODIFICACION DE LA INFORMACION DECLARADA', 'MODIFICACION DE NOMBRE COMERCIAL', 'MODIFICACION DE RAZON SOCIAL',
        'MODIFICACION DE REPRESENTANTE LEGAL', 'MODIFICACION DIRECCION FISCAL', 'NO COMERCIALIZA ESPECIALIDADES FARMACEUTICAS Y PRODUCTOS BIOLOGICOS',
        'NO COMERCIALIZACION DE PRODUCTOS CONTROLADOS: ESTUPEFACIENTES', 'NO COMERCIALIZACION DE PRODUCTOS CONTROLADOS: PSICOT y ESTUPEFAC',
        'NO COMERCIALIZACION DE PRODUCTOS CONTROLADOS: PSICOTROPICOS', 'NO MANEJA PSICOTROPICOS LISTA IV B', 'NO MANEJO DE ESPECIALIDAD FARMACEUTICA',
        'NO MANEJO PSICOTROPICOS LISTA IVB', 'NO COMERCIALIZACION A DOMICILIO', 'NUEVA DIRECCION TECNICA', 'PREPARADOS DOMICILIARIOS',
        'PROGRAMA FARMACIA VECINA', 'REINICIO DE ACTIVIDADES', 'NO COMERCIALIZACION DE DERIVADOS DE CANNABIS', 'RENUNCIA A DIRECCION TECNICA',
        'RENUNCIA ASISTENCIA TECNICA', 'REORGANIZACION SIMPLE', 'VACACIONES', 'NO MANEJO DE PSICOTROPICOS SUJETOS A BALANCE',
        'EXCEPTUACION AL OBSERVATORIO DE PRECIOS', 'NO COMERCIALIZACION A DOMICILIO', 'MANEJO DE PRODUCTOS REFRIGERADOS'
    ],
    'SOLICITUD': [
        'CERTIFICADO DE BPOF', 'EXONERACION AL OBSERVATORIO DE PRECIOS', 'ACTUALIZACION DE DATOS', 'ACTUALIZACION DE PROTOCOLO - CANNABIS',
        'COMUNICA NO TENER VINCULO CON LA ENTIDAD', 'CONSTANCIA', 'CONSTANCIA DE FUNCIONAMIENTO', 'CONSULTA TECNICA DE EXPENDIO',
        'COPIA CERTIFICADO', 'COPIA DE OFICIO', 'COPIA RESOLUCION', 'DECLARACION JUARADA', 'DENUNCIA',
        'DOCUMENTO DE TRANSPARENCIA: CARGO DE RENUNCIA DEL DIRECTOR TECNICO', 'INFORMACION DE DT', 'LIBRO DE RECLAMACIONES VIRTUAL',
        'LICENCIA DEL DIRECTOR TECNICO', 'LISTA EEFF CERTIFICADOS CON BPOF', 'OBSERVATORIO DE PRECIOS', 'PRORROGA DE ACTUALIZACION DE CERT.',
        'RECLAMO', 'RECONSIDERACION', 'RECONSIDERACION AL EXPEDIENTE TUPA', 'RECTIFICACION DATOS DT',
        'RECTIFICACION DE REGISTRO DE INFORMACION EN SI-DIGEMID', 'RECTIFICACION DE RESOLUCION', 'RECTIFICACION R.A. / CERT.',
        'REGISTRO EN EL LISTADO DE EE.FF. CANNABIS', 'REPROGRAMACION DE INSPECCION', 'RETIRO POR FALLECIMIENTO', 'REUNION TECNICA',
        'SUPLANTACION DE IDENTIDAD', 'LISTA DE ESTABLECIMIENTOS FARMACEUTICOS', 'PRORROGA DE EXPEDIENTE', 'OTROS PROCEDIMIENTOS COMUNICACIÓNES',
        'CONSULTA TECNICA', 'DESISTIMIENTO DE FUNCIONAMIENTO', 'REQUISITOS FUNCIONAMIENTO', 'COPIA INFORME'
    ]
};

// Lista completa de tipos de solicitud (únicos)
const fullTipoList = [
    'FUNCIONAMIENTO', 'TRASLADO', 'AMPLIACION DE AREAS', 'MODIFICACION DE AREAS', 'CERTIFICACION DE BPOF', 'RENOVACION DE CERTIFICACION BPOF',
    'COMERCIALIZACION DE DERIVADOS DE CANNABIS', 'CAMBIO DE HOJA EN EL EXP ASF', 'CAMBIO QF. POR COVID', 'DECLARACION JURADA',
    'REMPLAZO DE FORMATO', 'AREA DE PREPARADOS FARMACEUTICOS', 'ASISTENCIA TECNICA', 'AUTORIZACION OFICINA ESP.',
    'CAMBIO DENOMINACION A BOTICA ESPECIALIZADA', 'CAMBIO DT EN FUNCIONAMIENTO', 'CIERRE DEFINITIVO', 'CIERRE TEMPORAL',
    'COMERCIALIZACION A DOMICILIO', 'COMERCIALIZACION DE PRODUCTOS CONTROLADOS: ESTUPEFACIENTES',
    'COMERCIALIZACION DE PRODUCTOS CONTROLADOS: PSICOT y ESTUPEFAC', 'COMERCIALIZACION DE PRODUCTOS CONTROLADOS: PSICOTROPICOS',
    'CROQUIS MODIFICACION DE AREAS', 'DISPENSACION DE F. MAGISTRALES', 'DISPENSACION DE PREP. FAR. MAGISTRALES Y OFICINALES',
    'DISPENSACION DE PREPARADOS FARMACEUTICOS  TERCERIZADOS', 'DISPENSACION DE PREPARADOS FARMACEUTICOS OFICINALES',
    'ELABORACION DE PREP. FAR. MAGISTRALES Y OFICINALES', 'ELABORACION DE PREP. FAR. MAGISTRALES, OFICINALES Y HOMEOPATICOS',
    'ELABORACION DE PREPARADOS FARMACEUTICOS MAGISTRALES', 'ELABORACION DE PREPARADOS FARMACEUTICOS OFICINALES',
    'ELABORACION DE PREPARADOS FARMACEUTICOS HOMEOPATICOS', 'FUSION DE SOCIEDADES', 'MANEJA PSICOTROPICOS DE LA LISTA IIA-IB-IIC',
    'MANEJA PSICOTROPICOS LISTA IV  A', 'MANEJA PSICOTROPICOS LISTA IV B', 'MANEJO DE ESTUPEFACIENTES DERIVADOS DE CANNABIS',
    'MODIFICACION DE CLASE', 'MODIFICACION DE DIRECCION', 'MODIFICACION DE HORARIO DE FUNCIONAMIENTO', 'MODIFICACION DE HORARIO DEL DT',
    'MODIFICACION DE HORARIO DEL Q.F. ASIS', 'MODIFICACION DE LA INFORMACION DECLARADA', 'MODIFICACION DE NOMBRE COMERCIAL',
    'MODIFICACION DE RAZON SOCIAL', 'MODIFICACION DE REPRESENTANTE LEGAL', 'MODIFICACION DIRECCION FISCAL',
    'NO COMERCIALIZA ESPECIALIDADES FARMACEUTICAS Y PRODUCTOS BIOLOGICOS', 'NO COMERCIALIZACION DE PRODUCTOS CONTROLADOS: ESTUPEFACIENTES',
    'NO COMERCIALIZACION DE PRODUCTOS CONTROLADOS: PSICOT y ESTUPEFAC', 'NO COMERCIALIZACION DE PRODUCTOS CONTROLADOS: PSICOTROPICOS',
    'NO MANEJA PSICOTROPICOS LISTA IV B', 'NO MANEJO DE ESPECIALIDAD FARMACEUTICA', 'NO MANEJO PSICOTROPICOS LISTA IVB',
    'NO COMERCIALIZACION A DOMICILIO', 'NUEVA DIRECCION TECNICA', 'PREPARADOS DOMICILIARIOS', 'PROGRAMA FARMACIA VECINA',
    'REINICIO DE ACTIVIDADES', 'NO COMERCIALIZACION DE DERIVADOS DE CANNABIS', 'RENUNCIA A DIRECCION TECNICA',
    'RENUNCIA ASISTENCIA TECNICA', 'REORGANIZACION SIMPLE', 'VACACIONES', 'NO MANEJO DE PSICOTROPICOS SUJETOS A BALANCE',
    'EXCEPTUACION AL OBSERVATORIO DE PRECIOS', 'CERTIFICADO DE BPOF', 'EXONERACION AL OBSERVATORIO DE PRECIOS',
    'ACTUALIZACION DE DATOS', 'ACTUALIZACION DE PROTOCOLO - CANNABIS', 'COMUNICA NO TENER VINCULO CON LA ENTIDAD', 'CONSTANCIA',
    'CONSTANCIA DE FUNCIONAMIENTO', 'CONSULTA TECNICA DE EXPENDIO', 'COPIA CERTIFICADO', 'COPIA DE OFICIO', 'COPIA RESOLUCION',
    'DECLARACION JUARADA', 'DENUNCIA', 'DOCUMENTO DE TRANSPARENCIA: CARGO DE RENUNCIA DEL DIRECTOR TECNICO', 'INFORMACION DE DT',
    'LIBRO DE RECLAMACIONES VIRTUAL', 'LICENCIA DEL DIRECTOR TECNICO', 'LISTA EEFF CERTIFICADOS CON BPOF', 'OBSERVATORIO DE PRECIOS',
    'PRORROGA DE ACTUALIZACION DE CERT.', 'RECLAMO', 'RECONSIDERACION', 'RECONSIDERACION AL EXPEDIENTE TUPA', 'RECTIFICACION DATOS DT',
    'RECTIFICACION DE REGISTRO DE INFORMACION EN SI-DIGEMID', 'RECTIFICACION DE RESOLUCION', 'RECTIFICACION R.A. / CERT.',
    'REGISTRO EN EL LISTADO DE EE.FF. CANNABIS', 'REPROGRAMACION DE INSPECCION', 'RETIRO POR FALLECIMIENTO', 'REUNION TECNICA',
    'SUPLANTACION DE IDENTIDAD', 'LISTA DE ESTABLECIMIENTOS FARMACEUTICOS', 'PRORROGA DE EXPEDIENTE', 'ADJUNTAR AL EXPEDIENTE',
    'OTROS PROCEDIMIENTOS TUPA', 'OTROS PROCEDIMIENTOS COMUNICACIÓNES', 'CANCELACIÓN DE LICENCIA DE CANNABIS', 'CONSULTA TECNICA',
    'DESISTIMIENTO DE FUNCIONAMIENTO', 'REQUISITOS FUNCIONAMIENTO', 'COPIA INFORME', 'MANEJO DE PRODUCTOS REFRIGERADOS'
].sort();

const DatosTramite = ({ data, onChange, onDateChange, onEEFFChange, eeffLoading }) => {
    const formatoOptions = useMemo(() => [
        'A', 'A-1', 'A-2', 'A-3', 'ANEXO', 'AUTOMATICO', 'CARTA', 'COMUNICACIÓN', 'CONSULTA', 'DESCARGO',
        'DESISTIMIENTO', 'DESISTIR COMUNI', 'LC', 'NOTIFICACIÓN', 'REITERATIVO', 'RESPUESTA', 'SOLICITUD', 'SUBSANACION'
    ], []);

    const tipoSolicitudOptions = useMemo(() => {
        if (!data.formato || !formatoToTipos[data.formato]) return fullTipoList;
        return formatoToTipos[data.formato];
    }, [data.formato]);

    return (
        <div className="form-section">
            <div className="form-grid">
                <div className="form-col-4">
                    <FormInput id="solicitudExterna" label="Cód. Solicitud Externa" value={data.solicitudExterna || ''} onChange={onChange} />
                </div>
                <div className="form-col-4">
                    <FormInput id="numeroExpediente" label="N° Expediente" value={data.numeroExpediente || ''} onChange={onChange} required />
                </div>
                <div className="form-col-4">
                    <FormDatePicker id="fechaExpediente" label="" selected={data.fechaExpediente} onChange={onDateChange} required />
                </div>
                <div className="form-col-4">
                    <FormInput id="mes" label="Mes" value={data.mes || ''} disabled />
                </div>
                <div className="form-col-4">
                    <FormInput 
                        id="codigoEEFF" 
                        label="Código EEFF" 
                        value={data.codigoEEFF || ''} 
                        onChange={onEEFFChange}
                        loading={eeffLoading}
                    />
                </div>
                <div className="form-col-4">
                    <FormSelectSearchable id="formato" label="Formato" options={formatoOptions} value={data.formato || ''} onChange={onChange} required />
                </div>
                <div className="form-col-12">
                    <FormSelectSearchable id="tipoSolicitud" label="Tipo de Solicitud" options={tipoSolicitudOptions} value={data.tipoSolicitud || ''} onChange={onChange} required />
                </div>
            </div>
        </div>
    );
};

const DatosEstablecimiento = ({ data, onChange }) => {
    const claseOptions = useMemo(() => [
        'BOTICA', 'FARMACIA', 'FARES', 'ALMACEN ESPECIALIZADO', 'BOTIQUIN'
    ], []);
    const distritoOptions = useMemo(() => [
        'ANCÓN', 'ATE', 'BARRANCO', 'CARABAYLLO', 'CERCADO DE LIMA', 'CHACLACAYO', 'CHAVIN', 'CHORRILLOS', 'CIENEGUILLA',
        'COMAS', 'CUSCO', 'INDEPENDENCIA', 'JESÚS MARÍA', 'LA MOLINA', 'LA VICTORIA', 'LIMA', 'LINCÁN', 'LOS OLIVOS',
        'LURIGANCHO', 'LURÍN', 'MAGDALENA DEL MAR', 'MIRAFLORES', 'PACHACAMAC', 'PUCUSANA', 'PUEBLO LIBRE',
        'PUNTA HERMOSA', 'PUNTA NEGRA', 'RIMAC', 'SAN BORJA', 'SAN ISIDRO', 'SAN JUAN DE LURIGANCHO',
        'SAN JUAN DE MIRAFLORES', 'SAN LUIS', 'SAN MARTÍN DE PORRES', 'SAN MIGUEL', 'SANTA ANITA',
        'SANTA MARÍA DEL MAR', 'SANTA ROSA', 'SANTIAGO DE SURCO', 'SANTO DOMINGO DE LOS MILAGROS',
        'SURCO', 'SURQUILLO', 'VILLA EL SALVADOR', 'VILLA MARÍA DEL TRIUNFO'
    ].sort(), []);

    // Inicializar datos de horario si no existen
    const [horarioFuncionamiento, setHorarioFuncionamiento] = useState(() => {
        if (data.horarioFuncionamientoData) {
            return data.horarioFuncionamientoData;
        }
        
        // Si hay datos de texto antiguos, intentar convertirlos
        if (data.diasFuncionamiento && data.horasFuncionamiento) {
            const days = {};
            const timeSlots = {};
            
            // Parse days
            const dayWords = data.diasFuncionamiento.toUpperCase().split(/\s+/).filter(word => dayOrder.includes(word));
            dayWords.forEach(day => {
                days[day] = true;
                timeSlots[day] = [{ start: '08:00', end: '18:00' }];
            });
            
            // Parse hours
            const hourParts = data.horasFuncionamiento.split(/Y|;/).map(p => p.trim().toUpperCase());
            hourParts.forEach(part => {
                const match = part.match(/(\d{2}:\d{2})\s*A\s*(\d{2}:\d{2})/i);
                if (match) {
                    dayWords.forEach(day => {
                        timeSlots[day] = [{ start: match[1], end: match[2] }];
                    });
                }
            });
            
            return { days, timeSlots };
        }
        
        // Valores por defecto
        const defaultDays = {};
        const defaultTimeSlots = {};
        dayOrder.forEach(day => {
            defaultDays[day] = false;
            defaultTimeSlots[day] = [];
        });
        
        return { days: defaultDays, timeSlots: defaultTimeSlots };
    });

    const handleHorarioChange = (e) => {
        setHorarioFuncionamiento(e.target.value);
        onChange(e);
    };

    return (
        <div className="form-section">
            <div className="form-grid">
                <div className="form-col-5">
                    <FormInput id="nombreComercial" label="Nombre Comercial" value={data.nombreComercial || ''} onChange={onChange} required />
                </div>
                <div className="form-col-4">
                    <FormInput id="ruc" label="RUC" value={data.ruc || ''} onChange={onChange} required />
                </div>
                <div className="form-col-3">
                    <FormSelectSearchable id="clase" label="Clase" options={claseOptions} value={data.clase || ''} onChange={onChange} required />
                </div>
                <div className="form-col-12">
                    <FormInput id="direccionEstablecimiento" label="Dirección del Establecimiento" value={data.direccionEstablecimiento || ''} onChange={onChange} required />
                </div>
                <div className="form-col-12">
                    <FormSelectSearchable id="distrito" label="Distrito" options={distritoOptions} value={data.distrito || ''} onChange={onChange} required />
                </div>
                <h5 className="form-section-subtitle">Horario de Funcionamiento EEFF</h5>
                <div className="form-col-12">
                    <ScheduleInput 
                        id="horarioFuncionamientoData" 
                        label="Horario de Funcionamiento" 
                        scheduleData={horarioFuncionamiento}
                        onChange={handleHorarioChange}
                        required
                    />
                </div>
            </div>
            <h4 className="form-section-title">Representante Legal</h4>
            <div className="form-grid">
                <div className="form-col-7">
                    <FormInput id="nombreRepresentante" label="Nombre Representante Legal" value={data.nombreRepresentante || ''} onChange={onChange} />
                </div>
                <div className="form-col-5">
                    <FormInput id="dniRepresentante" label="DNI Representante Legal" value={data.dniRepresentante || ''} onChange={onChange} />
                </div>
            </div>
            <h4 className="form-section-title">Contacto y Dirección Fiscal</h4>
            <div className="form-grid">
                <div className="form-col-12">
                    <FormInput id="direccionFiscal" label="Dirección Fiscal" value={data.direccionFiscal || ''} onChange={onChange} />
                </div>
                <div className="form-col-7">
                    <FormInput id="correoEEFF" label="Correo Electrónico EEFF" type="email" value={data.correoEEFF || ''} onChange={onChange} />
                </div>
                <div className="form-col-5">
                    <FormInput id="telefonoEEFF" label="Teléfono EEFF" value={data.telefonoEEFF || ''} onChange={onChange} />
                </div>
            </div>
        </div>
    );
};

const DatosTecnicos = ({ data, onChange }) => {
    const tipoDocOptions = useMemo(() => ['DNI', 'CARNET DE EXTRANJERIA', 'PASAPORTE'], []);

    // Inicializar datos de horario del DT si no existen
    const [horarioDT, setHorarioDT] = useState(() => {
        if (data.horarioDTData) {
            return data.horarioDTData;
        }
        
        // Si hay datos de texto antiguos, intentar convertirlos
        if (data.diasLaborDT && data.horasLaborDT) {
            const days = {};
            const timeSlots = {};
            
            // Parse days
            const dayWords = data.diasLaborDT.toUpperCase().split(/\s+/).filter(word => dayOrder.includes(word));
            dayWords.forEach(day => {
                days[day] = true;
                timeSlots[day] = [{ start: '08:00', end: '18:00' }];
            });
            
            // Parse hours
            const hourParts = data.horasLaborDT.split(/Y|;/).map(p => p.trim().toUpperCase());
            hourParts.forEach(part => {
                const match = part.match(/(\d{2}:\d{2})\s*A\s*(\d{2}:\d{2})/i);
                if (match) {
                    dayWords.forEach(day => {
                        timeSlots[day] = [{ start: match[1], end: match[2] }];
                    });
                }
            });
            
            return { days, timeSlots };
        }
        
        // Valores por defecto
        const defaultDays = {};
        const defaultTimeSlots = {};
        dayOrder.forEach(day => {
            defaultDays[day] = false;
            defaultTimeSlots[day] = [];
        });
        
        return { days: defaultDays, timeSlots: defaultTimeSlots };
    });

    // Inicializar datos de horario del Asistente si no existen
    const [horarioAsistente, setHorarioAsistente] = useState(() => {
        if (data.horarioAsistenteData) {
            return data.horarioAsistenteData;
        }
        
        // Si hay datos de texto antiguos, intentar convertirlos
        if (data.diasLaborAsistente && data.horasLaborAsistente) {
            const days = {};
            const timeSlots = {};
            
            // Parse days
            const dayWords = data.diasLaborAsistente.toUpperCase().split(/\s+/).filter(word => dayOrder.includes(word));
            dayWords.forEach(day => {
                days[day] = true;
                timeSlots[day] = [{ start: '08:00', end: '18:00' }];
            });
            
            // Parse hours
            const hourParts = data.horasLaborAsistente.split(/Y|;/).map(p => p.trim().toUpperCase());
            hourParts.forEach(part => {
                const match = part.match(/(\d{2}:\d{2})\s*A\s*(\d{2}:\d{2})/i);
                if (match) {
                    dayWords.forEach(day => {
                        timeSlots[day] = [{ start: match[1], end: match[2] }];
                    });
                }
            });
            
            return { days, timeSlots };
        }
        
        // Valores por defecto
        const defaultDays = {};
        const defaultTimeSlots = {};
        dayOrder.forEach(day => {
            defaultDays[day] = false;
            defaultTimeSlots[day] = [];
        });
        
        return { days: defaultDays, timeSlots: defaultTimeSlots };
    });

    const handleHorarioDTChange = (e) => {
        setHorarioDT(e.target.value);
        onChange(e);
    };

    const handleHorarioAsistenteChange = (e) => {
        setHorarioAsistente(e.target.value);
        onChange(e);
    };

    return (
        <div className="form-section">
            <h4 className="form-section-title">Director Técnico (DT)</h4>
            <div className="form-grid">
                <div className="form-col-7">
                    <FormInput id="nombreDirectorTecnico" label="Nombre del Director Técnico" value={data.nombreDirectorTecnico || ''} onChange={onChange} required />
                </div>
                <div className="form-col-5">
                    <FormInput id="cqfpDirector" label="C.Q.F.P. del DT" value={data.cqfpDirector || ''} onChange={onChange} required />
                </div>
                <div className="form-col-4">
                    <FormSelectSearchable id="tipoDocDT" label="Tipo Doc. DT" options={tipoDocOptions} value={data.tipoDocDT || ''} onChange={onChange} />
                </div>
                <div className="form-col-4">
                    <FormInput id="numDocDT" label="N° Documento DT" value={data.numDocDT || ''} onChange={onChange} />
                </div>
                <div className="form-col-4">
                    <FormInput id="telefonoDirector" label="Teléfono del DT" value={data.telefonoDirector || ''} onChange={onChange} />
                </div>
                <div className="form-col-12">
                    <FormInput id="correoDirector" label="Correo del Director Técnico" type="email" value={data.correoDirector || ''} onChange={onChange} />
                </div>
                <h5 className="form-section-subtitle">Horario del Director Técnico</h5>
                <div className="form-col-12">
                    <ScheduleInput 
                        id="horarioDTData" 
                        label="Horario del Director Técnico" 
                        scheduleData={horarioDT}
                        onChange={handleHorarioDTChange}
                        required
                    />
                </div>
            </div>
            <h4 className="form-section-title">Químico Farmacéutico Asistente (Opcional)</h4>
            <div className="form-grid">
                <div className="form-col-7">
                    <FormInput id="nombreQuimicoAsistente" label="Nombre del Q.F. Asistente" value={data.nombreQuimicoAsistente || ''} onChange={onChange} />
                </div>
                <div className="form-col-5">
                    <FormInput id="cqfpAsistente" label="C.Q.F.P. del Asistente" value={data.cqfpAsistente || ''} onChange={onChange} />
                </div>
                <div className="form-col-4">
                    <FormSelectSearchable id="tipoDocAsistente" label="Tipo Doc. Asistente" options={tipoDocOptions} value={data.tipoDocAsistente || ''} onChange={onChange} />
                </div>
                <div className="form-col-4">
                    <FormInput id="numDocAsistente" label="N° Documento Asistente" value={data.numDocAsistente || ''} onChange={onChange} />
                </div>
                <h5 className="form-section-subtitle">Horario del Asistente</h5>
                <div className="form-col-12">
                    <ScheduleInput 
                        id="horarioAsistenteData" 
                        label="Horario del Asistente" 
                        scheduleData={horarioAsistente}
                        onChange={handleHorarioAsistenteChange}
                    />
                </div>
            </div>
        </div>
    );
};

const DatosDeclaraciones = ({ data, onChange, isEditMode }) => {
    const quimicoEvaluadorOptions = useMemo(() => ['POR ASIGNAR', 'KZAPATA', 'JCOLQUEHUANCA', 'MNAUPARI', 'KMARTINEZ', 'JVELASCO', 'OMELENDREZ', 'MGARAY'], []);
    const estadoTramiteOptions = useMemo(() => ['EN PROCESO', 'AUTORIZADO', 'DENEGADO', 'PROGRAMACION', 'DENEGADO DOC', 'OBSERVADO', 'ABANDONO', 'DESISTIMIENTO', 'PROCEDE', 'NO PROCEDE'], []);

    return (
        <div className="form-section">
            <h4 className="form-section-title">Declaración de Actividades</h4>
            <div className="form-grid-checkboxes">
                <FormCheckbox id="manejoPsicotropicos" label="Manejo de Psicotrópicos" checked={!!data.manejoPsicotropicos} onChange={onChange} />
                <FormCheckbox id="manejoEstupefacientes" label="Manejo de Estupefacientes" checked={!!data.manejoEstupefacientes} onChange={onChange} />
                <FormCheckbox id="manejoIVB" label="Manejo de IVB" checked={!!data.manejoIVB} onChange={onChange} />
                <FormCheckbox id="comercializacionDomicilio" label="Comercialización a Domicilio" checked={!!data.comercializacionDomicilio} onChange={onChange} />
                <FormCheckbox id="manejoPreparados" label="Manejo de Preparados" checked={!!data.manejoPreparados} onChange={onChange} />
                <FormCheckbox id="dispensacion" label="Dispensación" checked={!!data.dispensacion} onChange={onChange} />
            </div>

            <h4 className="form-section-title">Información de Pago</h4>
            <div className="form-grid">
                <div className="form-col-6">
                    <FormInput id="pago" label="Pago (S/.)" type="number" value={data.pago || ''} onChange={onChange} />
                </div>
                <div className="form-col-6">
                    <FormInput id="numeroFactura" label="Número de Factura" value={data.numeroFactura || ''} onChange={onChange} />
                </div>
            </div>

            {isEditMode && (
                <>
                    <h4 className="form-section-title">Evaluación y Registro Interno</h4>
                    <div className="form-grid">
                        <div className="form-col-6">
                            <FormSelectSearchable 
                                id="quimicoEvaluador" 
                                label="Q.F. Evaluador" 
                                options={quimicoEvaluadorOptions} 
                                value={data.quimicoEvaluador || 'POR ASIGNAR'} 
                                onChange={onChange} 
                            />
                        </div>
                        <div className="form-col-6">
                            <FormSelectSearchable id="estadoTramite" label="Estado del Trámite" options={estadoTramiteOptions} value={data.estadoTramite || 'EN PROCESO'} onChange={onChange} />
                        </div>
                        <div className="form-col-12">
                            <FormTextarea id="observaciones" label="Observaciones" value={data.observaciones || ''} onChange={onChange} />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

const RegistroExpedientes = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [isEditMode, setIsEditMode] = useState(!!id);
    const [loading, setLoading] = useState(false);
    const [eeffLoading, setEEFFLoading] = useState(false);
    const [activeTab, setActiveTab] = useState(0);
    const [formData, setFormData] = useState({
        solicitudExterna: '',
        numeroExpediente: '',
        fechaExpediente: new Date(),
        mes: '',
        codigoEEFF: '',
        formato: '',
        tipoSolicitud: '',
        nombreComercial: '',
        ruc: '',
        clase: '',
        direccionEstablecimiento: '',
        distrito: '',
        // Reemplazamos los campos de texto de horarios con objetos estructurados
        horarioFuncionamientoData: {
            days: {},
            timeSlots: {}
        },
        nombreRepresentante: '',
        dniRepresentante: '',
        direccionFiscal: '',
        correoEEFF: '',
        telefonoEEFF: '',
        nombreDirectorTecnico: '',
        cqfpDirector: '',
        tipoDocDT: '',
        numDocDT: '',
        telefonoDirector: '',
        correoDirector: '',
        horarioDTData: {
            days: {},
            timeSlots: {}
        },
        nombreQuimicoAsistente: '',
        cqfpAsistente: '',
        tipoDocAsistente: '',
        numDocAsistente: '',
        horarioAsistenteData: {
            days: {},
            timeSlots: {}
        },
        manejoPsicotropicos: false,
        manejoEstupefacientes: false,
        manejoIVB: false,
        comercializacionDomicilio: false,
        manejoPreparados: false,
        dispensacion: false,
        pago: '',
        numeroFactura: '',
        quimicoEvaluador: 'POR ASIGNAR',
        estadoTramite: 'EN PROCESO',
        observaciones: '',
        fechaRegistro: format(new Date(), 'dd/MM/yyyy'),
        fechaUltimaActualizacion: '',
        userEmail: ''
    });

    const handleInputChange = useCallback((e) => {
        const { name, value, type, checked } = e.target;
        let finalValue;
        if (type === 'checkbox') {
            finalValue = !!checked;
        } else if (typeof value === 'string') {
            finalValue = value.toUpperCase();
        } else {
            finalValue = value;
        }
        setFormData(prev => ({ ...prev, [name]: finalValue }));
    }, []);

    const handleDateChange = useCallback((fakeEvent) => {
        handleInputChange(fakeEvent);
    }, [handleInputChange]);

    const loadRecord = useCallback(async (recordId) => {
        setLoading(true);
        try {
            const response = await fetch(`${API_URL}?type=expedientes&id=${encodeURIComponent(recordId)}`);
            if (!response.ok) {
                throw new Error(`Error al obtener los datos: ${response.statusText}`);
            }
            const result = await response.json();
            if (result.success && result.data) {
                const record = result.data;
                const fecha = parse(record.fechaExpediente, 'dd/MM/yyyy', new Date());
                const boolFields = {
                    manejoPsicotropicos: record.manejoPsicotropicos === 'SI',
                    manejoEstupefacientes: record.manejoEstupefacientes === 'SI',
                    manejoIVB: record.manejoIVB === 'SI',
                    comercializacionDomicilio: record.comercializacionDomicilio === 'SI',
                    manejoPreparados: record.manejoPreparados === 'SI',
                    dispensacion: record.dispensacion === 'SI',
                };
                
                // Convertir datos de horarios antiguos si existen
                let horarioFuncionamientoData = { days: {}, timeSlots: {} };
                if (record.diasFuncionamiento && record.horasFuncionamiento) {
                    const days = {};
                    const timeSlots = {};
                    
                    // Parse days
                    const dayWords = record.diasFuncionamiento.toUpperCase().split(/\s+/).filter(word => dayOrder.includes(word));
                    dayWords.forEach(day => {
                        days[day] = true;
                        timeSlots[day] = [{ start: '08:00', end: '18:00' }];
                    });
                    
                    // Parse hours
                    const hourParts = record.horasFuncionamiento.split(/Y|;/).map(p => p.trim().toUpperCase());
                    hourParts.forEach(part => {
                        const match = part.match(/(\d{2}:\d{2})\s*A\s*(\d{2}:\d{2})/i);
                        if (match) {
                            dayWords.forEach(day => {
                                timeSlots[day] = [{ start: match[1], end: match[2] }];
                            });
                        }
                    });
                    
                    horarioFuncionamientoData = { days, timeSlots };
                } else if (record.horarioFuncionamientoData) {
                    horarioFuncionamientoData = record.horarioFuncionamientoData;
                }
                
                let horarioDTData = { days: {}, timeSlots: {} };
                if (record.diasLaborDT && record.horasLaborDT) {
                    const days = {};
                    const timeSlots = {};
                    
                    // Parse days
                    const dayWords = record.diasLaborDT.toUpperCase().split(/\s+/).filter(word => dayOrder.includes(word));
                    dayWords.forEach(day => {
                        days[day] = true;
                        timeSlots[day] = [{ start: '08:00', end: '18:00' }];
                    });
                    
                    // Parse hours
                    const hourParts = record.horasLaborDT.split(/Y|;/).map(p => p.trim().toUpperCase());
                    hourParts.forEach(part => {
                        const match = part.match(/(\d{2}:\d{2})\s*A\s*(\d{2}:\d{2})/i);
                        if (match) {
                            dayWords.forEach(day => {
                                timeSlots[day] = [{ start: match[1], end: match[2] }];
                            });
                        }
                    });
                    
                    horarioDTData = { days, timeSlots };
                } else if (record.horarioDTData) {
                    horarioDTData = record.horarioDTData;
                }
                
                let horarioAsistenteData = { days: {}, timeSlots: {} };
                if (record.diasLaborAsistente && record.horasLaborAsistente) {
                    const days = {};
                    const timeSlots = {};
                    
                    // Parse days
                    const dayWords = record.diasLaborAsistente.toUpperCase().split(/\s+/).filter(word => dayOrder.includes(word));
                    dayWords.forEach(day => {
                        days[day] = true;
                        timeSlots[day] = [{ start: '08:00', end: '18:00' }];
                    });
                    
                    // Parse hours
                    const hourParts = record.horasLaborAsistente.split(/Y|;/).map(p => p.trim().toUpperCase());
                    hourParts.forEach(part => {
                        const match = part.match(/(\d{2}:\d{2})\s*A\s*(\d{2}:\d{2})/i);
                        if (match) {
                            dayWords.forEach(day => {
                                timeSlots[day] = [{ start: match[1], end: match[2] }];
                            });
                        }
                    });
                    
                    horarioAsistenteData = { days, timeSlots };
                } else if (record.horarioAsistenteData) {
                    horarioAsistenteData = record.horarioAsistenteData;
                }
                
                setFormData({
                    ...formData,
                    ...record,
                    ...boolFields,
                    fechaExpediente: isValidDate(fecha) ? fecha : new Date(),
                    horarioFuncionamientoData,
                    horarioDTData,
                    horarioAsistenteData,
                });
                toast.success('Datos cargados para edición.');
            } else {
                toast.error(result.message || 'Registro no encontrado.');
                navigate('/admin-expedientes');
            }
        } catch (error) {
            toast.error(`Error al cargar: ${error.message}`);
            navigate('/admin-expedientes');
        } finally {
            setLoading(false);
        }
    }, [navigate, formData]);

    useEffect(() => {
        if (id) {
            loadRecord(id);
        }
    }, [id, loadRecord]);

    const fetchEEFFData = useCallback(async (codigo) => {
        if (!codigo || codigo.length !== 7) return null;
        try {
            const params = new URLSearchParams({ type: 'eeff', cod: codigo });
            const response = await fetch(`${API_URL}?${params.toString()}`);
            const result = await response.json();
            return result.data && result.data.length > 0 ? result.data[0] : null;
        } catch (error) {
            toast.error(`Error al cargar EEFF: ${error.message}`);
            return null;
        }
    }, []);

    const mapEEFFToForm = useCallback((eeffData) => {
        const toUpper = (str) => str ? str.toString().toUpperCase().trim() : '';
        let clase = toUpper(eeffData.clas || eeffData.clase || '');
        clase = clase.replace(/ INTEGRAL| ESPECIALIZADA| MUNICIPAL| DE SALUD| ETC\./g, '');
        if (clase.includes('FARMACIA')) {
            clase = 'FARMACIA';
        } else if (clase.includes('BOTICA')) {
            clase = 'BOTICA';
        } else if (clase.includes('ALMACEN')) {
            clase = 'ALMACEN ESPECIALIZADO';
        } else if (clase.includes('BOTIQUIN')) {
            clase = 'BOTIQUIN';
        } else if (clase.includes('FARES') || clase.includes('ESTABLECIMIENTOS')) {
            clase = 'FARES';
        } else if (!clase && eeffData.nomCom && eeffData.nomCom.toUpperCase().includes('FARMACIA')) {
            clase = 'FARMACIA';
        } else if (!clase && eeffData.nomCom && eeffData.nomCom.toUpperCase().includes('BOTICA')) {
            clase = 'BOTICA';
        }
        let distrito = toUpper(eeffData.dis || eeffData.distrito || '');
        if (!distrito && eeffData.dir) {
            const dirUpper = eeffData.dir.toUpperCase();
            if (dirUpper.includes('LAS ORQUIDEAS') || dirUpper.includes('ORQUIDEAS')) {
                distrito = 'LOS OLIVOS';
            } else {
                const possibleDistricts = ['LOS OLIVOS', 'SAN ISIDRO', 'MIRAFLORES', 'SURCO', 'SAN BORJA', 'SANTIAGO DE SURCO'];
                for (const poss of possibleDistricts) {
                    if (dirUpper.includes(poss)) {
                        distrito = poss;
                        break;
                    }
                }
            }
        }
        
        // Convertir horarios de texto a formato estructurado
        const days = {};
        const timeSlots = {};
        
        // Por defecto, seleccionar todos los días laborables
        dayOrder.forEach(day => {
            days[day] = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES'].includes(day);
            timeSlots[day] = days[day] ? [{ start: '08:00', end: '18:00' }] : [];
        });
        
        // Intentar parsear horarios si existen
        if (eeffData.horFunc) {
            const hourParts = eeffData.horFunc.toUpperCase().split(/Y|;/).map(p => p.trim());
            hourParts.forEach(part => {
                const match = part.match(/(\d{2}:\d{2})\s*A\s*(\d{2}:\d{2})/i);
                if (match) {
                    dayOrder.forEach(day => {
                        if (days[day]) {
                            timeSlots[day] = [{ start: match[1], end: match[2] }];
                        }
                    });
                }
            });
        }
        
        if (eeffData.dtHor) {
            const dtHourParts = eeffData.dtHor.toUpperCase().split(/Y|;/).map(p => p.trim());
            dtHourParts.forEach(part => {
                const match = part.match(/(\d{2}:\d{2})\s*A\s*(\d{2}:\d{2})/i);
                if (match) {
                    dayOrder.forEach(day => {
                        if (days[day]) {
                            timeSlots[day] = [{ start: match[1], end: match[2] }];
                        }
                    });
                }
            });
        }
        
        return {
            codigoEEFF: toUpper(eeffData.cod || ''),
            nombreComercial: toUpper(eeffData.nomCom || ''),
            ruc: eeffData.ruc || '',
            clase: clase,
            direccionEstablecimiento: toUpper(eeffData.dir || ''),
            distrito: distrito,
            horarioFuncionamientoData: { days, timeSlots },
            correoEEFF: eeffData.email || '',
            telefonoEEFF: eeffData.tlf1 || '',
            nombreDirectorTecnico: toUpper(eeffData.dt || ''),
            nombreRepresentante: toUpper(eeffData.repLeg || ''),
            horarioDTData: { days, timeSlots },
        };
    }, []);

    useEffect(() => {
        if (isValidDate(formData.fechaExpediente)) {
            const monthName = formData.fechaExpediente.toLocaleString('es-ES', { month: 'long' });
            const capitalizedMonth = monthName.charAt(0).toUpperCase() + monthName.slice(1);
            setFormData(prev => ({ ...prev, mes: capitalizedMonth.toUpperCase() }));
        }
    }, [formData.fechaExpediente]);

    const handleEEFFChange = useCallback(async (e) => {
        const { name, value } = e.target;
        const upperValue = value.toUpperCase();
        setFormData(prev => ({ ...prev, [name]: upperValue }));
        if (upperValue.length === 7) {
            setEEFFLoading(true);
            const eeffData = await fetchEEFFData(upperValue);
            if (eeffData) {
                const mappedData = mapEEFFToForm(eeffData);
                setFormData(prev => ({ ...prev, ...mappedData }));
                toast.success('Datos de EEFF cargados automáticamente (incluyendo horarios y días). Puedes editar.');
            } else {
                toast.warn('No se encontraron datos para este código EEFF. Continúa registrando manualmente.');
            }
            setEEFFLoading(false);
        }
    }, [fetchEEFFData, mapEEFFToForm]);

    const validateForm = useCallback(() => {
        const requiredFields = [
            'numeroExpediente', 'formato', 'tipoSolicitud', 'nombreComercial', 
            'ruc', 'clase', 'direccionEstablecimiento', 'distrito', 
            'nombreDirectorTecnico', 'cqfpDirector'
        ];
        for (const field of requiredFields) {
            if (!formData[field] || formData[field].trim() === '') {
                toast.warn(`El campo "${field.replace(/([A-Z])/g, ' $1')}" es requerido.`);
                return false;
            }
        }
        
        // Validar horarios usando el nuevo formato
        if (!validateScheduleData(formData.horarioFuncionamientoData, 'EEFF: ')) return false;
        if (!validateScheduleData(formData.horarioDTData, 'DT: ')) return false;
        
        // Asistente optional
        if (formData.nombreQuimicoAsistente) {
            const hasAsistenteSchedule = Object.values(formData.horarioAsistenteData.days).some(day => day);
            if (!hasAsistenteSchedule) {
                toast.warn('Si especifica Asistente, complete sus días y horarios.');
                return false;
            }
            if (!validateScheduleData(formData.horarioAsistenteData, 'Asistente: ')) return false;
        }
        
        if (formData.ruc && !/^\d{11}$/.test(formData.ruc)) {
            toast.warn('El RUC debe tener 11 dígitos.');
            return false;
        }
        if (formData.correoEEFF && !/\S+@\S+\.\S+/.test(formData.correoEEFF.toLowerCase())) {
            toast.warn('El correo del establecimiento no es válido.');
            return false;
        }
        if (formData.correoDirector && !/\S+@\S+\.\S+/.test(formData.correoDirector.toLowerCase())) {
            toast.warn('El correo del Director Técnico no es válido.');
            return false;
        }
        return true;
    }, [formData]);

    const handleSubmit = useCallback(async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        let formattedFechaExpediente = '';
        try {
            if (isValidDate(formData.fechaExpediente)) {
                formattedFechaExpediente = format(formData.fechaExpediente, 'dd/MM/yyyy');
            } else {
                toast.warn('Fecha de expediente inválida. Por favor, selecciona una fecha válida.');
                setLoading(false);
                return;
            }
        } catch (formatError) {
            toast.error(`Error al formatear fecha: ${formatError.message}`);
            setLoading(false);
            return;
        }

        // Convertir datos de horarios a formato de texto para compatibilidad con la API
        const diasFuncionamiento = Object.entries(formData.horarioFuncionamientoData.days)
            .filter(([_, isSelected]) => isSelected)
            .map(([day]) => day)
            .join(' ');
            
        const horasFuncionamiento = Object.entries(formData.horarioFuncionamientoData.days)
            .filter(([_, isSelected]) => isSelected)
            .map(([day]) => {
                const slots = formData.horarioFuncionamientoData.timeSlots[day] || [];
                return slots.map(slot => `${slot.start} A ${slot.end}`).join(' Y ');
            })
            .join(' Y ');
            
        const diasLaborDT = Object.entries(formData.horarioDTData.days)
            .filter(([_, isSelected]) => isSelected)
            .map(([day]) => day)
            .join(' ');
            
        const horasLaborDT = Object.entries(formData.horarioDTData.days)
            .filter(([_, isSelected]) => isSelected)
            .map(([day]) => {
                const slots = formData.horarioDTData.timeSlots[day] || [];
                return slots.map(slot => `${slot.start} A ${slot.end}`).join(' Y ');
            })
            .join(' Y ');
            
        let diasLaborAsistente = '';
        let horasLaborAsistente = '';
        
        if (formData.nombreQuimicoAsistente) {
            diasLaborAsistente = Object.entries(formData.horarioAsistenteData.days)
                .filter(([_, isSelected]) => isSelected)
                .map(([day]) => day)
                .join(' ');
                
            horasLaborAsistente = Object.entries(formData.horarioAsistenteData.days)
                .filter(([_, isSelected]) => isSelected)
                .map(([day]) => {
                    const slots = formData.horarioAsistenteData.timeSlots[day] || [];
                    return slots.map(slot => `${slot.start} A ${slot.end}`).join(' Y ');
                })
                .join(' Y ');
        }

        const dataToSubmit = {
            ...formData,
            quimicoEvaluador: formData.quimicoEvaluador || 'POR ASIGNAR',
            estadoTramite: formData.estadoTramite || 'EN PROCESO',
            fechaExpediente: formattedFechaExpediente,
            fechaRegistro: format(new Date(), 'dd/MM/yyyy'),
            fechaUltimaActualizacion: format(new Date(), 'dd/MM/yyyy'),
            // Incluir tanto el formato estructurado como el de texto para compatibilidad
            diasFuncionamiento,
            horasFuncionamiento,
            diasLaborDT,
            horasLaborDT,
            diasLaborAsistente,
            horasLaborAsistente,
        };

        try {
            const formDataPost = new FormData();
            formDataPost.append('action', isEditMode ? 'update' : 'save');
            formDataPost.append('type', 'expedientes');
            formDataPost.append('data', JSON.stringify(dataToSubmit));
            if (isEditMode) {
                formDataPost.append('id', id);
            }

            const response = await fetch(API_URL, {
                method: 'POST',
                body: formDataPost
            });

            const result = await response.json();

            if (result.success) {
                Swal.fire({
                    icon: 'success',
                    title: '¡Guardado!',
                    text: result.message,
                    timer: 2000,
                    showConfirmButton: false
                });
                resetForm();
                setTimeout(() => {
                    navigate('/admin-expedientes');
                }, 2000);
            } else {
                throw new Error(result.message || 'Error desconocido de la API');
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Error al Guardar',
                text: `No se pudo guardar el registro: ${error.message}`,
            });
        } finally {
            setLoading(false);
        }
    }, [formData, validateForm, isEditMode, id, navigate]);

    const resetForm = useCallback(() => {
        const now = new Date();
        const defaultDays = {};
        const defaultTimeSlots = {};
        dayOrder.forEach(day => {
            defaultDays[day] = false;
            defaultTimeSlots[day] = [];
        });
        
        setFormData({
            solicitudExterna: '',
            numeroExpediente: '',
            fechaExpediente: now,
            mes: '',
            codigoEEFF: '',
            formato: '',
            tipoSolicitud: '',
            nombreComercial: '',
            ruc: '',
            clase: '',
            direccionEstablecimiento: '',
            distrito: '',
            horarioFuncionamientoData: { days: defaultDays, timeSlots: defaultTimeSlots },
            nombreRepresentante: '',
            dniRepresentante: '',
            direccionFiscal: '',
            correoEEFF: '',
            telefonoEEFF: '',
            nombreDirectorTecnico: '',
            cqfpDirector: '',
            tipoDocDT: '',
            numDocDT: '',
            telefonoDirector: '',
            correoDirector: '',
            horarioDTData: { days: defaultDays, timeSlots: defaultTimeSlots },
            nombreQuimicoAsistente: '',
            cqfpAsistente: '',
            tipoDocAsistente: '',
            numDocAsistente: '',
            horarioAsistenteData: { days: defaultDays, timeSlots: defaultTimeSlots },
            manejoPsicotropicos: false,
            manejoEstupefacientes: false,
            manejoIVB: false,
            comercializacionDomicilio: false,
            manejoPreparados: false,
            dispensacion: false,
            pago: '',
            numeroFactura: '',
            quimicoEvaluador: 'POR ASIGNAR',
            estadoTramite: 'EN PROCESO',
            observaciones: '',
            fechaRegistro: format(now, 'dd/MM/yyyy'),
            fechaUltimaActualizacion: '',
            userEmail: ''
        });
        setActiveTab(0);
    }, []);

    const totalTabs = 4;
    const progress = useMemo(() => ((activeTab + 1) / totalTabs) * 100, [activeTab]);

    const renderContent = useMemo(() => (
        <div>
            <div style={{ display: activeTab === 0 ? 'block' : 'none' }}>
                <DatosTramite data={formData} onChange={handleInputChange} onDateChange={handleDateChange} onEEFFChange={handleEEFFChange} eeffLoading={eeffLoading} />
            </div>
            <div style={{ display: activeTab === 1 ? 'block' : 'none' }}>
                <DatosEstablecimiento data={formData} onChange={handleInputChange} />
            </div>
            <div style={{ display: activeTab === 2 ? 'block' : 'none' }}>
                <DatosTecnicos data={formData} onChange={handleInputChange} />
            </div>
            <div style={{ display: activeTab === 3 ? 'block' : 'none' }}>
                <DatosDeclaraciones data={formData} onChange={handleInputChange} isEditMode={isEditMode} />
            </div>
        </div>
    ), [activeTab, formData, handleInputChange, handleDateChange, handleEEFFChange, eeffLoading, isEditMode]);

    const title = useMemo(() => isEditMode ? `Editando Expediente ${id}` : 'Registro de Expediente', [isEditMode, id]);

    return (
        <div className="form-container">
            <ToastContainer position="bottom-right" autoClose={4000} hideProgressBar />
            <div className="form-card modern">
                <div className="form-card-header">
                    <i className="bx bxs-file-plus form-card-icon"></i>
                    <h3 className="form-card-title">{title}</h3>
                </div>
                
                <div className="form-stepper">
                    <NavTab icon="bx bx-folder-open" active={activeTab === 0} onClick={() => setActiveTab(0)}>Trámite</NavTab>
                    <NavTab icon="bx bx-store-alt" active={activeTab === 1} onClick={() => setActiveTab(1)}>Establecimiento</NavTab>
                    <NavTab icon="bx bxs-user-tie" active={activeTab === 2} onClick={() => setActiveTab(2)}>Profesionales</NavTab>
                    <NavTab icon="bx bx-check-square" active={activeTab === 3} onClick={() => setActiveTab(3)}>Admin./Declaración</NavTab>
                </div>
                <div className="progress-bar-container">
                    <div className="progress-bar-fill" style={{ width: `${progress}%` }}></div>
                </div>
                <form className="form-card-body" onSubmit={handleSubmit}>
                    {renderContent}
                    <div className="form-actions">
                        {activeTab > 0 && (
                            <button type="button" className="btn btn-secondary" onClick={() => setActiveTab(activeTab - 1)} disabled={loading}>
                                <i className="bx bx-left-arrow-alt me-2"></i>Anterior
                            </button>
                        )}
                        <div style={{ flex: 1 }}></div>
                        {activeTab < totalTabs - 1 && (
                            <button type="button" className="btn btn-primary" onClick={() => setActiveTab(activeTab + 1)} disabled={loading}>
                                Siguiente<i className="bx bx-right-arrow-alt ms-2"></i>
                            </button>
                        )}
                        {activeTab === totalTabs - 1 && (
                            <button type="submit" className="btn btn-success" disabled={loading}>
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> Guardando...
                                    </>
                                ) : (
                                    <>
                                        <i className="bx bxs-save me-2"></i>{isEditMode ? 'Actualizar Expediente' : 'Guardar Expediente'}
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RegistroExpedientes;