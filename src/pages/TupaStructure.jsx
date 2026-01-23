import React, { useMemo, useRef, useEffect } from 'react';

const TupaStructure = ({
  data,
  canEdit,
  isVersion1,
  getErrorClass,
  handleChange,
  handleNestedChange,
  handleProcedimientoChange,
  handleClasificacionChange,
  handleEsQfSiChange,
  handleEsQfNoChange,
  handleVerifChange,
  handleEvalChange,
  handleResultadoChange,
  handleConclusionChange,
  handleInspeccionChange,
  handleObservationKeyDown,
  handleObservationFocus,
  handleObservationBlur,
  autoResizeTextarea,
  procedimientoTexto,
  currentDate,
  isLoading,
  user,
  printContentRef,
  styles,
  validationStep,
  errorFields
}) => {
  const items31 = [
    {
      label: '¿Cumple con los requisitos establecidos en el TUPA?',
      desc: false
    },
    {
      label: '¿Adjunta solicitud de autorización con carácter de Declaración Jurada, según formato?',
      desc: false
    },
    {
      label: '¿La información que se consigna en el formato, corresponde a lo requerido en el procedimiento?',
      desc: true
    },
    {
      label: '¿Adjunta croquis de distribución interna del establecimiento, indicando los metrajes de cada área, en formato A-3?',
      desc: false
    },
    {
      label: 'Si la Farmacia o Botica va a realizar preparados farmacéuticos, ¿adjuntó croquis de distribución interna del área de preparados?',
      desc: true
    },
    {
      label: '¿Adjunta croquis de Áreas Técnicas según su Categorización? (solo en caso de constituir una UPSS-Farmacia),',
      desc: false
    },
    {
      label: 'Otros:',
      desc: true
    }
  ];

  const items32 = [
    {
      label: 'De acuerdo a lo verificado en el SI-DIGEMID-EF, ¿en la dirección del establecimiento declarado en el formato, se encuentre registrado o autorizado otro establecimiento farmacéutico?',
      desc: false
    },
    {
      label: '¿El horario de atención del Establecimiento, registrado en el formato y/o SI-DIGEMID es congruente con el horario de labor del Director Técnico?',
      desc: true
    },
    {
      label: '¿El profesional que asumirá la Dirección Técnica o Asistente, tiene incompatibilidad de horario con la Dirección Técnica o Jefatura o Asistencia, entre otros, que ejerce en otros establecimientos farmacéuticos? (Se verifica en el SI-DIGEMID, en el INFORHUS, en la Base de datos de expedientes diarios y consulta de QF de la Base de la DIRIS LS)',
      desc: false
    },
    {
      label: '¿El profesional se encuentra habilitado en el Colegio Químico Farmacéutico respectivo?',
      desc: true
    },
    {
      label: '¿En el E.F. se realizará preparados farmacéuticos?',
      desc: false
    },
    {
      label: '¿El E.F. realizará comercialización a domicilio de productos farmacéuticos, dispositivos médicos y productos sanitarios?',
      desc: true
    },
    {
      label: '¿En el E.F. se comercializará productos controlados sujetos a presentación de balance?',
      desc: false
    },
    {
      label: '¿La Farmacia del Establecimiento de salud es Tercerizada? (Solo en caso de constituir una UPSS-Farmacia).',
      desc: false
    },
    {
      label: 'Otros:',
      desc: true
    }
  ];

  const verif31Refs = useMemo(() => items31.map(() => React.createRef()), []);
  const eval32Refs = useMemo(() => items32.map(() => React.createRef()), []);
  const inspeccionObsRef = useRef(null);
  const conclusionesObsRef = useRef(null);

  useEffect(() => {
    verif31Refs.forEach((ref) => {
      if (ref.current) {
        autoResizeTextarea({ target: ref.current });
      }
    });
  }, [data.verif31, autoResizeTextarea, verif31Refs]);

  useEffect(() => {
    eval32Refs.forEach((ref) => {
      if (ref.current) {
        autoResizeTextarea({ target: ref.current });
      }
    });
  }, [data.eval32, autoResizeTextarea, eval32Refs]);

  useEffect(() => {
    if (inspeccionObsRef.current) {
      autoResizeTextarea({ target: inspeccionObsRef.current });
    }
  }, [data.inspeccionObs, autoResizeTextarea]);

  useEffect(() => {
    if (conclusionesObsRef.current) {
      autoResizeTextarea({ target: conclusionesObsRef.current });
    }
  }, [data.conclusionesObs, autoResizeTextarea]);

  // Verificar si un campo debe mostrar error según el paso de validación
  const shouldShowError = (fieldKey) => {
    if (!validationStep) return false;
    
    const validationMap = {
      'nroExpedienteInicial': 1,
      'fechaExpediente': 1,
      'procedimientos-group': 2,
      'clasificaciones-group': 2,
      'nombreComercial': 3,
      'ruc': 3,
      'direccion': 3,
      'distrito': 3,
      'propietario': 4,
      'esQf': 4,
      'horarioAtencion': 4,
      'correoElectronico': 5,
      'telefono': 5,
      'director-nombres': 5,
      'director-cqp': 5,
      'director-horario': 5,
      'resultado': 6,
      'fechaEvaluacion': 6,
      'responsableEvaluacion': 6
    };
    
    const fieldStep = validationMap[fieldKey];
    return fieldStep && validationStep >= fieldStep && errorFields.includes(fieldKey);
  };

  if (!data) {
    return <div>Cargando formulario...</div>;
  }

  return (
    <div id="print-content" ref={printContentRef} className={styles.tupaContainer}>
      {/* ENCABEZADO PRINCIPAL - SOLO UNA VEZ */}
      <div className={`${styles.headerRow} print-section improved-section page-break-control`} style={{ pageBreakInside: 'avoid' }}>
        <div className={styles.headerLeft}>
          <div className={styles.logoContainer}>
            <img 
              src="/src/assets/img/logoFormatos.jpg" 
              alt="Logo" 
              className=""
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className={styles.logoPlaceholder}>
              <strong>LOGO</strong>
            </div>
          </div>
        </div>
        <div className={`${styles.headerText} ${styles.right}`}>
          "Decenio de la Igualdad de Oportunidades para Mujeres y Hombres" <br /> "Año de la recuperación y consolidación de la economía peruana" 
        </div>
      </div>

      {/* TABLA DE ENCABEZADO CON CÓDIGO, VERSIÓN Y FECHA */}
      <table className={`${styles.formTable} print-section improved-print-table page-break-control ${styles.noBorder}`} style={{ marginBottom: '0', pageBreakInside: 'avoid' }}>
        <tbody>
          <tr className={styles.noBorder}>
            <td colSpan={1} className={`${styles.right} ${styles.bold}`}>CÓDIGO:</td>
            <td colSpan={2}><input type="text" value={data.codigo} readOnly autoComplete="off" className={`${styles.wrapText} ${styles.noBorder}`} /></td>
            <td colSpan={3}></td>
            <td colSpan={1} className={`${styles.right} ${styles.bold}`}>VERSIÓN:</td>
            <td colSpan={1}>
              <select 
                value={data.version} 
                onChange={e => handleChange('version', e.target.value)} 
                className={`${getErrorClass('version')} ${shouldShowError('version') ? styles.errorFieldPrint : ''}`} 
                id="version" 
                autoComplete="off"
                disabled={!canEdit}
              >
                <option value="1.00">1.00</option>
                <option value="2.00">2.00</option>
              </select>
            </td>
            <td colSpan={1} className={`${styles.right} ${styles.bold}`}>FECHA:</td>
            <td colSpan={3}><input type="text" value={data.fecha} readOnly className={`${getErrorClass('fecha')} ${styles.wrapText}`} id="fecha" autoComplete="off" /></td>
          </tr>
        </tbody>
      </table>

      {/* TÍTULO PRINCIPAL */}
      <div className={`${styles.title} print-section improved-section page-break-control ${styles.noBorder}`} style={{ pageBreakAfter: 'avoid' }}>
        FORMATO DE EVALUACIÓN DE SOLICITUDES TUPA Nº&nbsp;
        <span className={styles.codigoTitle}>
          {data.codigo}
        </span>
      </div>

      {/* SECCIÓN I: INFORMACIÓN DEL EXPEDIENTE */}
      <div className={`${styles.sectionDivider} page-break-control`}></div>
      <table className={`${styles.formTable} print-section improved-print-table page-break-control`} style={{ pageBreakInside: 'auto' }}>
        <tbody>
          <tr><td colSpan={12} className={`${styles.sectionTitle} left improved-header`}>I. INFORMACIÓN DEL EXPEDIENTE:</td></tr>
          <tr>
            <td colSpan={4} className={styles.labelCell}>N° EXPEDIENTE INICIAL:</td>
            <td colSpan={2}>
              <input 
                type="text" 
                id="nroExpedienteInicial" 
                value={data.nroExpedienteInicial} 
                onChange={e => handleChange('nroExpedienteInicial', e.target.value)} 
                className={`${getErrorClass('nroExpedienteInicial')} ${shouldShowError('nroExpedienteInicial') ? styles.errorFieldPrint : ''} ${styles.wrapText}`}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                autoComplete="off"
                disabled={!canEdit}
              />
              {shouldShowError('nroExpedienteInicial') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
            <td colSpan={4} className={styles.labelCell}>FECHA DE RECEPCION:</td>
            <td colSpan={2}>
              <input 
                type="text" 
                id="fechaExpediente" 
                value={data.fechaExpediente} 
                onChange={e => handleChange('fechaExpediente', e.target.value)} 
                className={`${getErrorClass('fechaExpediente')} ${shouldShowError('fechaExpediente') ? styles.errorFieldPrint : ''} ${styles.wrapText}`}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                autoComplete="off"
                disabled={!canEdit}
              />
              {shouldShowError('fechaExpediente') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className={styles.labelCell}>OFICIO DE OBSERV. Nº</td>
            <td colSpan={2}>
              <input 
                type="text" 
                id="oficioObservaciones" 
                value={data.oficioObservaciones} 
                onChange={e => handleChange('oficioObservaciones', e.target.value)} 
                className={styles.wrapText}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                autoComplete="off"
                disabled={!canEdit}
              />
            </td>
            <td colSpan={2} className={styles.labelCell}>FECHA DE EMISION:</td>
            <td colSpan={2}>
              <input 
                type="text" 
                id="fechaOficio" 
                value={data.fechaOficio} 
                onChange={e => handleChange('fechaOficio', e.target.value)} 
                className={styles.wrapText}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                autoComplete="off"
                disabled={!canEdit}
              />
            </td>
            <td colSpan={2} className={styles.labelCell}>FECHA DE NOTIFICACION:</td>
            <td colSpan={2}>
              <input 
                type="text" 
                id="fechaNotificacion" 
                value={data.fechaNotificacion} 
                onChange={e => handleChange('fechaNotificacion', e.target.value)} 
                className={styles.wrapText}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                autoComplete="off"
                disabled={!canEdit}
              />
            </td>
          </tr>
          <tr>
            <td colSpan={4} className={styles.labelCell}>N° EXPEDIENTE DE SUBSANACIÓN</td>
            <td colSpan={2}>
              <input 
                type="text" 
                id="nroExpedienteSubsanacion" 
                value={data.nroExpedienteSubsanacion} 
                onChange={e => handleChange('nroExpedienteSubsanacion', e.target.value)} 
                className={styles.wrapText}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                autoComplete="off"
                disabled={!canEdit}
              />
            </td>
            <td colSpan={4} className={styles.labelCell}>FECHA DE RECEPCION:</td>
            <td colSpan={2}>
              <input 
                type="text" 
                id="fechaSubsanacion" 
                value={data.fechaSubsanacion} 
                onChange={e => handleChange('fechaSubsanacion', e.target.value)} 
                className={styles.wrapText}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                autoComplete="off"
                disabled={!canEdit}
              />
            </td>
          </tr>
          <tr>
            <td colSpan={4} className={styles.labelCell}>N° EXPEDIENTE DE DESESTIMIENTO</td>
            <td colSpan={2}>
              <input 
                type="text" 
                id="nroExpedienteDesestimiento" 
                value={data.nroExpedienteDesestimiento} 
                onChange={e => handleChange('nroExpedienteDesestimiento', e.target.value)} 
                className={styles.wrapText}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                autoComplete="off"
                disabled={!canEdit}
              />
            </td>
            <td colSpan={4} className={styles.labelCell}>FECHA DE RECEPCION:</td>
            <td colSpan={2}>
              <input 
                type="text" 
                id="fechaDesestimiento" 
                value={data.fechaDesestimiento} 
                onChange={e => handleChange('fechaDesestimiento', e.target.value)} 
                className={styles.wrapText}
                style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                autoComplete="off"
                disabled={!canEdit}
              />
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECCIÓN II: PROCEDIMIENTOS Y CLASIFICACIONES */}
      <div className={`${styles.sectionDivider} page-break-control`}></div>
      <table className={`${styles.formTable} print-section improved-print-table page-break-control`} id="procedimientos-group" style={{ pageBreakInside: 'auto' }}>
        <tbody>
          <tr id="procedimientos-group">
            <td colSpan={4} className={`${styles.sectionTitle} ${styles.wrapText}`}>PROCEDIMIENTO Nº 188 AUTORIZACIÓN SANITARIA:</td>
            <td colSpan={4} className={styles.sectionTitle}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabelLarge}>
                  <input 
                    type="checkbox" 
                    checked={data.procedimientos.funcionamiento} 
                    onChange={e => handleProcedimientoChange('funcionamiento', e.target.checked)} 
                    className={`${getErrorClass('procedimientos-group')} ${shouldShowError('procedimientos-group') ? styles.errorFieldPrint : ''}`} 
                    autoComplete="off"
                    disabled={!canEdit}
                  /> 
                  <span className={`${styles.printCheckbox} ${data.procedimientos.funcionamiento ? styles.checked : ''}`}>
                    {data.procedimientos.funcionamiento ? '✓' : ''}
                  </span>
                  <span className={styles.checkboxText}>&ensp;FUNCIONAMIENTO </span>
                </label>
              </div>
              {shouldShowError('procedimientos-group') && (
                <div className={styles.errorMessagePrint}>Seleccione al menos un procedimiento</div>
              )}
            </td>
            <td colSpan={4} className={styles.sectionTitle}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabelLarge}>
                  <input 
                    type="checkbox" 
                    checked={data.procedimientos.traslado} 
                    onChange={e => handleProcedimientoChange('traslado', e.target.checked)} 
                    className={`${getErrorClass('procedimientos-group')} ${shouldShowError('procedimientos-group') ? styles.errorFieldPrint : ''}`} 
                    autoComplete="off"
                    disabled={!canEdit}
                  /> 
                  <span className={`${styles.printCheckbox} ${data.procedimientos.traslado ? styles.checked : ''}`}>
                    {data.procedimientos.traslado ? '✓' : ''}
                  </span>
                  <span className={styles.checkboxText}>&ensp;TRASLADO</span>
                </label>
              </div>
            </td>
          </tr>
          <tr>
            <td colSpan={4} className={`${styles.sectionTitle} ${styles.wrapText}`}>PROCEDIMIENTO Nº 190 AUTORIZACIÓN DE:</td>
            <td colSpan={4} className={styles.sectionTitle}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabelLarge}>
                  <input 
                    type="checkbox" 
                    checked={data.procedimientos.modificacion} 
                    onChange={e => handleProcedimientoChange('modificacion', e.target.checked)} 
                    className={`${getErrorClass('procedimientos-group')} ${shouldShowError('procedimientos-group') ? styles.errorFieldPrint : ''}`} 
                    autoComplete="off"
                    disabled={!canEdit}
                  /> 
                  <span className={`${styles.printCheckbox} ${data.procedimientos.modificacion ? styles.checked : ''}`}>
                    {data.procedimientos.modificacion ? '✓' : ''}
                  </span>
                  <span className={styles.checkboxText}>&ensp;MODIFICACION DE AREAS</span>
                </label>
              </div>
            </td>
            <td colSpan={4} className={styles.sectionTitle}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabelLarge}>
                  <input 
                    type="checkbox" 
                    checked={data.procedimientos.ampliacion} 
                    onChange={e => handleProcedimientoChange('ampliacion', e.target.checked)} 
                    className={`${getErrorClass('procedimientos-group')} ${shouldShowError('procedimientos-group') ? styles.errorFieldPrint : ''}`} 
                    autoComplete="off"
                    disabled={!canEdit}
                  /> 
                  <span className={`${styles.printCheckbox} ${data.procedimientos.ampliacion ? styles.checked : ''}`}>
                    {data.procedimientos.ampliacion ? '✓' : ''}
                  </span>
                  <span className={styles.checkboxText}>&ensp;AMPLIACION DE AREAS</span>
                </label>
              </div>
            </td>
          </tr>

          <tr>
            <td colSpan={4} className={`${styles.sectionTitle} ${styles.wrapText}`}>PROCEDIMIENTO Nº....:</td>
            <td colSpan={4} className={styles.sectionTitle}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabelLarge}>
                  <input 
                    type="checkbox" 
                    checked={data.procedimientos.cannabis} 
                    onChange={e => handleProcedimientoChange('cannabis', e.target.checked)} 
                    className={`${getErrorClass('procedimientos-group')} ${shouldShowError('procedimientos-group') ? styles.errorFieldPrint : ''}`} 
                    autoComplete="off"
                    disabled={!canEdit}
                  />
                  <span className={`${styles.printCheckbox} ${data.procedimientos.cannabis ? styles.checked : ''}`}>
                    {data.procedimientos.cannabis ? '✓' : ''}
                  </span>
                  <span className={`${styles.checkboxText} ${styles.wrapText}`}>&ensp;
                    LICENCIA PARA COMERCIALIZACION DE PRODUCTOS DERIVADOS DEL CANNABIS 
                  </span>
                </label>
              </div>
            </td>
            <td colSpan={4} className={styles.sectionTitle}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabelLarge}>
                  <input 
                    type="checkbox" 
                    checked={data.procedimientos.cbpof} 
                    onChange={e => handleProcedimientoChange('cbpof', e.target.checked)} 
                    autoComplete="off"
                    disabled={!canEdit}
                  /> 
                  <span className={`${styles.printCheckbox} ${data.procedimientos.cbpof ? styles.checked : ''}`}>
                    {data.procedimientos.cbpof ? '✓' : ''}
                  </span>
                  <span className={styles.checkboxText}>&ensp;CERTIFICACION DE BPOF</span>
                </label>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {/* CLASIFICACIONES */}
      <table className={`${styles.formTable} print-section improved-print-table page-break-control`} id="clasificaciones-group" style={{ pageBreakInside: 'auto' }}>
        <tbody>
          <tr id="clasificaciones-group">
            <td colSpan={6} className={`${styles.sectionTitle} ${styles.wrapText}`}>II. INFORMACION DEL NUEVO E.F. Ó ANTECEDENTES:</td>
            
            <td colSpan={1} className={styles.sectionTitle}>COD. EE.FF</td>
<td colSpan={2} className={styles.sectionTitle}>
  <div style={{ display: 'flex', gap: '5px' }}>
    <input 
      type="text" 
      id="codeeff" 
      value={data.codeeff || ''}  
      onChange={e => handleChange('codeeff', e.target.value)} 
      className={`${getErrorClass('codeeff')} ${styles.wrapText}`}
      style={{ 
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        flex: 1
      }}
      autoComplete="off"
      disabled={!canEdit}
      maxLength="7"
      placeholder="Ingrese 7 dígitos"
    />
    {data.codeeff && data.codeeff.length === 7 && canEdit && (
      <button
        type="button"
        onClick={() => handleLoadEEFFData && handleLoadEEFFData(data.codeeff)}  
        className={styles.tupaButtonPrimary}
        style={{ 
          padding: '2px 8px', 
          fontSize: '9pt',
          whiteSpace: 'nowrap',
          height: '25px'
        }}
        title="Buscar datos del establecimiento"
        disabled={isLoading}
      >
        {isLoading ? (
          <i className={`fa-solid fa-spinner ${styles.spinIcon}`} />
        ) : (
          <i className="fa-solid fa-search" />
        )}
      </button>
    )}
  </div>
</td>
            <td colSpan={3} className={styles.sectionTitle}>
            {!data.procedimientos.funcionamiento && (
  <div style={{ marginTop: '5px' }}>
    <select 
      value={data.estadoEstablecimiento || ''}  
      onChange={e => handleChange('estadoEstablecimiento', e.target.value)}
      style={{ 
        fontSize: '9pt', 
        fontWeight: 'bold',
        border: '1px solid #000',
        background: 'white',
        padding: '2px 4px',
        width: '100%',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word'
      }}
      disabled={!canEdit}
    >
      <option value="">SELECCIONAR ESTADO</option>
      <option value="ACTIVO">ACTIVO</option>
      <option value="CIERRE TEMPORAL">CIERRE TEMPORAL</option>
    </select>
  </div>
)}
            </td>
          </tr>
          <tr>
            <td rowSpan={3} colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>CLASIFICACION DEL ESTABLECIMIENTO FARMACEUTICO</td>
            <td colSpan={5}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabelLarge}>
                  <input type="checkbox" checked={data.clasificaciones.botica} onChange={e => handleClasificacionChange('botica', e.target.checked)} className={`${getErrorClass('clasificaciones-group')} ${shouldShowError('clasificaciones-group') ? styles.errorFieldPrint : ''}`} autoComplete="off" disabled={!canEdit} />
                  <span className={`${styles.printCheckbox} ${data.clasificaciones.botica ? styles.checked : ''}`}>
                    {data.clasificaciones.botica ? '✓' : ''}
                  </span>
                  <span className={styles.checkboxText}>&ensp;BOTICA</span>
                </label>
              </div>
              {shouldShowError('clasificaciones-group') && (
                <div className={styles.errorMessagePrint}>Seleccione al menos una clasificación</div>
              )}
            </td>
            <td colSpan={5}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabelLarge}>
                  <input type="checkbox" checked={data.clasificaciones.farmacia} onChange={e => handleClasificacionChange('farmacia', e.target.checked)} className={`${getErrorClass('clasificaciones-group')} ${shouldShowError('clasificaciones-group') ? styles.errorFieldPrint : ''}`} autoComplete="off" disabled={!canEdit} />
                  <span className={`${styles.printCheckbox} ${data.clasificaciones.farmacia ? styles.checked : ''}`}>
                    {data.clasificaciones.farmacia ? '✓' : ''}
                  </span>
                  <span className={styles.checkboxText}>&ensp;FARMACIA</span>
                </label>
              </div>
            </td>
          </tr>

          <tr>
            <td colSpan={5}>
              <div className={styles.checkboxGroup}>
                <label className={styles.checkboxLabelLarge}>
                  <input type="checkbox" checked={data.clasificaciones.farmaciaEstabSalud} onChange={e => handleClasificacionChange('farmaciaEstabSalud', e.target.checked)} className={`${getErrorClass('clasificaciones-group')} ${shouldShowError('clasificaciones-group') ? styles.errorFieldPrint : ''}`} autoComplete="off" disabled={!canEdit} />
                  <span className={`${styles.printCheckbox} ${data.clasificaciones.farmaciaEstabSalud ? styles.checked : ''}`}>
                    {data.clasificaciones.farmaciaEstabSalud ? '✓' : ''}
                  </span>
                  <span className={`${styles.checkboxText} ${styles.wrapText}`}>&ensp;FARMACIA DE ESTABLECIMIENTO DE SALUD</span>
                </label>
              </div>
            </td>
            <td colSpan={5}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                <span className={`${styles.checkboxText} ${styles.wrapText}`} style={{ marginRight: '4px' }}>
                  CATEGORIA DE ESTABLECIMIENTO DE SALUD
                </span>
                <input 
                  type="text" 
                  style={{ 
                    width: '100px', 
                    border: 'none', 
                    borderBottom: '1px dotted #000', 
                    background: 'transparent', 
                    outline: 'none',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word'
                  }}
                  id="nombreCategoriaEstabSalud" 
                  value={data.nombreCategoriaEstabSalud} 
                  onChange={e => handleChange('nombreCategoriaEstabSalud', e.target.value)} 
                  className={`${getErrorClass('nombreCategoriaEstabSalud')} ${styles.wrapText}`} 
                  autoComplete="off" 
                  disabled={!canEdit} 
                />
              </div>
            </td>
          </tr>

          <tr>
            <td colSpan={10}>
              <div className={styles.checkboxGroup}>
                <label className={`${styles.checkboxLabelLarge} left`}>
                  <input type="checkbox" checked={data.clasificaciones.almacen} onChange={e => handleClasificacionChange('almacen', e.target.checked)} className={`${getErrorClass('clasificaciones-group')} ${shouldShowError('clasificaciones-group') ? styles.errorFieldPrint : ''}`} autoComplete="off" disabled={!canEdit} />
                  <span className={`${styles.printCheckbox} ${data.clasificaciones.almacen ? styles.checked : ''}`}>
                    {data.clasificaciones.almacen ? '✓' : ''}
                  </span>
                  <span className={styles.checkboxText}>&ensp;ALMACEN ESPECIALIZADO</span>
                </label>
              </div>
            </td>
          </tr>
          <tr>
            <td colSpan={2} className={styles.labelCell}>NOMBRE COMERCIAL</td>
            <td colSpan={10}>
              <input type="text" id="nombreComercial" value={data.nombreComercial} onChange={e => handleChange('nombreComercial', e.target.value)} className={`${getErrorClass('nombreComercial')} ${shouldShowError('nombreComercial') ? styles.errorFieldPrint : ''} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} />
              {shouldShowError('nombreComercial') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className={styles.labelCell}>RAZON SOCIAL DEL E.F.</td>
            <td colSpan={7}><input type="text" id="razonSocial" value={data.razonSocial} onChange={e => handleChange('razonSocial', e.target.value)} className={`${getErrorClass('razonSocial')} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} /></td>
            <td colSpan={1} className={styles.labelCell}>RUC</td>
            <td colSpan={2}>
              <input type="text" id="ruc" value={data.ruc} onChange={e => handleChange('ruc', e.target.value)} className={`${getErrorClass('ruc')} ${shouldShowError('ruc') ? styles.errorFieldPrint : ''} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} />
              {shouldShowError('ruc') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className={styles.labelCell}>DIRECCION</td>
            <td colSpan={10}>
              <textarea 
                id="direccion" 
                value={data.direccion} 
                onChange={e => handleChange('direccion', e.target.value)} 
                className={`${getErrorClass('direccion')} ${shouldShowError('direccion') ? styles.errorFieldPrint : ''} ${styles.wrapText} ${styles.autoResizeTextarea}`}
                style={{ 
                  background: 'white',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word'
                }}
                autoComplete="off" 
                disabled={!canEdit}
                rows={1}
                onInput={autoResizeTextarea}
              />
              {shouldShowError('direccion') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className={styles.labelCell}>DISTRITO</td>
            <td colSpan={5} >
              <input type="text" id="distrito" value={data.distrito} onChange={e => handleChange('distrito', e.target.value)} className={`${getErrorClass('distrito')} ${shouldShowError('distrito') ? styles.errorFieldPrint : ''} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} />
              {shouldShowError('distrito') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
            <td colSpan={1} className={styles.labelCell}>PROVINCIA</td>
            <td colSpan={1} ><input type="text" id="provincia" value={data.provincia} onChange={e => handleChange('provincia', e.target.value)} className={`${getErrorClass('provincia')} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} /></td>
            <td colSpan={2} className={styles.labelCell}>DEPARTAMENTO</td>
            <td colSpan={1}><input type="text" id="departamento" value={data.departamento} onChange={e => handleChange('departamento', e.target.value)} className={`${getErrorClass('departamento')} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} /></td>
          </tr>
          <tr>
            <td colSpan={2} className={styles.labelCell}>PROPIETARIO O REPRESENTANTE LEGAL</td>
            <td colSpan={7} >
              <textarea 
                id="propietario" 
                value={data.propietario} 
                onChange={e => handleChange('propietario', e.target.value)} 
                className={`${getErrorClass('propietario')} ${shouldShowError('propietario') ? styles.errorFieldPrint : ''} ${styles.wrapText} ${styles.autoResizeTextarea}`}
                style={{ 
                  background: 'white',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word'
                }}
                autoComplete="off" 
                disabled={!canEdit}
                rows={1}
                onInput={autoResizeTextarea}
              />
              {shouldShowError('propietario') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
            <td colSpan={1} className={`${styles.labelCell} ${getErrorClass('esQf')}`} >
              ¿ES Q.F.? 
            </td>
            <td colSpan={2}>
              <table className={styles.noBorder}>
              <tbody>
                <tr className={styles.noBorder}>
                  <td colSpan={1} >
                    <label className={styles.checkboxLabelLarge}>
                      <input type="checkbox" checked={data.esQf === 'si'} onChange={e => handleEsQfSiChange(e.target.checked)} className={`${getErrorClass('esQf')} ${shouldShowError('esQf') ? styles.errorFieldPrint : ''}`} autoComplete="off" disabled={!canEdit} />
                      <span className={`${styles.printCheckbox} ${data.esQf === 'si' ? styles.checked : ''}`}>
                        {data.esQf === 'si' ? '✓' : ''}
                      </span>
                      <span className={styles.checkboxText}>&ensp;SI</span>
                    </label>
                  </td>
                  <td colSpan={1} >
                    <label className={styles.checkboxLabelLarge}>
                      <input
                        type="checkbox" checked={data.esQf === 'no'} onChange={e => handleEsQfNoChange(e.target.checked)} className={`${getErrorClass('esQf')} ${shouldShowError('esQf') ? styles.errorFieldPrint : ''}`} autoComplete="off" disabled={!canEdit} />
                      <span className={`${styles.printCheckbox} ${data.esQf === 'no' ? styles.checked : ''}`}>
                        {data.esQf === 'no' ? '✓' : ''}
                      </span>
                      <span className={styles.checkboxText}>&ensp;NO</span>
                    </label>
                  </td>
                </tr>
                </tbody>
              </table>
              {shouldShowError('esQf') && (
                <div className={styles.errorMessagePrint}>Seleccione una opción</div>
              )}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className={styles.labelCell}>HORARIO DE ATENCION AL PÚBLICO DEL E.F.</td>
            <td colSpan={10}>
              <textarea 
                id="horarioAtencion" 
                value={data.horarioAtencion} 
                onChange={e => handleChange('horarioAtencion', e.target.value)} 
                className={`${getErrorClass('horarioAtencion')} ${shouldShowError('horarioAtencion') ? styles.errorFieldPrint : ''} ${styles.wrapText} ${styles.autoResizeTextarea}`}
                style={{ 
                  background: 'white',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word'
                }}
                autoComplete="off" 
                disabled={!canEdit}
                rows={1}
                onInput={autoResizeTextarea}
              />
              {shouldShowError('horarioAtencion') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className={styles.labelCell}>CORREO ELECTRÓNICO DEL E.F.</td>
            <td colSpan={7}>
              <input type="text" id="correoElectronico" value={data.correoElectronico} onChange={e => handleChange('correoElectronico', e.target.value)} className={`${getErrorClass('correoElectronico')} ${shouldShowError('correoElectronico') ? styles.errorFieldPrint : ''} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} />
              {shouldShowError('correoElectronico') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
            <td colSpan={1} className={styles.labelCell}>TELEFONO DEL E.F.</td>
            <td colSpan={2}>
              <input type="text" id="telefono" value={data.telefono} onChange={e => handleChange('telefono', e.target.value)} className={`${getErrorClass('telefono')} ${shouldShowError('telefono') ? styles.errorFieldPrint : ''} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} />
              {shouldShowError('telefono') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECCIÓN III: DATOS DE PROFESIONALES */}
      <div className={`${styles.sectionDivider} page-break-control`}></div>
      <table className={`${styles.formTable} print-section improved-print-table page-break-control`} style={{ pageBreakInside: 'auto' }}>
        <tbody>
          <tr><td colSpan={12} className={`${styles.sectionTitle} ${styles.wrapText}`}>DATOS DE LOS PROFESIONALES QUE LABORAN EN EL E.F.</td></tr>
          <tr>
            <td rowSpan={2} colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>DIRECTOR TECNICO</td>
            <td colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>APELLIDOS Y NOMBRES</td>
            <td colSpan={6} >
              <input type="text" id="director-nombres" value={data.director.nombres} onChange={e => handleNestedChange('director', 'nombres', e.target.value)} className={`${getErrorClass('director-nombres')} ${shouldShowError('director-nombres') ? styles.errorFieldPrint : ''} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} />
              {shouldShowError('director-nombres') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
            <td colSpan={1} className={`${styles.bold} ${styles.center} ${styles.wrapText}`}>N° C.Q.F.P.<br /></td>
            <td colSpan={1} >
              <input type="text" id="director-cqp" value={data.director.cqp} onChange={e => handleNestedChange('director', 'cqp', e.target.value)} className={`${getErrorClass('director-cqp')} ${shouldShowError('director-cqp') ? styles.errorFieldPrint : ''} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} />
              {shouldShowError('director-cqp') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
          </tr>
          <tr>
            <td colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>HORARIO DE LABOR</td>
            <td colSpan={8}>
              <textarea
                id="director-horario"
                value={data.director.horario}
                onChange={e => handleNestedChange('director', 'horario', e.target.value)}
                className={`${getErrorClass('director-horario')} ${shouldShowError('director-horario') ? styles.errorFieldPrint : ''} ${styles.wrapText} ${styles.autoResizeTextarea}`}
                style={{
                  background: 'white',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  width: '100%',
                  minHeight: '40px',
                  resize: 'vertical',
                  border: '1px solid #ccc',
                  padding: '2px'
                }}
                autoComplete="off"
                disabled={!canEdit}
                rows={1}
                onInput={autoResizeTextarea}
              />
              {shouldShowError('director-horario') && (
                <div className={styles.errorMessagePrint}>Campo obligatorio</div>
              )}
            </td>
          </tr>
          <tr>
            <td rowSpan={2} colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>QUIMICO FARMACEUTICO ASISTENTE <br />  (cuando corresponda)</td>
            <td colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>APELLIDOS Y NOMBRES</td>
            <td colSpan={6} ><input type="text" value={data.asistente1.nombres} onChange={e => handleNestedChange('asistente1', 'nombres', e.target.value)} className={styles.wrapText} autoComplete="off" disabled={!canEdit} /></td>
            <td colSpan={1} className={`${styles.bold} ${styles.center} ${styles.wrapText}`}>N° C.Q.F.P.<br /></td>
            <td colSpan={1} ><input type="text" value={data.asistente1.cqp} onChange={e => handleNestedChange('asistente1', 'cqp', e.target.value)} className={styles.wrapText} autoComplete="off" disabled={!canEdit} /></td>
          </tr>
          <tr>
            <td colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>HORARIO DE LABOR</td>
            <td colSpan={8}>
              <textarea
                value={data.asistente1.horario}
                onChange={e => handleNestedChange('asistente1', 'horario', e.target.value)}
                className={`${styles.wrapText} ${styles.autoResizeTextarea}`}
                style={{
                  background: 'white',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  width: '100%',
                  minHeight: '40px',
                  resize: 'vertical',
                  border: '1px solid #ccc',
                  padding: '2px'
                }}
                autoComplete="off"
                disabled={!canEdit}
                rows={1}
                onInput={autoResizeTextarea}
              />
            </td>
          </tr>
          <tr>
            <td rowSpan={2} colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>QUIMICO FARMACEUTICO ASISTENTE (cuando corresponda)</td>
            <td colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>APELLIDOS Y NOMBRES</td>
            <td colSpan={6} ><input type="text" value={data.asistente2.nombres} onChange={e => handleNestedChange('asistente2', 'nombres', e.target.value)} className={styles.wrapText} autoComplete="off" disabled={!canEdit} /></td>
            <td colSpan={1} className={`${styles.bold} ${styles.center} ${styles.wrapText}`}>N° C.Q.F.P.<br /></td>
            <td colSpan={1} ><input type="text" value={data.asistente2.cqp} onChange={e => handleNestedChange('asistente2', 'cqp', e.target.value)} className={styles.wrapText} autoComplete="off" disabled={!canEdit} /></td>
          </tr>
          <tr>
            <td colSpan={2} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>HORARIO DE LABOR</td>
            <td colSpan={8}>
              <textarea
                value={data.asistente2.horario}
                onChange={e => handleNestedChange('asistente2', 'horario', e.target.value)}
                className={`${styles.wrapText} ${styles.autoResizeTextarea}`}
                style={{
                  background: 'white',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  width: '100%',
                  minHeight: '40px',
                  resize: 'vertical',
                  border: '1px solid #ccc',
                  padding: '2px'
                }}
                autoComplete="off"
                disabled={!canEdit}
                rows={1}
                onInput={autoResizeTextarea}
              />
            </td>
          </tr>
        </tbody>
      </table>

      {/* SECCIÓN IV: VERIFICACIÓN Y ANÁLISIS */}
      <div className={`${styles.sectionDivider} page-break-control`}></div>
      <table className={`${styles.formTable} print-section improved-print-table page-break-control`} style={{ pageBreakInside: 'auto' }}>
        <thead>
          <tr><td colSpan={12} className={`${styles.sectionTitle} ${styles.wrapText}`}>III. VERIFICACION Y ANALISIS</td></tr>
          <tr><td colSpan={12} className={`${styles.sectionTitle} ${styles.wrapText}`}>3.1 DE LA REVISION DE REQUISITOS DEL TRAMITE, SEGÚN PROCEDIMIENTO</td></tr>
          <tr>
            <td colSpan={5} className={`${styles.bold} ${styles.labelCell} ${styles.center} ${styles.wrapText}`}>ITEMS A VERIFICAR</td>
            <td colSpan={1} className={`${styles.bold} ${styles.center}`}>SI</td>
            <td colSpan={1} className={`${styles.bold} ${styles.center}`}>NO</td>
            <td colSpan={1} className={`${styles.bold} ${styles.center}`}>NA<sup>1</sup></td>
            <td colSpan={4} className={`${styles.bold} ${styles.labelCell} ${styles.center} ${styles.wrapText}`}>OBSERVACIONES</td>
          </tr>
        </thead>
        <tbody>
        {items31.map((item, i) => (
  <tr key={i} style={{ pageBreakInside: 'avoid' }}>
    <td colSpan={5} style={{ textAlign: 'left', paddingLeft: '8px', verticalAlign: 'middle' }} className={styles.wrapText}>
      3.1.{i + 1} {item.label}
    </td>
    <td colSpan={1} className={styles.center}>
      <label style={{ cursor: canEdit ? 'pointer' : 'default', display: 'block', margin: '0 auto', width: '20px' }}>
        <input 
          type="checkbox" 
          checked={data.verif31[i]?.si || false} 
          onChange={e => handleVerifChange(i, 'si', e.target.checked)} 
          className={`${getErrorClass(`verif31-${i}`)} ${styles.hiddenCheckbox}`}
          autoComplete="off"
          disabled={!canEdit}
        />
        <span className={`${styles.printCheckbox} ${data.verif31[i]?.si ? styles.checked : ''}`}>
          {data.verif31[i]?.si ? '✓' : ''}
        </span>
      </label>
    </td>
    <td colSpan={1} className={styles.center}>
      <label style={{ cursor: canEdit ? 'pointer' : 'default', display: 'block', margin: '0 auto', width: '20px' }}>
        <input 
          type="checkbox" 
          checked={data.verif31[i]?.no || false} 
          onChange={e => handleVerifChange(i, 'no', e.target.checked)} 
          className={`${getErrorClass(`verif31-${i}`)} ${styles.hiddenCheckbox}`}
          autoComplete="off"
          disabled={!canEdit}
        />
        <span className={`${styles.printCheckbox} ${data.verif31[i]?.no ? styles.checked : ''}`}>
          {data.verif31[i]?.no ? '✓' : ''}
        </span>
      </label>
    </td>
    <td colSpan={1} className={styles.center}>
      <label style={{ cursor: canEdit ? 'pointer' : 'default', display: 'block', margin: '0 auto', width: '20px' }}>
        <input 
          type="checkbox" 
          checked={data.verif31[i]?.na || false} 
          onChange={e => handleVerifChange(i, 'na', e.target.checked)} 
          className={`${getErrorClass(`verif31-${i}`)} ${styles.hiddenCheckbox}`}
          autoComplete="off"
          disabled={!canEdit}
        />
        <span className={`${styles.printCheckbox} ${data.verif31[i]?.na ? styles.checked : ''}`}>
          {data.verif31[i]?.na ? '✓' : ''}
        </span>
      </label>
    </td>
    <td colSpan={4} className={styles.observationCell}>
      <textarea
        ref={verif31Refs[i]}
        value={data.verif31[i]?.obs || ''}
        onChange={e => handleVerifChange(i, 'obs', e.target.value)}
        onKeyDown={(e) => handleObservationKeyDown(e, i, 'verif31')}
        onFocus={(e) => handleObservationFocus(e, i, 'verif31')}
        onBlur={(e) => handleObservationBlur(e, i, 'verif31')}
        onInput={autoResizeTextarea}
        className={`${getErrorClass(`verif31-${i}`)} ${styles.autoResizeTextarea}`}
        autoComplete="off"
        disabled={!canEdit}
        style={{ 
          background: 'white',
          whiteSpace: 'pre-line',
          lineHeight: '1.3'
        }}
      />
    </td>
  </tr>
))}
        </tbody>
      </table>

      <table className={`${styles.formTable} print-section improved-print-table page-break-control`} style={{ pageBreakInside: 'auto' }}>
        <thead>
          <tr><td colSpan={12} className={`${styles.sectionTitle} ${styles.wrapText}`}>3.2 DE LA EVALUACION DE LA SOLICITUD, SEGÚN PROCEDIMIENTO</td></tr>
          <tr>
            <td colSpan={5} className={`${styles.bold} ${styles.labelCell} ${styles.center} ${styles.wrapText}`}>ITEMS A VERIFICAR</td>
            <td colSpan={1} className={`${styles.bold} ${styles.center}`}>SI</td>
            <td colSpan={1} className={`${styles.bold} ${styles.center}`}>NO</td>
            <td colSpan={1} className={`${styles.bold} ${styles.center}`}>NA<sup>1</sup></td>
            <td colSpan={4} className={`${styles.bold} ${styles.labelCell} ${styles.center} ${styles.wrapText}`}>OBSERVACIONES</td>
          </tr>
        </thead>
        <tbody>
{items32.map((item, i) => (
  <tr key={i} style={{ pageBreakInside: 'avoid' }}>
    <td colSpan={5} style={{ textAlign: 'left', paddingLeft: '8px', verticalAlign: 'middle' }} className={styles.wrapText}>
      3.2.{i + 1} {item.label}
    </td>
    <td colSpan={1} className={styles.center}>
      <label style={{ cursor: canEdit ? 'pointer' : 'default', display: 'block', margin: '0 auto', width: '20px' }}>
        <input 
          type="checkbox" 
          checked={data.eval32[i]?.si || false} 
          onChange={e => handleEvalChange(i, 'si', e.target.checked)} 
          className={`${getErrorClass(`eval32-${i}`)} ${styles.hiddenCheckbox}`}
          autoComplete="off"
          disabled={!canEdit}
        />
        <span className={`${styles.printCheckbox} ${data.eval32[i]?.si ? styles.checked : ''}`}>
          {data.eval32[i]?.si ? '✓' : ''}
        </span>
      </label>
    </td>
    <td colSpan={1} className={styles.center}>
      <label style={{ cursor: canEdit ? 'pointer' : 'default', display: 'block', margin: '0 auto', width: '20px' }}>
        <input 
          type="checkbox" 
          checked={data.eval32[i]?.no || false} 
          onChange={e => handleEvalChange(i, 'no', e.target.checked)} 
          className={`${getErrorClass(`eval32-${i}`)} ${styles.hiddenCheckbox}`}
          autoComplete="off"
          disabled={!canEdit}
        />
        <span className={`${styles.printCheckbox} ${data.eval32[i]?.no ? styles.checked : ''}`}>
          {data.eval32[i]?.no ? '✓' : ''}
        </span>
      </label>
    </td>
    <td colSpan={1} className={styles.center}>
      <label style={{ cursor: canEdit ? 'pointer' : 'default', display: 'block', margin: '0 auto', width: '20px' }}>
        <input 
          type="checkbox" 
          checked={data.eval32[i]?.na || false} 
          onChange={e => handleEvalChange(i, 'na', e.target.checked)} 
          className={`${getErrorClass(`eval32-${i}`)} ${styles.hiddenCheckbox}`}
          autoComplete="off"
          disabled={!canEdit}
        />
        <span className={`${styles.printCheckbox} ${data.eval32[i]?.na ? styles.checked : ''}`}>
          {data.eval32[i]?.na ? '✓' : ''}
        </span>
      </label>
    </td>
    <td colSpan={4} className={styles.observationCell}>
      <textarea
        ref={eval32Refs[i]}
        value={data.eval32[i]?.obs || ''}
        onChange={e => handleEvalChange(i, 'obs', e.target.value)}
        onKeyDown={(e) => handleObservationKeyDown(e, i, 'eval32')}
        onFocus={(e) => handleObservationFocus(e, i, 'eval32')}
        onBlur={(e) => handleObservationBlur(e, i, 'eval32')}
        onInput={autoResizeTextarea}
        className={`${getErrorClass(`eval32-${i}`)} ${styles.autoResizeTextarea}`}
        autoComplete="off"
        disabled={!canEdit}
        style={{ 
          background: 'white',
          whiteSpace: 'pre-line',
          lineHeight: '1.3'
        }}
      />
    </td>
  </tr>
))}
        </tbody>
      </table>

      {/* SECCIÓN V: RESULTADO DE EVALUACIÓN */}
      <div className={`${styles.pageBreak} page-break-control`}></div>
      <table className={`${styles.formTable} print-section improved-print-table page-break-control`} id="resultado" style={{ pageBreakInside: 'auto' }}>
        <tbody>
          <tr>
            <td colSpan={12} className={`${styles.sectionTitle} ${styles.wrapText}`}>IV. RESULTADO DE EVALUACION DOCUMENTARIA</td>
          </tr>

          <tr>
            <td colSpan={12}>
              <table className={`${styles.formTable} ${styles.innerTable} print-section improved-print-table ${styles.noBorder}`} style={{ pageBreakInside: 'auto' }}>
                <tbody>
                  <tr className={styles.noBorder} id="resultado">
                    <td colSpan={12} className={styles.wrapText}>
                      Que habiéndose evaluado la parte documentaria de la solicitud de Autorización Sanitaria de
                      <span className=''>
                        &nbsp;{procedimientoTexto}
                      </span>
                      , de conformidad con el D.S. Nº 014-2011-SA "Reglamento de Establecimientos Farmacéuticos" y sus modificatorias, y el D.S. Nª 001-2016-SA "Texto Único de Procedimientos Administrativos del Ministerio de Salud" y sus modificatorias, se determina:
                    </td>
                  </tr>
                  <tr className={styles.noBorder}><td colSpan={12} style={{ height: '10px' }}></td></tr>

                  <tr className={`${styles.noBorder} left`}>
                    <td colSpan={12}>
                      <label className={styles.checkboxLabelLarge}>
                        <div className={`${styles.printCheckbox} ${data.resultado === 'proceder' ? styles.checked : ''}`}>
                          {data.resultado === 'proceder' ? '✓' : ''}
                        </div>
                        <input 
                          type="checkbox" 
                          checked={data.resultado === 'proceder'} 
                          onChange={() => handleResultadoChange('proceder')} 
                          className={`${styles.hiddenCheckbox} ${getErrorClass('resultado')} ${shouldShowError('resultado') ? styles.errorFieldPrint : ''}`} 
                          autoComplete="off" 
                          disabled={!canEdit}
                        />
                        <span className={`${styles.checkboxText} ${styles.wrapText}`}><b>&ensp;PROCEDER</b> con la INSPECCION y VERIFICACION de lo declarado en la solicitud,debido a que cumple con la evaluación documentaria.</span>
                      </label>
                      {shouldShowError('resultado') && (
                        <div className={styles.errorMessagePrint}>Seleccione un resultado</div>
                      )}
                    </td>
                  </tr>
                  <tr className={`${styles.noBorder} left`}>
                    <td colSpan={12}>
                      <label className={styles.checkboxLabelLarge}>
                        <div className={`${styles.printCheckbox} ${data.resultado === 'denegar' ? styles.checked : ''}`}>
                          {data.resultado === 'denegar' ? '✓' : ''}
                        </div>
                        <input 
                          type="checkbox" 
                          checked={data.resultado === 'denegar'} 
                          onChange={() => handleResultadoChange('denegar')} 
                          className={`${styles.hiddenCheckbox} ${getErrorClass('resultado')} ${shouldShowError('resultado') ? styles.errorFieldPrint : ''}`} 
                          autoComplete="off" 
                          disabled={!canEdit}
                        />
                        <span className={`${styles.checkboxText} ${styles.wrapText}`}><b>&ensp;DENEGAR</b> la solicitud de autorización sanitaria, por no haber subsanado las observaciones.</span>
                      </label>
                    </td>
                  </tr>
                  <tr className={`${styles.noBorder} left`}>
                    <td colSpan={12}>
                      <label className={styles.checkboxLabelLarge}>
                        <div className={`${styles.printCheckbox} ${data.resultado === 'desistimiento' ? styles.checked : ''}`}>
                          {data.resultado === 'desistimiento' ? '✓' : ''}
                        </div>
                        <input 
                          type="checkbox" 
                          checked={data.resultado === 'desistimiento'} 
                          onChange={() => handleResultadoChange('desistimiento')} 
                          className={`${styles.hiddenCheckbox} ${getErrorClass('resultado')} ${shouldShowError('resultado') ? styles.errorFieldPrint : ''}`} 
                          autoComplete="off" 
                          disabled={!canEdit}
                        />
                        <span className={`${styles.checkboxText} ${styles.wrapText}`}>&ensp;Declarar el <b>DESISTIMIENTO</b> de la solicitud de autorización sanitaria, a solicitud del administrado.</span>
                      </label>
                    </td>
                  </tr>
                  <tr className={`${styles.noBorder} left`}>
                    <td colSpan={12}>
                      <label className={styles.checkboxLabelLarge}>
                        <div className={`${styles.printCheckbox} ${data.resultado === 'abandono' ? styles.checked : ''}`}>
                          {data.resultado === 'abandono' ? '✓' : ''}
                        </div>
                        <input 
                          type="checkbox" 
                          checked={data.resultado === 'abandono'} 
                          onChange={() => handleResultadoChange('abandono')} 
                          className={`${styles.hiddenCheckbox} ${getErrorClass('resultado')} ${shouldShowError('resultado') ? styles.errorFieldPrint : ''}`} 
                          autoComplete="off" 
                          disabled={!canEdit}
                        />
                        <span className={`${styles.checkboxText} ${styles.wrapText}`}>&ensp;Declarar el <b>ABANDONO</b> de la solicitud de autorización sanitaria, al haber excedido el plazo establecido en la LPAG sin respuesta del administrado.</span>
                      </label>
                    </td>
                  </tr>
                  <tr className={styles.noBorder}><td colSpan={12} style={{ height: '10px' }}></td></tr>

                  <tr className={styles.noBorder}>
                    <td colSpan={2} className={`${styles.left} ${styles.wrapText}`}>Fecha de evaluación</td>
                    <td colSpan={10}>
                      <input type="text" id="fechaEvaluacion" className={`${styles.bold} ${getErrorClass('fechaEvaluacion')} ${shouldShowError('fechaEvaluacion') ? styles.errorFieldPrint : ''} ${styles.wrapText}`}
                        style={{ width: '120px', display: 'inline', margin: '0 4px', border: 'none', borderBottom: '1px dotted #000', background: 'transparent', outline: 'none' }} value={data.fechaEvaluacion} onChange={e => handleChange('fechaEvaluacion', e.target.value)} autoComplete="off" disabled={!canEdit} />
                      {shouldShowError('fechaEvaluacion') && (
                        <div className={styles.errorMessagePrint}>Campo obligatorio</div>
                      )}
                    </td>
                  </tr>

                  <tr className={styles.noBorder}>
                    <td colSpan={3} className={`${styles.left} ${styles.wrapText}`}>RESPONSABLE DE EVALUACION</td>
                    <td colSpan={9}>
                      <input type="text" id="responsableEvaluacion" style={{ display: 'inline', border: 'none', borderBottom: '1px dotted #000', background: 'transparent', outline: 'none' }} value={data.responsableEvaluacion} onChange={e => handleChange('responsableEvaluacion', e.target.value)} className={`${getErrorClass('responsableEvaluacion')} ${shouldShowError('responsableEvaluacion') ? styles.errorFieldPrint : ''} ${styles.wrapText}`} autoComplete="off" disabled={!canEdit} />
                      {shouldShowError('responsableEvaluacion') && (
                        <div className={styles.errorMessagePrint}>Campo obligatorio</div>
                      )}
                    </td>
                  </tr>
                  <tr className={styles.noBorder}>
                    <td></td>
                    <td colSpan={4} className={styles.center}>
                      <div style={{ height: '80px', position: 'relative' }}>
                      </div>
                      <div className={styles.signatureLine}></div>
                      <div style={{ lineHeight: '1', marginTop: '2px' }} className={styles.wrapText}>
                        <div>Firma del Q.F. evaluador</div>
                        <b><div style={{ fontSize: '11px'}}>{user.nombres +" "+user.apellidos}</div>
                        <div style={{ fontSize: '11px'}}>QUÍMICO FARMACÉUTICO</div></b>
                      </div>
                    </td>
                    <td colSpan={2}></td>
                    <td colSpan={4} className={styles.center}>
                      <div style={{ height: '80px', position: 'relative' }}>
                      </div>
                      <div className={styles.signatureLine}></div>
                      <div>VºBº del Jefe de la O-ACEF</div>
                      <br />
                      <br />
                    </td>
                    <td></td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>

        </tbody>
      </table>

      {!isVersion1 && (
        <>
          {/* SECCIÓN VI: INSPECCIÓN */}
          <div className={`${styles.pageBreak} page-break-control`}></div>
          <table className={`${styles.formTable} print-section improved-print-table page-break-control`} id="inspeccionCumple" style={{ pageBreakInside: 'auto' }}>
            <tbody>
              <tr><td colSpan={12} className={`${styles.sectionTitle} ${styles.wrapText}`}>V. DE LA INSPECCION</td></tr>
              <tr>
                <td colSpan={12} >
                  <table className={`${styles.formTable} print-section improved-print-table`} style={{ pageBreakInside: 'auto' }}>
                    <tbody>
                      <tr className={styles.noBorder}>
                        <td colSpan={12} className={styles.wrapText}>
                          Acta de Inspección de Buenas Prácticas de Oficina Farmacéutica Nº&nbsp;
                          <input id="actaNro" className={`${styles.bold} ${getErrorClass('actaNro')} ${styles.wrapText}`} style={{ width: '35px', display: 'inline', margin: '0 4px', border: 'none', borderBottom: '1px dotted #000', background: 'transparent', outline: 'none' }} value={data.actaNro} onChange={e => handleChange('actaNro', e.target.value)} autoComplete="off" disabled={!canEdit} />
                          <b> -I-2025</b>, de fecha:&nbsp;
                          <input id="actaFecha" className={`${styles.bold} ${getErrorClass('actaFecha')} ${styles.wrapText}`} style={{ width: '120px', display: 'inline', margin: '0 4px', border: 'none', borderBottom: '1px dotted #000', background: 'transparent', outline: 'none' }} value={data.actaFecha} readOnly autoComplete="off" />
                          .
                        </td>
                      </tr>
                      <tr className={styles.noBorder} id="inspeccionCumple">
                        <td colSpan={12} className={styles.wrapText}>
                          ❖     ¿El Establecimiento Farmacéutico CUMPLE con la normatividad sanitaria vigente para su autorización sanitaria solicitada?
                        </td>
                      </tr>
                      <tr className={styles.noBorder}>
                        <td colSpan={12}>
                          <label className={styles.checkboxLabelLarge}>
                            <div className={`${styles.printCheckbox} ${data.inspeccionCumple === 'si' ? styles.checked : ''}`}>
                              {data.inspeccionCumple === 'si' ? '✓' : ''}
                            </div>
                            <input 
                              type="checkbox" 
                              checked={data.inspeccionCumple === 'si'} 
                              onChange={() => handleInspeccionChange('si')} 
                              className={styles.hiddenCheckbox}
                              autoComplete="off" 
                              disabled={!canEdit}
                            />
                            <span className={styles.checkboxText}><b>SI CUMPLE</b></span>
                          </label>
                          &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
                          <label className={styles.checkboxLabelLarge}>
                            <div className={`${styles.printCheckbox} ${data.inspeccionCumple === 'no' ? styles.checked : ''}`}>
                              {data.inspeccionCumple === 'no' ? '✓' : ''}
                            </div>
                            <input 
                              type="checkbox" 
                              checked={data.inspeccionCumple === 'no'} 
                              onChange={() => handleInspeccionChange('no')} 
                              className={styles.hiddenCheckbox}
                              autoComplete="off" 
                              disabled={!canEdit}
                            />
                            <span className={styles.checkboxText}><b>NO CUMPLE</b></span>
                          </label>
                        </td>
                      </tr>
                      <tr className={styles.noBorder}>
                        <td colSpan={12} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>OBSERVACIONES:</td>
                      </tr>
                      <tr >
                        <td colSpan={12} className={styles.observationCell}>
                          <textarea
                            ref={inspeccionObsRef}
                            value={data.inspeccionObs}
                            onChange={e => handleChange('inspeccionObs', e.target.value)}
                            onKeyDown={(e) => handleObservationKeyDown(e, null, 'inspeccionObs')}
                            onFocus={(e) => handleObservationFocus(e, null, 'inspeccionObs')}
                            onBlur={(e) => handleObservationBlur(e, null, 'inspeccionObs')}
                            onInput={autoResizeTextarea}
                            className={styles.autoResizeTextarea}
                            autoComplete="off"
                            disabled={!canEdit}
                            style={{ 
                              background: 'white',
                              whiteSpace: 'pre-line',
                              lineHeight: '1.3'
                            }}
                          ></textarea>
                        </td>
                      </tr>
                      <tr className={styles.noBorder}>
                        <td colSpan={3} className={styles.center}>
                          <div style={{ height: '80px', position: 'relative' }}>
                            <div className={styles.signatureLine}></div>
                            <div style={{ lineHeight: '1', marginTop: '2px' }} className={styles.wrapText}>
                              <div><strong>NOMBRES Y APELLIDOS</strong></div>
                              <div><strong>QUÍMICO FARMACÉUTICO</strong></div>
                            </div>
                          </div>
                          <div>Firma y sello del Q.F. Inspector</div>
                        </td>
                        <td></td>
                        <td colSpan={4} className={styles.center}>
                          <div style={{ height: '80px', position: 'relative' }}>
                            <div className={styles.signatureLine}></div>
                            <div style={{ lineHeight: '1', marginTop: '2px' }} className={styles.wrapText}>
                              <div><strong>NOMBRES Y APELLIDOS</strong></div>
                              <div><strong>QUÍMICO FARMACÉUTICO</strong></div>
                            </div>
                          </div>
                          <div>Firma y sello del Q.F. Inspector</div>
                        </td>
                        <td></td>
                        <td colSpan={3} className={styles.center}>
                          <div style={{ height: '80px', position: 'relative' }}>
                            <div className={styles.signatureLine}></div>
                            <div style={{ lineHeight: '1', marginTop: '2px' }} className={styles.wrapText}>
                              <div><strong>NOMBRES Y APELLIDOS</strong></div>
                              <div><strong>JEFE DE LA O-ACEF</strong></div>
                            </div>
                          </div>
                          <div>VºBº del Jefe de la O-ACEF</div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>

          {/* SECCIÓN VII: CONCLUSIONES */}
          <div className={`${styles.pageBreak} page-break-control`}></div>
          <table className={`${styles.formTable} print-section improved-print-table page-break-control`} id="conclusion" style={{ pageBreakInside: 'auto' }}>
            <tbody>
              <tr ><td colSpan={12} className={`${styles.sectionTitle} ${styles.wrapText}`}>VI. CONCLUSIONES</td></tr>

              <tr >
                <td colSpan={12} >
                  <table className={`${styles.formTable} ${styles.innerTable} print-section improved-print-table`} style={{ pageBreakInside: 'auto' }}>
                    <tbody>
                      <tr className={styles.noBorder} id="conclusion">
                        <td colSpan={12} className={styles.wrapText}>
                          Que habiéndose evaluado la parte documentaria de la solicitud de Autorización Sanitaria de
                          <span>{procedimientoTexto}</span>
                          , así como la Inspección realizada, de conformidad con el D.S. Nº 014-2011-SA "Reglamento de Establecimientos Farmacéuticos" y sus modificatorias, y el D.S. Nª 001-2016-SA "Texto Único de Procedimientos Administrativos del Ministerio de Salud" y sus modificatorias, se emite el Informe respectivo, concluyendo que:
                        </td>
                      </tr>
                      <tr className={styles.noBorder}>
                        <td colSpan={12}>
                          <label className={styles.checkboxLabelLarge}>
                            <div className={`${styles.printCheckbox} ${data.conclusion === 'procede' ? styles.checked : ''}`}>
                              {data.conclusion === 'procede' ? '✓' : ''}
                            </div>
                            <input 
                              type="checkbox" 
                              checked={data.conclusion === 'procede'} 
                              onChange={() => handleConclusionChange('procede')} 
                              className={styles.hiddenCheckbox}
                              autoComplete="off" 
                              disabled={!canEdit}
                            />
                            <span className={`${styles.checkboxText} ${styles.wrapText}`}><b>PROCEDE autorizar lo solicitado.</b></span>
                          </label>
                        </td>
                      </tr>
                      <tr className={styles.noBorder}>
                        <td colSpan={12}>
                          <label className={styles.checkboxLabelLarge}>
                            <div className={`${styles.printCheckbox} ${data.conclusion === 'no_procede' ? styles.checked : ''}`}>
                              {data.conclusion === 'no_procede' ? '✓' : ''}
                            </div>
                            <input 
                              type="checkbox" 
                              checked={data.conclusion === 'no_procede'} 
                              onChange={() => handleConclusionChange('no_procede')} 
                              className={styles.hiddenCheckbox}
                              autoComplete="off" 
                              disabled={!canEdit}
                            />
                            <span className={`${styles.checkboxText} ${styles.wrapText}`}><b>NO PROCEDE autorizar lo solicitado</b>.</span>
                          </label>
                        </td>
                      </tr>
                      <tr >
                      <td colSpan={12} className={`${styles.bold} ${styles.labelCell} ${styles.wrapText}`}>OBSERVACIONES:</td>
                      </tr>
                      <tr>
                        <td colSpan={12} className={styles.observationCell}>
                          <textarea
                            ref={conclusionesObsRef}
                            value={data.conclusionesObs}
                            onChange={e => handleChange('conclusionesObs', e.target.value)}
                            onKeyDown={(e) => handleObservationKeyDown(e, null, 'conclusionesObs')}
                            onFocus={(e) => handleObservationFocus(e, null, 'conclusionesObs')}
                            onBlur={(e) => handleObservationBlur(e, null, 'conclusionesObs')}
                            onInput={autoResizeTextarea}
                            className={styles.autoResizeTextarea}
                            autoComplete="off"
                            disabled={!canEdit}
                            style={{ 
                              background: 'white',
                              whiteSpace: 'pre-line',
                              lineHeight: '1.3'
                            }}
                          ></textarea>
                        </td>
                      </tr>
                      <tr className={styles.noBorder}>
                        <td></td>
                        <td colSpan={4} className={styles.center}>
                          <div style={{ height: '80px', position: 'relative' }}>
                            <div className={styles.signatureLine}></div>
                            <div style={{ lineHeight: '1', marginTop: '2px' }} className={styles.wrapText}>
                              <div><strong>NOMBRES Y APELLIDOS</strong></div>
                              <div><strong>QUÍMICO FARMACÉUTICO</strong></div>
                            </div>
                          </div>
                          <div>Firma y sello del Q.F. evaluador</div>
                        </td>
                        <td colSpan={2}></td>
                        <td colSpan={4} className={styles.center}>
                          <div style={{ height: '80px', position: 'relative' }}>
                            <div className={styles.signatureLine}></div>
                            <div style={{ lineHeight: '1', marginTop: '2px' }} className={styles.wrapText}>
                              <div><strong>NOMBRES Y APELLIDOS</strong></div>
                              <div><strong>JEFE DE LA O-ACEF</strong></div>
                            </div>
                          </div>
                          <div>Firma del Jefe de la O-ACEF</div>
                        </td>
                        <td></td>
                      </tr>
                    </tbody>
                  </table>
                </td>
              </tr>
            </tbody>
          </table>
        </>
      )}

      {/* NOTA FINAL */}
      <div className={`${styles.printSection} ${styles.noteSection} page-break-control`} style={{ pageBreakInside: 'avoid', marginTop: '10px' }}>
        <strong>Nota:</strong>
        <div className={styles.sectionTitle} style={{ marginTop: '5px' }}>
          <b>NA<sup>1</sup></b> = NO APLICA
        </div>
      </div>

      {/* Numeración de páginas para impresión */}
      <div className={`${styles.pageNumber} no-print`}>
        Página <span className="page-current">1</span>
      </div>
    </div>
  );
};

export default TupaStructure;