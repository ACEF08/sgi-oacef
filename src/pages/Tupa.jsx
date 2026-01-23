// Tupa.jsx - VERSIÓN COMPLETA CORREGIDA PARA IMPRESIÓN
import React, { useState, useEffect, useMemo, useContext, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { collection, addDoc, getDocs, updateDoc, doc, query, where, serverTimestamp, runTransaction, orderBy, documentId } from 'firebase/firestore';
import { db } from "@/firebase";
import { AuthContext } from '@/context/AuthContext';
import Swal from 'sweetalert2';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Componentes
import styles from './TupaStyles.module.css';
import TupaStructure from './TupaStructure';

// Configuración de Toast
const toastConfig = {
  position: "top-right",
  autoClose: 3000,
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  draggable: true,
};

const FormatoEvaluacionTUPA = () => {
  const { user } = useContext(AuthContext);
  const [searchParams] = useSearchParams();
  const currentDate = new Date().toLocaleDateString('es-PE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  // Estados principales
  const [zoom, setZoom] = useState(1);
  const [data, setData] = useState(() => initialDataState(currentDate, user));
  const [isLoading, setIsLoading] = useState(false);
  const [editMode, setEditMode] = useState(true);
  const [currentDocId, setCurrentDocId] = useState('');
  const [errorFields, setErrorFields] = useState([]);
  const [autoSaveStatus, setAutoSaveStatus] = useState('');
  const [searchType, setSearchType] = useState('codigo');
  const [codeSearch, setCodeSearch] = useState('');
  const [showDrafts, setShowDrafts] = useState(false);
  const [myDrafts, setMyDrafts] = useState([]);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [showSearchPanel, setShowSearchPanel] = useState(false);
  const [validationStep, setValidationStep] = useState(0);
  const [isSearchingFromURL, setIsSearchingFromURL] = useState(false);

  // Referencias
  const printContentRef = useRef(null);
  const lastSaveTimeRef = useRef(null);
  const errorFieldRefs = useRef({});

  // Textos automáticos
  const textoAuto314 = `✓ ÁREA DE DISPENSACIÓN Y/O EXPENDIO
✓ ÁREA DE FARMACOVIGILANCIA
✓ ÁREA DE ALMACENAMIENTO
✓ ÁREA DE RECEPCIÓN
✓ ÁREA BAJA O RECHAZADOS
✓ ÁREA ADMINISTRATIVA
✓ ÁREA DE DEVOLUCIONES
✓ SEÑALIZACIÓN DE LOS SERVICIOS HIGIÉNICOS
✓ ÁREA AUXILIAR VESTIDOR.`;

  const textoAuto315 = `✓ ZONA DE ALMACENAMIENTO (DE MATERIAS PRIMAS, DE MATERIAL DE EMPAQUE, DE PRODUCTO TERMINADO).
✓ ZONA DE EVALUACIÓN FARMACÉUTICA.
✓ ZONA DE LAVADO Y SECADO.
✓ ZONA DE PESADA Y ZONA DE PRODUCCIÓN.`;

  // Labels
  const procedureLabels = {
    funcionamiento: 'FUNCIONAMIENTO',
    traslado: 'TRASLADO',
    modificacion: 'MODIFICACIÓN DE ÁREAS',
    ampliacion: 'AMPLIACIÓN DE ÁREAS',
    cannabis: 'LICENCIA PARA COMERCIALIZACION DE PRODUCTOS DERIVADOS DEL CANNABIS',
    cbpof: 'CERTIFICACION DE BPOF'
  };

  const clasificacionLabels = {
    botica: 'Botica',
    farmacia: 'Farmacia',
    farmaciaEstabSalud: 'Farmacia de Establecimiento de Salud',
    categoriaEstabSalud: 'Categoría de Establecimiento de Salud',
    almacen: 'Almacén Especializado'
  };

  // Permisos
  const { canEdit, canView, isAdmin, isCreator, hasTupaPermission } = useMemo(() => {
    const viewMode = searchParams.get('mode') === 'view';
    const perms = checkPermissions(user, data, editMode);
    return {
      ...perms,
      canEdit: perms.canEdit && !viewMode,
    };
  }, [user, data, editMode, searchParams]);

  // Estado para modo nuevo
  const isNewForm = useMemo(() => {
    return !currentDocId && !data.codigo && data.status === 'active';
  }, [currentDocId, data.codigo, data.status]);

  // CORREGIDO: Auto-búsqueda solo cuando hay parámetros en URL
  useEffect(() => {
    const type = searchParams.get('searchType');
    const code = searchParams.get('codeSearch');
    const mode = searchParams.get('mode');
    
    // Solo ejecutar si tenemos parámetros de búsqueda y aún no se ha hecho la búsqueda
    if (type && code && canView && !isSearchingFromURL) {
      // Verificar si es búsqueda por ID para hacerla automática
      if (type === 'id') {
        setIsSearchingFromURL(true);
        setSearchType(type);
        setCodeSearch(code);
        
        // Ejecutar búsqueda automática sin alerta
        console.log('Búsqueda automática por ID desde URL:', code);
        setTimeout(() => {
          handleSearch({ preventDefault: () => {} }, true); // skipConfirm = true
        }, 800);
      } else if (mode === 'view') {
        // Para otros tipos de búsqueda en modo view
        setIsSearchingFromURL(true);
        setSearchType(type);
        setCodeSearch(code);
        
        setTimeout(() => {
          handleSearch({ preventDefault: () => {} }, true);
        }, 800);
      }
    }
  }, [searchParams, canView, isSearchingFromURL]);

  // Efecto para auto-save (solo para borradores)
  useEffect(() => {
    const shouldAutoSave = editMode && 
                         canEdit && 
                         data.status === 'draft' && 
                         data.codigo === '' &&
                         currentDocId;
    
    if (!shouldAutoSave) return;

    const autoSaveTimer = setTimeout(async () => {
      if (lastSaveTimeRef.current && (Date.now() - lastSaveTimeRef.current < 30000)) return;

      try {
        setAutoSaveStatus('Guardando automáticamente...');
        await handleSaveDraft(true);
        setAutoSaveStatus('Guardado automáticamente');
        lastSaveTimeRef.current = Date.now();
        
        setTimeout(() => setAutoSaveStatus(''), 3000);
      } catch (error) {
        console.error('Error en auto-save:', error);
        setAutoSaveStatus('Error en auto-guardado');
      }
    }, 10000);

    return () => clearTimeout(autoSaveTimer);
  }, [data, editMode, canEdit, currentDocId]);

  // Cargar borradores
  const loadMyDrafts = useCallback(async () => {
    if (!user) return;
    
    try {
      const q = query(
        collection(db, 'formatosTupa'), 
        where('createdBy', '==', user.uid),
        where('status', '==', 'draft'),
        orderBy('updatedAt', 'desc')
      );
      const snapshot = await getDocs(q);
      const drafts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        nroExpedienteInicial: doc.data().nroExpedienteInicial || 'Sin expediente',
        updatedAt: doc.data().updatedAt?.toDate() || new Date()
      }));
      setMyDrafts(drafts);
    } catch (error) {
      console.error('Error cargando borradores:', error);
      toast.error('Error cargando borradores', toastConfig);
    }
  }, [user]);

  useEffect(() => {
    if (showDrafts) {
      loadMyDrafts();
    }
  }, [showDrafts, loadMyDrafts]);

  // Función para cargar datos del E.F. manualmente
const handleLoadEEFFData = useCallback(async (codeeff) => {
  if (!codeeff || codeeff.length !== 7) {
    toast.error('El código debe tener 7 dígitos', toastConfig);
    return;
  }

  console.log('🔍 Búsqueda manual de E.F.', { codeeff });
  setIsLoading(true);
  
  try {
    const response = await fetch(`https://script.google.com/macros/s/AKfycbx-gYZWM1Ln3bRPyLzkgPp7VPSbtYiDLTxJ2VX_oDN-B9J5Gw537drtAsKTm1blS2lC/exec?type=eeff&cod=${codeeff}`);
    
    if (!response.ok) throw new Error('Error en la respuesta del servidor');
    
    const data = await response.json();
    console.log('✅ Datos del E.F. recibidos:', data);
    
    if (data && data.data && data.data.length > 0) {
      const item = data.data[0];
      console.log('📋 Procesando datos del E.F.:', item);
      
      setData(prev => ({
        ...prev,
        codeeff: item.cod || codeeff,
        nombreComercial: (item.nomCom || '').toUpperCase(),
        razonSocial: (item.razSoc || '').toUpperCase(),
        ruc: item.ruc || '',
        direccion: (item.dir || '').toUpperCase(),
        departamento: item.dpto || 'LIMA',
        provincia: item.prov || 'LIMA',
        distrito: (item.dis || '').toUpperCase(),
        propietario: (item.repLeg || '').toUpperCase(),
        horarioAtencion: (item.horFunc || '').toUpperCase(),
        clasificaciones: {
          botica: item.clas === 'BOTICA',
          farmacia: item.clas === 'FARMACIA',
          farmaciaEstabSalud: item.clas === 'FARMACIA DE LOS ESTABLECIMIENTOS DE SALUD',
          categoriaEstabSalud: item.clas === 'CATEGORIA DE ESTABLECIMIENTO DE SALUD',
          almacen: item.clas === 'ALMACEN ESPECIALIZADO'
        },
        director: {
          ...prev.director,
          nombres: (item.dt || '').toUpperCase(),
          cqp: '',
          horario: (item.dtHor || '').toUpperCase()
        },
        nombreCategoriaEstabSalud: '',
        correoElectronico: item.correo || '',
        telefono: item.tel || ''
      }));
      
      console.log('🎉 Datos del E.F. actualizados en estado');
      toast.success('Datos del E.F. cargados exitosamente', toastConfig);
    } else {
      console.warn('⚠️ No se encontraron datos para el código E.F.');
      toast.error('No se encontraron datos para el código E.F. proporcionado', toastConfig);
    }
  } catch (error) {
    console.error('❌ Error fetching E.F. data:', error);
    toast.error('Error al obtener datos del E.F.', toastConfig);
  } finally {
    setIsLoading(false);
  }
}, [toastConfig]);

  // Handlers principales
  const handleChange = useCallback((field, value) => {
    const finalValue = field !== 'correoElectronico' ? value.toUpperCase() : value;
    setData(prev => ({ ...prev, [field]: finalValue }));
    
    // Limpiar error si el campo se completa
    if (value.trim() && errorFields.includes(field)) {
      setErrorFields(prev => prev.filter(f => f !== field));
    }
  }, [errorFields]);

  const handleNestedChange = useCallback((parent, field, value) => {
    const upperValue = value.toUpperCase();
    setData(prev => ({
      ...prev,
      [parent]: { ...prev[parent], [field]: upperValue }
    }));
    
    // Limpiar error si el campo se completa
    const fieldKey = `${parent}-${field}`;
    if (value.trim() && errorFields.includes(fieldKey)) {
      setErrorFields(prev => prev.filter(f => f !== fieldKey));
    }
  }, [errorFields]);

  const handleProcedimientoChange = useCallback((key, value) => {
    if (value) {
      const updatedProcedimientos = {
        funcionamiento: false,
        traslado: false,
        modificacion: false,
        ampliacion: false,
        cannabis: false,
        cbpof: false,
        [key]: true
      };
      setData(prev => ({ ...prev, procedimientos: updatedProcedimientos }));
    } else {
      setData(prev => ({
        ...prev,
        procedimientos: {
          ...prev.procedimientos,
          [key]: false
        }
      }));
    }
    
    // Limpiar error si se selecciona un procedimiento
    if (value && errorFields.includes('procedimientos-group')) {
      setErrorFields(prev => prev.filter(f => f !== 'procedimientos-group'));
    }
  }, [errorFields]);

  const handleClasificacionChange = useCallback((key, value) => {
    if (value) {
      setData(prev => ({
        ...prev,
        clasificaciones: {
          botica: key === 'botica',
          farmacia: key === 'farmacia',
          farmaciaEstabSalud: key === 'farmaciaEstabSalud',
          categoriaEstabSalud: key === 'categoriaEstabSalud',
          almacen: key === 'almacen'
        }
      }));
      
      // Limpiar error si se selecciona una clasificación
      if (errorFields.includes('clasificaciones-group')) {
        setErrorFields(prev => prev.filter(f => f !== 'clasificaciones-group'));
      }
    }
  }, [errorFields]);

  const handleEsQfSiChange = useCallback((checked) => {
    setData(prev => ({ ...prev, esQf: checked ? 'si' : '' }));
    
    // Limpiar error si se completa
    if (checked && errorFields.includes('esQf')) {
      setErrorFields(prev => prev.filter(f => f !== 'esQf'));
    }
  }, [errorFields]);

  const handleEsQfNoChange = useCallback((checked) => {
    setData(prev => ({ ...prev, esQf: checked ? 'no' : '' }));
    
    // Limpiar error si se completa
    if (checked && errorFields.includes('esQf')) {
      setErrorFields(prev => prev.filter(f => f !== 'esQf'));
    }
  }, [errorFields]);

  const handleVerifChange = useCallback((index, type, value) => {
    setData(prev => {
      const updated = [...prev.verif31];
      const currentItem = updated[index];
      
      if (type === 'obs') {
        const upperValue = value.toUpperCase();
        updated[index].obs = upperValue;
      } else {
        // Si se hace clic en un checkbox ya marcado, desmarcarlo
        if (currentItem[type] === true) {
          updated[index] = { si: false, no: false, na: false, obs: '' };
        } else {
          // Marcar solo el checkbox seleccionado
          updated[index] = { 
            si: type === 'si', 
            no: type === 'no', 
            na: type === 'na', 
            obs: currentItem.obs 
          };
          
          // Texto automático para 3.1.4 y 3.1.5
          if (type === 'si') {
            if (index === 3) {
              updated[index].obs = textoAuto314.toUpperCase();
            } else if (index === 4) {
              updated[index].obs = textoAuto315.toUpperCase();
            } else {
              updated[index].obs = '';
            }
          } else {
            // Si es NO o NA, limpiar observaciones
            updated[index].obs = '';
          }
        }
      }
      return { ...prev, verif31: updated };
    });
  }, [textoAuto314, textoAuto315]);

  const handleEvalChange = useCallback((index, type, value) => {
    setData(prev => {
      const updated = [...prev.eval32];
      if (type === 'obs') {
        const upperValue = value.toUpperCase();
        updated[index].obs = upperValue;
      } else {
        updated[index] = { si: false, no: false, na: false, obs: '' };
        updated[index][type] = value;
        if (type === 'si' || type === 'na') {
          updated[index].obs = '';
        }
      }
      return { ...prev, eval32: updated };
    });
  }, []);

  const handleResultadoChange = useCallback((val) => {
    setData(prev => ({ ...prev, resultado: prev.resultado === val ? '' : val }));
    
    // Limpiar error si se selecciona
    if (val && errorFields.includes('resultado')) {
      setErrorFields(prev => prev.filter(f => f !== 'resultado'));
    }
  }, [errorFields]);

  const handleConclusionChange = useCallback((val) => {
    setData(prev => ({ ...prev, conclusion: prev.conclusion === val ? '' : val }));
  }, []);

  const handleInspeccionChange = useCallback((val) => {
    setData(prev => ({ ...prev, inspeccionCumple: prev.inspeccionCumple === val ? '' : val }));
  }, []);

  const handleObservationKeyDown = useCallback((e, index, section) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const textarea = e.target;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const value = textarea.value;
      
      const insertText = '\n✓ ';
      const newValue = value.substring(0, start) + insertText + value.substring(end);
      
      if (section === 'verif31') {
        handleVerifChange(index, 'obs', newValue.toUpperCase());
      } else if (section === 'eval32') {
        handleEvalChange(index, 'obs', newValue.toUpperCase());
      } else if (section === 'inspeccionObs') {
        handleChange('inspeccionObs', newValue.toUpperCase());
      } else if (section === 'conclusionesObs') {
        handleChange('conclusionesObs', newValue.toUpperCase());
      }

      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + insertText.length, start + insertText.length);
        autoResizeTextarea({ target: textarea });
      }, 10);
    }
  }, [handleVerifChange, handleEvalChange, handleChange]);

  const handleObservationFocus = useCallback((e, index, section) => {
    const textarea = e.target;
    
    if (!textarea.value.trim()) {
      const newValue = '✓ ';
      if (section === 'verif31') {
        handleVerifChange(index, 'obs', newValue.toUpperCase());
      } else if (section === 'eval32') {
        handleEvalChange(index, 'obs', newValue.toUpperCase());
      } else if (section === 'inspeccionObs') {
        handleChange('inspeccionObs', newValue.toUpperCase());
      } else if (section === 'conclusionesObs') {
        handleChange('conclusionesObs', newValue.toUpperCase());
      }
      
      setTimeout(() => {
        textarea.setSelectionRange(2, 2);
      }, 10);
    }
    
    autoResizeTextarea({ target: textarea });
  }, [handleVerifChange, handleEvalChange, handleChange]);

  const handleObservationBlur = useCallback((e, index, section) => {
    const textarea = e.target;
    
    if (textarea.value.trim() === '✓') {
      if (section === 'verif31') {
        handleVerifChange(index, 'obs', '');
      } else if (section === 'eval32') {
        handleEvalChange(index, 'obs', '');
      } else if (section === 'inspeccionObs') {
        handleChange('inspeccionObs', '');
      } else if (section === 'conclusionesObs') {
        handleChange('conclusionesObs', '');
      }
    }
  }, [handleVerifChange, handleEvalChange, handleChange]);

  const autoResizeTextarea = useCallback((e) => {
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, []);

  // Validación secuencial con paso a paso
  const validateFormSequential = useCallback((step = null) => {
    const validationSteps = [
      {
        step: 1,
        fields: [
          { key: 'nroExpedienteInicial', label: 'Número de Expediente Inicial' },
          { key: 'fechaExpediente', label: 'Fecha de Expediente' },
        ]
      },
      {
        step: 2,
        fields: [
          { key: 'procedimientos-group', label: 'Al menos un Procedimiento' },
          { key: 'clasificaciones-group', label: 'Al menos una Clasificación' },
        ]
      },
      {
        step: 3,
        fields: [
          { key: 'nombreComercial', label: 'Nombre Comercial' },
          { key: 'ruc', label: 'RUC' },
          { key: 'direccion', label: 'Dirección' },
          { key: 'distrito', label: 'Distrito' },
        ]
      },
      {
        step: 4,
        fields: [
          { key: 'propietario', label: 'Propietario' },
          { key: 'esQf', label: '¿Es Q.F.? (Sí/No)' },
          { key: 'horarioAtencion', label: 'Horario de Atención' },
        ]
      },
      {
        step: 5,
        fields: [
          { key: 'correoElectronico', label: 'Correo Electrónico' },
          { key: 'telefono', label: 'Teléfono' },
          { key: 'director-nombres', label: 'Nombres del Director' },
          { key: 'director-cqp', label: 'CQP del Director' },
          { key: 'director-horario', label: 'Horario del Director' },
        ]
      },
      {
        step: 6,
        fields: [
          { key: 'resultado', label: 'Resultado de Evaluación' },
          { key: 'fechaEvaluacion', label: 'Fecha de Evaluación' },
          { key: 'responsableEvaluacion', label: 'Responsable de Evaluación' }
        ]
      }
    ];

    let stepsToValidate = validationSteps;
    if (step !== null) {
      stepsToValidate = validationSteps.filter(s => s.step <= step);
    }

    for (const stepData of stepsToValidate) {
      for (const field of stepData.fields) {
        let value;
        
        if (field.key.includes('-') && !field.key.includes('group')) {
          const [parent, child] = field.key.split('-');
          value = data[parent]?.[child] || '';
        } else if (field.key === 'procedimientos-group') {
          const hasProcedimientos = Object.values(data.procedimientos).some(Boolean);
          if (!hasProcedimientos) {
            return { 
              step: stepData.step,
              field: field.key, 
              label: field.label,
              scrollTo: 'procedimientos-group'
            };
          }
          continue;
        } else if (field.key === 'clasificaciones-group') {
          const hasClasificaciones = Object.values(data.clasificaciones).some(Boolean);
          if (!hasClasificaciones) {
            return { 
              step: stepData.step,
              field: field.key, 
              label: field.label,
              scrollTo: 'clasificaciones-group'
            };
          }
          continue;
        } else {
          value = data[field.key] || '';
        }

        if (!value.toString().trim()) {
          return { 
            step: stepData.step,
            field: field.key, 
            label: field.label,
            scrollTo: field.key
          };
        }
      }
    }

    return null; // Todos los campos están completos
  }, [data]);

  // Función para desplazarse al campo con error
  const scrollToErrorField = (fieldId) => {
    const element = document.getElementById(fieldId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.focus();
      // Resaltar temporalmente
      element.classList.add(styles.errorHighlight);
      setTimeout(() => {
        element.classList.remove(styles.errorHighlight);
      }, 2000);
    }
  };

  // Validar paso específico
  const validateStep = (step) => {
    const error = validateFormSequential(step);
    if (error) {
      setErrorFields([error.field]);
      setValidationStep(error.step);
      toast.error(`Paso ${error.step}: Campo obligatorio faltante - ${error.label}`, toastConfig);
      
      if (error.scrollTo) {
        setTimeout(() => scrollToErrorField(error.scrollTo), 300);
      }
      
      return false;
    }
    setValidationStep(step + 1);
    return true;
  };

  // Guardado PRINCIPAL - CORREGIDO
  const handleSave = async (e) => {
    e.preventDefault();
    
    if (!canEdit) {
      toast.error('No tiene permisos para editar este formato', toastConfig);
      return;
    }

    // Validar si ya existe un expediente duplicado (solo para nuevos)
    if (!currentDocId && data.nroExpedienteInicial.trim()) {
      try {
        const expedienteQuery = query(
          collection(db, 'formatosTupa'),
          where('nroExpedienteInicial', '==', data.nroExpedienteInicial),
          where('status', 'in', ['active', 'draft'])
        );
        const snapshot = await getDocs(expedienteQuery);
        
        if (!snapshot.empty) {
          const existingDoc = snapshot.docs[0].data();
          toast.error(`Ya existe un formato con el expediente ${data.nroExpedienteInicial}. Código: ${existingDoc.codigo || 'Borrador'}`, toastConfig);
          return;
        }
      } catch (error) {
        console.error('Error verificando duplicado:', error);
      }
    }

    // Validación secuencial completa
    const error = validateFormSequential();
    if (error) {
      setErrorFields([error.field]);
      setValidationStep(error.step);
      toast.error(`Paso ${error.step}: Campo obligatorio faltante - ${error.label}`, toastConfig);
      
      // Desplazarse al campo con error
      if (error.scrollTo) {
        setTimeout(() => scrollToErrorField(error.scrollTo), 300);
      }
      
      return;
    }

    setIsLoading(true);
    try {
      // Determinar si necesita generar código (si es borrador)
      const needsCodeGeneration = data.status === 'draft' && !data.codigo;
      
      if (needsCodeGeneration) {
        // Generar nuevo código con transacción
        await generateAndSaveWithCode();
        toast.success('Documento guardado exitosamente con código generado', toastConfig);
      } else if (currentDocId) {
        // Actualizar documento existente (ya tiene código o es borrador actualizado)
        await updateDoc(doc(db, 'formatosTupa', currentDocId), {
          ...data,
          updatedAt: serverTimestamp(),
          updatedBy: user?.uid,
          updatedByName: user?.name || user?.email
        });
        toast.success('Documento actualizado exitosamente', toastConfig);
      } else {
        // Crear nuevo documento sin código (será borrador)
        await handleSaveDraft(false);
      }
      
      setEditMode(data.status === 'draft'); // Solo editar si es borrador
      setErrorFields([]);
      setValidationStep(0);
    } catch (error) {
      console.error('Error al guardar:', error);
      toast.error('Error al guardar el documento', toastConfig);
    } finally {
      setIsLoading(false);
    }
  };

  // Función para generar código y guardar
  const generateAndSaveWithCode = async () => {
    try {
      const result = await runTransaction(db, async (transaction) => {
        const year = new Date().getFullYear();
        const counterRef = doc(db, 'counters', `tupa-seq-${year}`);
        const counterDoc = await transaction.get(counterRef);

        let seq;
        if (!counterDoc.exists()) {
          seq = 1;
          transaction.set(counterRef, { value: seq, updatedAt: serverTimestamp() });
        } else {
          seq = (counterDoc.data().value || 0) + 1;
          transaction.update(counterRef, { 
            value: seq, 
            updatedAt: serverTimestamp() 
          });
        }

        const codigo = `OACEF-${seq.toString().padStart(5, '0')}-${year}`;
        
        // Preparar datos del documento
        const saveData = {
          ...data,
          codigo: codigo,
          status: 'active', // Cambiar de draft a active
          createdAt: !currentDocId ? serverTimestamp() : data.createdAt,
          createdBy: !currentDocId ? user?.uid : data.createdBy,
          createdByName: !currentDocId ? (user?.name || user?.email) : data.createdByName,
          updatedAt: serverTimestamp(),
          updatedBy: user?.uid,
          updatedByName: user?.name || user?.email
        };

        if (currentDocId) {
          // Actualizar borrador existente a activo
          transaction.update(doc(db, 'formatosTupa', currentDocId), saveData);
        } else {
          // Crear nuevo documento activo
          const newRef = doc(collection(db, 'formatosTupa'));
          transaction.set(newRef, saveData);
          setCurrentDocId(newRef.id);
        }

        return { codigo, docId: currentDocId || newRef.id };
      });

      // Actualizar estado local
      setData(prev => ({ 
        ...prev, 
        codigo: result.codigo,
        status: 'active'
      }));

      // Agregar al historial
      await addDoc(collection(db, 'formatosTupa', result.docId, 'historial'), {
        timestamp: serverTimestamp(),
        userId: user?.uid,
        userName: user?.name || user?.email,
        action: 'create_with_code',
        codigo: result.codigo,
        data: { ...data, codigo: result.codigo }
      });

      return result.codigo;
    } catch (error) {
      console.error('Error en generateAndSaveWithCode:', error);
      throw error;
    }
  };

  // Guardar borrador
  const handleSaveDraft = async (isAutoSave = false) => {
    if (!canEdit) {
      if (!isAutoSave) {
        toast.error('No tiene permisos para editar este formato', toastConfig);
      }
      return;
    }

    const errors = validateFormSequential();
    if (errors && !isAutoSave) {
      const result = await Swal.fire({
        title: 'Campos obligatorios faltantes',
        text: '¿Desea guardar como borrador sin completar los campos obligatorios?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, guardar borrador',
        cancelButtonText: 'No, completar campos'
      });

      if (!result.isConfirmed) return;
    }

    setIsLoading(true);
    try {
      const saveData = {
        ...data,
        status: 'draft',
        codigo: '', // Borradores no tienen código
        updatedAt: serverTimestamp(),
        updatedBy: user?.uid,
        updatedByName: user?.name || user?.email
      };

      if (currentDocId && editMode) {
        // Actualizar borrador existente
        await updateDoc(doc(db, 'formatosTupa', currentDocId), saveData);
      } else {
        // Crear nuevo borrador
        const newRef = await addDoc(collection(db, 'formatosTupa'), {
          ...saveData,
          createdAt: serverTimestamp(),
          createdBy: user?.uid,
          createdByName: user?.name || user?.email
        });
        setCurrentDocId(newRef.id);
        setEditMode(true);
      }

      // Agregar al historial
      await addDoc(collection(db, 'formatosTupa', currentDocId, 'historial'), {
        timestamp: serverTimestamp(),
        userId: user?.uid,
        userName: user?.name || user?.email,
        action: 'draft_save',
        isAutoSave: isAutoSave
      });

      if (!isAutoSave) {
        toast.success('Borrador guardado exitosamente', toastConfig);
        loadMyDrafts();
      }
    } catch (error) {
      console.error('Error al guardar borrador:', error);
      if (!isAutoSave) {
        toast.error('Error al guardar borrador', toastConfig);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // CORREGIDO: Búsqueda solo cuando se presiona el botón
  const handleSearch = async (e, skipConfirm = false) => {
    e.preventDefault();
    
    if (!canView) {
      toast.error('No tiene permisos para ver formatos TUPA', toastConfig);
      return;
    }

    if (!codeSearch.trim()) {
      toast.error('Ingrese un valor para buscar', toastConfig);
      return;
    }

    // Si es búsqueda desde URL con modo view, no pedir confirmación
    const isViewFromURL = skipConfirm && searchParams.get('mode') === 'view';
    
    if (!skipConfirm && !isViewFromURL) {
      const result = await Swal.fire({
        title: 'Confirmar Edición',
        text: '¿Está seguro de que desea editar este formato?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, editar',
        cancelButtonText: 'Cancelar'
      });

      if (!result.isConfirmed) {
        return;
      }
    }

    setIsLoading(true);
    try {
      let q;
      
      if (searchType === 'codigo') {
        q = query(collection(db, 'formatosTupa'), where('codigo', '==', codeSearch));
      } else if (searchType === 'expediente') {
        q = query(collection(db, 'formatosTupa'), where('nroExpedienteInicial', '==', codeSearch));
      } else if (searchType === 'id') {
        q = query(collection(db, 'formatosTupa'), where(documentId(), '==', codeSearch));
      }

      const snapshot = await getDocs(q);
      if (snapshot.empty) {
        toast.error(`No se encontró ningún formato con ${searchType}: ${codeSearch}`, toastConfig);
        return;
      }
      
      const docData = snapshot.docs[0].data();
      const processedData = processLoadedData(docData);
      setData(processedData);
      setCurrentDocId(snapshot.docs[0].id);
      
      // Si es view mode desde URL, no activar edición
      if (isViewFromURL) {
        setEditMode(false);
      } else {
        setEditMode(processedData.status === 'draft'); // Solo editar si es borrador
      }
      
      setErrorFields([]);
      setValidationStep(0);
      
      toast.success('Datos cargados exitosamente', toastConfig);
    } catch (error) {
      console.error('Error al buscar:', error);
      toast.error('Error al buscar el formato', toastConfig);
    } finally {
      setIsLoading(false);
      setIsSearchingFromURL(false);
    }
  };

  const processLoadedData = (loadedData) => {
    const processed = { ...loadedData };
    processed.verif31 = loadedData.verif31.map(item => ({
      ...item,
      obs: formatObservations(item.obs)
    }));
    processed.eval32 = loadedData.eval32.map(item => ({
      ...item,
      obs: formatObservations(item.obs)
    }));
    return processed;
  };

  const formatObservations = (obsText) => {
    if (!obsText) return '';
    return obsText.replace(/;\s*/g, ';\n');
  };

  // Cargar borrador
  const handleLoadDraft = async (draftId) => {
    if (!canEdit) {
      toast.error('No tiene permisos para editar este formato', toastConfig);
      return;
    }

    const result = await Swal.fire({
      title: 'Cargar Borrador',
      text: '¿Cargar este borrador para continuar editando?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, cargar',
      cancelButtonText: 'Cancelar'
    });

    if (!result.isConfirmed) {
      return;
    }

    setIsLoading(true);
    try {
      const q = query(collection(db, 'formatosTupa'), where(documentId(), '==', draftId));
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        toast.error('No se pudo cargar el borrador', toastConfig);
        return;
      }
      
      const docData = snapshot.docs[0].data();
      const processedData = processLoadedData(docData);
      setData(processedData);
      setCurrentDocId(snapshot.docs[0].id);
      setEditMode(true); // Borradores siempre se pueden editar
      setErrorFields([]);
      setValidationStep(0);
      setShowDrafts(false);
      
      toast.success('Borrador cargado para edición', toastConfig);
    } catch (error) {
      console.error('Error al cargar borrador:', error);
      toast.error('Error al cargar el borrador', toastConfig);
    } finally {
      setIsLoading(false);
    }
  };

  // Cancelar
  const handleCancel = (e) => {
    e.preventDefault();
    Swal.fire({
      title: 'Cancelar Edición',
      text: '¿Cancelar edición y volver a nuevo? Se perderán los cambios no guardados.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'No, continuar'
    }).then((result) => {
      if (result.isConfirmed) {
        setEditMode(true);
        setCurrentDocId('');
        setCodeSearch('');
        setErrorFields([]);
        setShowDrafts(false);
        setAutoSaveStatus('');
        setValidationStep(0);
        setIsSearchingFromURL(false);
        
        setData(initialDataState(currentDate, user));
        toast.success('Formulario reiniciado', toastConfig);
      }
    });
  };

  // Anular formato
  const handleAnular = async (e) => {
    e.preventDefault();
    
    if (!isAdmin && !isCreator) {
      toast.error('Solo el administrador o el creador pueden anular formatos', toastConfig);
      return;
    }

    const { value: motivo } = await Swal.fire({
      title: 'Anular Formato',
      input: 'textarea',
      inputLabel: 'Motivo de anulación',
      inputPlaceholder: 'Ingrese el motivo de la anulación...',
      showCancelButton: true,
      confirmButtonText: 'Anular',
      cancelButtonText: 'Cancelar',
      inputValidator: (value) => {
        if (!value) {
          return 'Debe ingresar un motivo para anular el formato';
        }
      }
    });

    if (motivo) {
      const confirmResult = await Swal.fire({
        title: 'Confirmar Anulación',
        text: '¿Está seguro de anular este formato? Esta acción es irreversible.',
        icon: 'error',
        showCancelButton: true,
        confirmButtonText: 'Sí, anular',
        cancelButtonText: 'Cancelar'
      });

      if (!confirmResult.isConfirmed) {
        return;
      }

      setIsLoading(true);
      try {
        await updateDoc(doc(db, 'formatosTupa', currentDocId), {
          status: 'cancelled',
          motivoAnulacion: motivo.toUpperCase(),
          usuarioAnulacion: user?.name || user?.email,
          fechaAnulacion: currentDate,
          updatedAt: serverTimestamp(),
          updatedBy: user?.uid,
          updatedByName: user?.name || user?.email
        });

        setData(prev => ({ 
          ...prev, 
          status: 'cancelled',
          motivoAnulacion: motivo.toUpperCase(),
          usuarioAnulacion: user?.name || user?.email,
          fechaAnulacion: currentDate
        }));

        await addDoc(collection(db, 'formatosTupa', currentDocId, 'historial'), {
          timestamp: serverTimestamp(),
          userId: user?.uid,
          userName: user?.name || user?.email,
          action: 'cancel',
          motivo: motivo.toUpperCase()
        });

        toast.success('Formato anulado exitosamente', toastConfig);
      } catch (error) {
        console.error('Error al anular:', error);
        toast.error('Error al anular el formato', toastConfig);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // CORREGIDO: IMPRESIÓN DIRECTA - VERSIÓN DEFINITIVA
  const handlePrint = () => {
    if (!data.codigo && data.status !== 'draft') {
      toast.error('No se puede imprimir sin código o para borradores', toastConfig);
      return;
    }
    
    // Guardar zoom actual
    const originalZoom = zoom;
    
    // Resetear zoom a 1 para impresión
    setZoom(1);
    
    // Esperar a que React actualice el DOM con zoom 1
    setTimeout(() => {
      // Obtener EL CONTENIDO ESPECÍFICO para imprimir
      const printContent = document.getElementById('print-content');
      
      if (!printContent) {
        toast.error('No se encontró contenido para imprimir', toastConfig);
        setZoom(originalZoom);
        return;
      }
      
      // Clonar TODO el contenedor principal para mantener estructura
      const tupaContainer = document.querySelector(`.${styles.tupaContainer}`);
      if (!tupaContainer) {
        toast.error('No se encontró el contenedor del formato', toastConfig);
        setZoom(originalZoom);
        return;
      }
      
      const printClone = tupaContainer.cloneNode(true);
      
      // Ocultar elementos no deseados
      const noPrintElements = printClone.querySelectorAll('.no-print');
      noPrintElements.forEach(el => {
        el.style.display = 'none';
        el.style.visibility = 'hidden';
      });
      
      // Ocultar controles flotantes
      const floatingControls = printClone.querySelectorAll(`.${styles.floatingControlsPanel}, .${styles.floatingButton}`);
      floatingControls.forEach(el => {
        el.style.display = 'none';
      });
      
      // Asegurar que solo el encabezado aparezca en la primera página
      // Eliminar encabezados duplicados después del primero
      const headerRows = printClone.querySelectorAll(`.${styles.headerRow}`);
      if (headerRows.length > 1) {
        for (let i = 1; i < headerRows.length; i++) {
          headerRows[i].style.display = 'none';
        }
      }
      
      // Ajustar estilos para impresión A4
      printClone.style.cssText = `
        all: initial !important;
        font-family: Arial, sans-serif !important;
        font-size: 11pt !important;
        line-height: 1.2 !important;
        width: 794px !important;
        height: auto !important;
        max-width: 794px !important;
        margin: 0 auto !important;
        padding: 0 !important;
        background: white !important;
        color: black !important;
        transform: none !important;
        position: relative !important;
        box-sizing: border-box !important;
      `;
      
      // Ajustar el contenido principal
      const tupaContent = printClone.querySelector(`.${styles.tupaContent}`);
      if (tupaContent) {
        tupaContent.style.cssText = `
          width: 100% !important;
          max-width: 794px !important;
          margin: 0 auto !important;
          padding: 0 15px !important;
          transform: none !important;
          box-sizing: border-box !important;
        `;
      }
      
      // Ajustar tablas
      const tables = printClone.querySelectorAll('table');
      tables.forEach(table => {
        table.style.cssText = `
          width: 100% !important;
          border-collapse: collapse !important;
          font-size: 10pt !important;
          page-break-inside: avoid !important;
          margin-bottom: 5px !important;
          border: 1px solid black !important;
        `;
      });
      
      // Ajustar celdas
      const cells = printClone.querySelectorAll('td, th');
      cells.forEach(cell => {
        cell.style.cssText = `
          border: 1px solid black !important;
          padding: 2px 4px !important;
          vertical-align: top !important;
          font-size: 10pt !important;
        `;
      });
      
      // Ajustar inputs y textareas
      const inputs = printClone.querySelectorAll('input, textarea');
      inputs.forEach(input => {
        input.style.cssText = `
          width: 100% !important;
          border: none !important;
          background: transparent !important;
          font-size: 10pt !important;
          font-family: Arial, sans-serif !important;
          padding: 1px 2px !important;
          margin: 0 !important;
          box-sizing: border-box !important;
          outline: none !important;
        `;
      });
      
      // Corregir checkboxes - SOLUCIÓN DEFINITIVA
      const checkboxes = printClone.querySelectorAll('input[type="checkbox"]');
      checkboxes.forEach(checkbox => {
        // Ocultar checkbox original
        checkbox.style.cssText = `
          display: none !important;
        `;
        
        // Crear visualización para checkboxes
        const parent = checkbox.parentElement;
        if (parent) {
          const checkmark = document.createElement('span');
          checkmark.innerHTML = checkbox.checked ? '☒' : '☐';
          checkmark.style.cssText = `
            display: inline-block !important;
            width: 12px !important;
            height: 12px !important;
            font-size: 12px !important;
            line-height: 1 !important;
            text-align: center !important;
            vertical-align: middle !important;
            margin-right: 4px !important;
            font-family: "Segoe UI Symbol", Arial, sans-serif !important;
          `;
          
          // Insertar antes del texto
          parent.insertBefore(checkmark, parent.firstChild);
        }
      });
      
      // Remover custom checkboxes duplicados
      const customCheckboxes = printClone.querySelectorAll(`.${styles.customCheckbox}`);
      customCheckboxes.forEach(cb => cb.remove());
      
      // Crear un iframe para impresión limpia
      const printFrame = document.createElement('iframe');
      printFrame.style.cssText = `
        position: fixed !important;
        width: 0 !important;
        height: 0 !important;
        border: none !important;
        visibility: hidden !important;
      `;
      printFrame.name = 'print-frame';
      
      // Configurar contenido del iframe
      printFrame.onload = function() {
        const frameDoc = printFrame.contentDocument || printFrame.contentWindow.document;
        
        // Escribir contenido HTML completo
        frameDoc.open();
        frameDoc.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <title>Formato TUPA - ${data.codigo || 'Borrador'}</title>
            <style>
              @page {
                margin: 0.5cm !important;
                size: A4 portrait;
              }
              
              body {
                margin: 0 !important;
                padding: 0 !important;
                font-family: Arial, sans-serif !important;
                font-size: 11pt !important;
                line-height: 1.2 !important;
                color: black !important;
                background: white !important;
                width: 794px !important;
                margin: 0 auto !important;
                box-sizing: border-box !important;
              }
              
              .print-container {
                width: 100% !important;
                max-width: 794px !important;
                margin: 0 auto !important;
                padding: 0 !important;
                box-sizing: border-box !important;
              }
              
              /* Solo mostrar encabezado en primera página */
              .header-row:not(:first-of-type) {
                display: none !important;
              }
              
              /* Evitar repetición de cabeceras en tablas */
              table {
                page-break-inside: avoid !important;
                border-collapse: collapse !important;
                width: 100% !important;
                margin-bottom: 10px !important;
                border: 1px solid black !important;
              }
              
              th, td {
                border: 1px solid black !important;
                padding: 3px 5px !important;
                font-size: 10pt !important;
                vertical-align: top !important;
                text-align: left !important;
              }
              
              /* Checkboxes para impresión */
              input[type="checkbox"] {
                display: none !important;
              }
              
              .print-checkbox {
                display: inline-block !important;
                width: 12px !important;
                height: 12px !important;
                border: 1px solid black !important;
                text-align: center !important;
                line-height: 10px !important;
                font-size: 10px !important;
                vertical-align: middle !important;
                margin-right: 3px !important;
              }
              
              .print-checkbox.checked::after {
                content: "✓" !important;
                font-weight: bold !important;
              }
              
              /* Numeración de páginas */
              .page-number {
                position: fixed;
                bottom: 10px;
                right: 20px;
                font-size: 9pt;
                color: #666;
              }
              
              /* Control de saltos de página */
              .page-break {
                page-break-before: always;
              }
              
              /* Observaciones con saltos de línea */
              .observation-cell textarea {
                white-space: pre-line !important;
                line-height: 1.3 !important;
              }
              
              /* Asegurar que los checkboxes se vean correctamente */
              @media print {
                body {
                  -webkit-print-color-adjust: exact !important;
                  print-color-adjust: exact !important;
                }
                
                /* Ocultar elementos no deseados */
                .no-print {
                  display: none !important;
                }
                
                /* Asegurar márgenes */
                @page :first {
                  margin-top: 0.5cm !important;
                }
                
                @page {
                  margin: 0.5cm !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="print-container">
              ${printClone.innerHTML}
            </div>
          </body>
          </html>
        `);
        frameDoc.close();
        
        // Agregar numeración de páginas
        const pageCount = Math.ceil(frameDoc.body.scrollHeight / 1123); // A4 height in pixels
        for (let i = 1; i <= pageCount; i++) {
          const pageNumDiv = frameDoc.createElement('div');
          pageNumDiv.className = 'page-number';
          pageNumDiv.innerHTML = `Página ${i}`;
          pageNumDiv.style.cssText = `
            position: fixed;
            bottom: 10px;
            right: 20px;
            font-size: 9pt;
            color: #666;
            page-break-before: always;
          `;
          frameDoc.body.appendChild(pageNumDiv);
        }
        
        // Imprimir desde el iframe
        setTimeout(() => {
          printFrame.contentWindow.focus();
          printFrame.contentWindow.print();
          
          // Restaurar zoom después de un tiempo
          setTimeout(() => {
            setZoom(originalZoom);
            document.body.removeChild(printFrame);
          }, 1000);
        }, 500);
      };
      
      // Agregar iframe al documento
      document.body.appendChild(printFrame);
      
    }, 400);
  };

  // Generar PDF con mejor control de páginas
  const handlePDF = async () => {
    if (!data.codigo && data.status !== 'draft') {
      toast.error('No se puede generar PDF sin código o para borradores', toastConfig);
      return;
    }

    setIsGeneratingPDF(true);
    
    try {
      toast.info('Generando PDF, por favor espere...', toastConfig);
      
      // Guardar zoom actual y resetear a 1 para captura
      const originalZoom = zoom;
      setZoom(1);
      
      // Esperar a que React actualice el DOM
      await new Promise(resolve => setTimeout(resolve, 200));
      
      const element = document.getElementById('print-content');
      
      if (!element) {
        throw new Error('No se encontró el contenido para PDF');
      }
      
      // Ocultar elementos no deseados temporalmente
      const elementsToHide = document.querySelectorAll('.no-print, .floatingControlsPanel, .Toastify');
      const originalDisplay = [];
      
      elementsToHide.forEach((el, index) => {
        originalDisplay[index] = el.style.display;
        el.style.display = 'none';
      });
      
      // Configurar dimensiones para A4
      const a4Width = 794; // px para A4 a 96 DPI
      const a4Height = 1123; // px para A4 a 96 DPI
      
      // Generar canvas
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: a4Width,
        height: element.scrollHeight,
        windowWidth: a4Width
      });
      
      // Crear PDF
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 0.9);
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 297; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      let heightLeft = imgHeight;
      let position = 0;
      
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      // Agregar páginas adicionales si es necesario
      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      // Restaurar zoom original
      setZoom(originalZoom);
      
      // Restaurar elementos ocultos
      elementsToHide.forEach((el, index) => {
        el.style.display = originalDisplay[index] || '';
      });
      
      // Guardar PDF
      const fileName = data.codigo ? 
        `Formato_TUPA_${data.codigo}.pdf` : 
        `Formato_TUPA_Borrador_${data.nroExpedienteInicial || 'sin_expediente'}.pdf`;
      
      pdf.save(fileName);
      
      toast.success('PDF generado exitosamente', toastConfig);
      
    } catch (error) {
      console.error('Error generando PDF:', error);
      toast.error('Error al generar el PDF', toastConfig);
      
      // Restaurar zoom en caso de error
      setZoom(1);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Zoom functions
  const zoomIn = () => setZoom(prev => Math.min(prev + 0.1, 2));
  const zoomOut = () => setZoom(prev => Math.max(prev - 0.1, 0.5));
  const resetZoom = () => setZoom(1);
  const handleZoomChange = (e) => setZoom(parseFloat(e.target.value));

  // Helper functions
  const getErrorClass = (fieldKey) => {
    const isError = errorFields.includes(fieldKey);
    return isError ? `${styles.errorBorder} ${styles.errorField}` : '';
  };

  const isVersion1 = data.version === '1.00';

  const procedimientoTexto = useMemo(() => {
    const selectedProcs = Object.entries(data.procedimientos)
      .filter(([key, val]) => val)
      .map(([key]) => procedureLabels[key])
      .join(' y ');

    const selectedClas = Object.entries(data.clasificaciones)
      .filter(([key, val]) => val)
      .map(([key]) => clasificacionLabels[key])[0] || '';

    const nombre = data.nombreComercial || '';

    if (!selectedProcs) return null;

    if (selectedClas) {
      return (
        <>
          <b>{selectedProcs}</b> del establecimiento farmacéutico con clase{' '}
          <b style={{ textTransform: 'uppercase' }}>{selectedClas}</b>, con nombre comercial{' '}
          <b>{nombre}</b>
        </>
      );
    } else {
      return (
        <>
          <b>{selectedProcs}</b> del Establecimiento Farmacéutico "<b>{nombre}</b>"
        </>
      );
    }
  }, [data.procedimientos, data.clasificaciones, data.nombreComercial, procedureLabels, clasificacionLabels]);

  // Efecto para cargar datos del E.F. - CORREGIDO para que funcione en modo edición
useEffect(() => {
  const codeeff = data.codeeff;
  
  // Solo cargar si hay 7 dígitos Y el campo no está vacío
  if (codeeff && codeeff.trim().length === 7) {
    console.log('🔍 Verificando código E.F.:', { codeeff, editMode });
    
    // Solo cargar automáticamente si NO estamos en modo edición O es un nuevo formulario
    if (!editMode || isNewForm) {
      console.log('🔄 Cargando datos automáticamente...');
      
      setIsLoading(true);
      
      fetch(`https://script.google.com/macros/s/AKfycbx-gYZWM1Ln3bRPyLzkgPp7VPSbtYiDLTxJ2VX_oDN-B9J5Gw537drtAsKTm1blS2lC/exec?type=eeff&cod=${codeeff}`)
        .then(async (res) => {
          console.log('📡 Respuesta recibida del servidor:', res.status);
          if (!res.ok) throw new Error('Error en la respuesta del servidor');
          return res.json();
        })
        .then(response => {
          console.log('✅ Datos del E.F. recibidos:', response);
          if (response && response.data && response.data.length > 0) {
            const item = response.data[0];
            
            setData(prev => ({
              ...prev,
              codeeff: item.cod || codeeff,
              nombreComercial: (item.nomCom || '').toUpperCase(),
              razonSocial: (item.razSoc || '').toUpperCase(),
              ruc: item.ruc || '',
              direccion: (item.dir || '').toUpperCase(),
              departamento: item.dpto || 'LIMA',
              provincia: item.prov || 'LIMA',
              distrito: (item.dis || '').toUpperCase(),
              propietario: (item.repLeg || '').toUpperCase(),
              horarioAtencion: (item.horFunc || '').toUpperCase(),
              clasificaciones: {
                botica: item.clas === 'BOTICA',
                farmacia: item.clas === 'FARMACIA',
                farmaciaEstabSalud: item.clas === 'FARMACIA DE LOS ESTABLECIMIENTOS DE SALUD',
                categoriaEstabSalud: item.clas === 'CATEGORIA DE ESTABLECIMIENTO DE SALUD',
                almacen: item.clas === 'ALMACEN ESPECIALIZADO'
              },
              director: {
                ...prev.director,
                nombres: (item.dt || '').toUpperCase(),
                cqp: '',
                horario: (item.dtHor || '').toUpperCase()
              },
              nombreCategoriaEstabSalud: '',
              correoElectronico: item.correo || '',
              telefono: item.tel || ''
            }));
            
            toast.success('Datos del E.F. cargados exitosamente', toastConfig);
          } else {
            toast.error('No se encontraron datos para el código E.F. proporcionado', toastConfig);
          }
        })
        .catch(error => {
          console.error('Error fetching E.F. data:', error);
          toast.error('Error al obtener datos del E.F.', toastConfig);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      console.log('ℹ️ Modo edición activo - uso manual');
      // No mostrar mensaje aquí para no molestar
    }
  }
}, [data.codeeff, editMode, isNewForm, toastConfig]);

  // Si no tiene permisos
  if (!hasTupaPermission && user) {
    return (
      <div className={styles.tupaContainer}>
        <div className={styles.noPermissionMessage}>
          <h2>Acceso Denegado</h2>
          <p>No tiene permisos para acceder al módulo de formatos TUPA.</p>
          <p>Contacte al administrador del sistema si necesita acceso.</p>
        </div>
      </div>
    );
  }

  // Check if saved
  const isSaved = !!data.codigo || data.status === 'draft';
  const isActive = data.status === 'active';

  return (
    <div className={`${styles.tupaContainer} ${isNewForm ? styles.formNew : ''} ${editMode ? styles.editMode : ''}`}>
      <ToastContainer {...toastConfig} />

      {/* Panel flotante de controles */}
      <div className={`${styles.floatingControlsPanel} no-print`}>
        {/* Panel de búsqueda (colapsable) */}
        <div className={`${styles.searchPanel} ${showSearchPanel ? styles.searchPanelOpen : ''}`}>
          <div className={styles.searchPanelHeader}>
            <h4><i className="fa-solid fa-search" /> Búsqueda de Formatos</h4>
            <button 
              className={styles.closeSearchBtn}
              onClick={() => setShowSearchPanel(false)}
            >
              <i className="fa-solid fa-times" />
            </button>
          </div>
          
          <div className={styles.searchOptions}>
            <label className={styles.radioLabel}>
              <input 
                type="radio" 
                value="codigo" 
                checked={searchType === 'codigo'} 
                onChange={(e) => setSearchType(e.target.value)} 
              /> 
              <i className="fa-solid fa-file-alt" /> Código
            </label>
            <label className={styles.radioLabel}>
              <input 
                type="radio" 
                value="expediente" 
                checked={searchType === 'expediente'} 
                onChange={(e) => setSearchType(e.target.value)} 
              /> 
              <i className="fa-solid fa-file-archive" /> Expediente
            </label>
            <label className={styles.radioLabel}>
              <input 
                type="radio" 
                value="id" 
                checked={searchType === 'id'} 
                onChange={(e) => setSearchType(e.target.value)} 
              /> 
              <i className="fa-solid fa-file-signature" /> ID
            </label>
          </div>

          <div className={styles.searchInputGroup}>
            <input
              type="text"
              placeholder={searchType === 'codigo' ? 'Ingrese código' : searchType === 'id' ? 'Ingrese ID' : 'Ingrese expediente'}
              value={codeSearch}
              onChange={e => setCodeSearch(e.target.value)}
              className={styles.searchInput}
              autoComplete="off"
              disabled={!canView}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleSearch(e);
                }
              }}
            />
            <button 
              type="button" 
              onClick={handleSearch} 
              disabled={isLoading || !canView} 
              className={styles.tupaButtonPrimary}
            >
              <i className="fa-solid fa-search" /> {isLoading ? 'Buscando...' : 'Buscar'}
            </button>
          </div>

          {/* Botón para ver borradores */}
          <button 
            type="button" 
            onClick={() => setShowDrafts(!showDrafts)}
            className={styles.tupaButtonWarning}
            style={{ marginTop: '10px', width: '100%' }}
          >
            <i className="fa-solid fa-file" /> {showDrafts ? 'Ocultar Borradores' : 'Ver Mis Borradores'}
          </button>

          {/* Lista de borradores */}
          {showDrafts && (
            <div className={styles.draftsList}>
              <h5><i className="fa-solid fa-list" /> Mis Borradores ({myDrafts.length})</h5>
              {myDrafts.length === 0 ? (
                <p>No tienes borradores guardados.</p>
              ) : (
                <div className={styles.draftsGrid}>
                  {myDrafts.map(draft => (
                    <div key={draft.id} className={styles.draftItem}>
                      <div className={styles.draftInfo}>
                        <strong><i className="fa-solid fa-file-alt" /> Expediente:</strong> {draft.nroExpedienteInicial}<br/>
                        <strong><i className="fa-solid fa-file" /> Nombre:</strong> {draft.nombreComercial || 'No especificado'}<br/>
                        <small><i className="fa-solid fa-eye" /> Modificado: {draft.updatedAt?.toLocaleDateString('es-PE') || 'No disponible'}</small>
                      </div>
                      <button 
                        onClick={() => handleLoadDraft(draft.id)}
                        className={styles.tupaButtonPrimary}
                        style={{ padding: '6px 12px', fontSize: '11px' }}
                      >
                        <i className="fa-solid fa-edit" /> Cargar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Botón para abrir panel de búsqueda */}
        <button 
          className={`${styles.floatingButton} ${styles.searchToggleBtn}`}
          onClick={() => setShowSearchPanel(!showSearchPanel)}
          title="Buscar formatos"
        >
          <i className="fa-solid fa-search" />
        </button>
        <br />
        <br />

        {/* Controles de Zoom */}
        <div className={styles.zoomControlsFloating}>
          <div className={styles.zoomButtonsFloating}>
            <button onClick={zoomOut} title="Alejar">
              <i className="fa-solid fa-search-minus" />
            </button>
            <span className={styles.zoomPercentage}>{Math.round(zoom * 100)}%</span>
            <button onClick={zoomIn} title="Acercar">
              <i className="fa-solid fa-search-plus" />
            </button>
          </div>
          <button
            onClick={resetZoom}
            className={styles.resetZoomBtn}
            title="Restaurar zoom"
          >
            <i className="fa-solid fa-sync" />
          </button>
        </div>

        {/* Botones de acción flotantes */}
        <div className={styles.actionButtonsFloating}>
          {canEdit && data.status !== 'cancelled' && !isActive && (
            <>
              <button 
                className={`${styles.floatingButton} ${styles.saveBtn}`}
                onClick={handleSave} 
                disabled={isLoading}
                title="Guardar formato"
              >
                <i className="fa-solid fa-save" />
              </button>
              <button 
                className={`${styles.floatingButton} ${styles.draftBtn}`}
                onClick={() => handleSaveDraft(false)} 
                disabled={isLoading}
                title="Guardar borrador"
              >
                <i className="fa-solid fa-file-download" />
              </button>
            </>
          )}
          
          {/* Botones para formatos guardados */}
          {isSaved && (
            <>
              <button 
                className={`${styles.floatingButton} ${styles.printBtn}`}
                onClick={handlePrint}
                title="Imprimir"
              >
                <i className="fa-solid fa-print" />
              </button>
              <button 
                className={`${styles.floatingButton} ${styles.pdfBtn}`}
                onClick={handlePDF}
                disabled={isGeneratingPDF}
                title="Generar PDF"
              >
                {isGeneratingPDF ? <i className={`fa-solid fa-sync ${styles.spinIcon}`} /> : <i className="fa-solid fa-file-pdf" />}
              </button>
            </>
          )}

          {/* Botón Nuevo Registro */}
          <button 
            className={`${styles.floatingButton} ${styles.newBtn}`}
            onClick={() => {
              Swal.fire({
                title: 'Nuevo Registro',
                text: '¿Crear un nuevo formato? Se perderán los cambios no guardados.',
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, nuevo',
                cancelButtonText: 'Cancelar'
              }).then((result) => {
                if (result.isConfirmed) {
                  setData(initialDataState(currentDate, user));
                  setEditMode(true);
                  setCurrentDocId('');
                  setErrorFields([]);
                  setValidationStep(0);
                  setIsSearchingFromURL(false);
                  toast.success('Formulario listo para nuevo registro', toastConfig);
                }
              });
            }}
            title="Nuevo registro"
          >
            <i className="fa-solid fa-plus" />
          </button>

          {/* Botón Editar (solo para formatos activos no editables) */}
          {isActive && !editMode && canEdit && (
            <button 
              className={`${styles.floatingButton} ${styles.editBtn}`}
              onClick={() => {
                setEditMode(true);
                toast.info('Modo edición activado', toastConfig);
              }}
              title="Editar formato"
            >
              <i className="fa-solid fa-edit" />
            </button>
          )}

          {/* Botón Cancelar Edición */}
          {editMode && canEdit && (
            <button 
              className={`${styles.floatingButton} ${styles.cancelBtn}`}
              onClick={handleCancel}
              title="Cancelar edición"
            >
              <i className="fa-solid fa-times" />
            </button>
          )}

          {/* Botón Anular */}
          {(canEdit || isAdmin) && isActive && data.status !== 'cancelled' && (
            <button 
              className={`${styles.floatingButton} ${styles.anularBtn}`}
              onClick={handleAnular}
              title="Anular formato"
            >
              <i className="fa-solid fa-trash-alt" />
            </button>
          )}
        </div>
      </div>

      {/* Indicador de Auto-guardado */}
      {autoSaveStatus && (
        <div className={`${styles.autoSaveIndicator} no-print`}>
          {autoSaveStatus}
        </div>
      )}

      {/* Loading Overlay */}
      {(isLoading || isGeneratingPDF) && (
        <div className={`${styles.loadingOverlay} no-print`}>
          <div className={styles.loadingSpinner}></div>
          <div style={{ marginLeft: '10px' }}>
            {isGeneratingPDF ? 'Generando PDF...' : 'Procesando...'}
          </div>
        </div>
      )}

      {/* Banner de formato anulado */}
      {data.status === 'cancelled' && (
        <div className={styles.anuladoBanner}>
          FORMATO ANULADO
        </div>
      )}

      {data.status === 'cancelled' && data.motivoAnulacion && (
        <div className={styles.anuladoInfo}>
          <strong>Motivo de anulación:</strong> {data.motivoAnulacion}
          <br />
          <strong>Anulado por:</strong> {data.usuarioAnulacion}
          <br />
          <strong>Fecha de anulación:</strong> {data.fechaAnulacion}
        </div>
      )}

      {/* Indicador de progreso de validación */}
      {validationStep > 0 && (
        <div className={styles.validationProgress}>
          <div className={styles.progressBar}>
            <div 
              className={styles.progressFill}
              style={{ width: `${(validationStep / 6) * 100}%` }}
            ></div>
          </div>
          <span className={styles.progressText}>
            Paso {validationStep} de 6 completados
          </span>
        </div>
      )}

      {/* Contenedor del formulario con zoom */}
      <div className={styles.tupaZoomContainer} style={{ transform: `scale(${zoom})` }}>
        {/* ESTE ES EL CONTENIDO QUE SE IMPRIMIRÁ */}
        <div className={styles.tupaContent} id="print-content">
          {/* Estructura Principal - TupaStructure renderiza aquí dentro */}
<TupaStructure
  data={data}
  canEdit={canEdit && (editMode || data.status === 'draft' || isNewForm)}
  isVersion1={isVersion1}
  getErrorClass={getErrorClass}
  handleChange={handleChange}
  handleNestedChange={handleNestedChange}
  handleProcedimientoChange={handleProcedimientoChange}
  handleClasificacionChange={handleClasificacionChange}
  handleEsQfSiChange={handleEsQfSiChange}
  handleEsQfNoChange={handleEsQfNoChange}
  handleVerifChange={handleVerifChange}
  handleEvalChange={handleEvalChange}
  handleResultadoChange={handleResultadoChange}
  handleConclusionChange={handleConclusionChange}
  handleInspeccionChange={handleInspeccionChange}
  handleObservationKeyDown={handleObservationKeyDown}
  handleObservationFocus={handleObservationFocus}
  handleObservationBlur={handleObservationBlur}
  autoResizeTextarea={autoResizeTextarea}
  procedimientoTexto={procedimientoTexto}
  currentDate={currentDate}
  isLoading={isLoading}
  user={user}
  printContentRef={printContentRef}
  styles={styles}
  validationStep={validationStep}
  errorFields={errorFields}
  handleLoadEEFFData={handleLoadEEFFData}  
/>
        </div>
      </div>

      {/* Info de estado */}
      <div className="no-print" style={{ marginTop: '20px', textAlign: 'center', fontSize: '12px', color: '#666' }}>
        {editMode ? (
          <span>
            <strong>Modo edición:</strong> {data.codigo || 'Borrador'} - Expediente: {data.nroExpedienteInicial || 'Sin expediente'}
          </span>
        ) : isActive ? (
          <span>
            <strong>Formato guardado:</strong> {data.codigo} - Estado: ACTIVO
          </span>
        ) : (
          <span>
            <strong>Nuevo formato</strong> - Complete los datos y guarde
          </span>
        )}
      </div>
    </div>
  );
};

// Estado inicial
const initialDataState = (currentDate, user) => ({
  codigo: '',
  version: '1.00',
  fecha: currentDate,
  status: 'active',
  createdBy: user?.uid || '',
  createdByName: user?.name || user?.email || '',
  estadoEstablecimiento: 'ACTIVO',
  nroExpedienteInicial: '',
  fechaExpediente: '',
  oficioObservaciones: '',
  fechaNotificacion: '',
  nroExpedienteSubsanacion: '',
  fechaSubsanacion: '',
  nroExpedienteDesestimiento: '',
  fechaDesestimiento: '',
  procedimientos: { 
    funcionamiento: false, 
    traslado: false, 
    modificacion: false, 
    ampliacion: false, 
    cannabis: false, 
    cbpof: false 
  },
  clasificaciones: { 
    botica: false, 
    farmacia: false, 
    farmaciaEstabSalud: false, 
    categoriaEstabSalud: false, 
    almacen: false 
  },
  codeeff: '',
  nombreComercial: '',
  razonSocial: '',
  ruc: '',
  direccion: '',
  distrito: '',
  provincia: 'LIMA',
  departamento: 'LIMA',
  propietario: '',
  esQf: '',
  horarioAtencion: '',
  nombreCategoriaEstabSalud: '',
  correoElectronico: '',
  telefono: '',
  director: { nombres: '', cqp: '', horario: '' },
  asistente1: { nombres: '', cqp: '', horario: '' },
  asistente2: { nombres: '', cqp: '', horario: '' },
  verif31: Array(7).fill().map(() => ({ si: false, no: false, na: false, obs: '' })),
  eval32: Array(9).fill().map(() => ({ si: false, no: false, na: false, obs: '' })),
  resultado: '',
  fechaEvaluacion: currentDate,
  responsableEvaluacion: user?.name || `${user?.nombres || ''} ${user?.apellidos || ''}`.trim() || 'Usuario No Identificado',
  actaNro: '',
  actaFecha: currentDate,
  inspeccionCumple: '',
  inspeccionObs: '',
  conclusion: '',
  conclusionesObs: '',
  motivoAnulacion: '',
  usuarioAnulacion: '',
  fechaAnulacion: ''
});

// Función de permisos
const checkPermissions = (user, data, editMode) => {
  if (!user) return { canView: false, canEdit: false, isAdmin: false, isCreator: false, hasTupaPermission: false };
  
  const userPermissions = user.permissions || {};
  const isAdmin = user.isAdmin || false;
  const isCreator = data.createdBy === user.uid;
  const isCancelled = data.status === 'cancelled';
  const isDraft = data.status === 'draft';
  const isActive = data.status === 'active';
  
  const hasTupaPermission = isAdmin || userPermissions.tupa === true;
  
  return {
    canView: hasTupaPermission,
    canEdit: hasTupaPermission && (
      isAdmin || 
      (isCreator && !isCancelled) ||
      (!editMode && !isCancelled && !isActive) ||
      isDraft ||
      !data.createdBy
    ),
    isAdmin,
    isCreator,
    hasTupaPermission
  };
};

export default FormatoEvaluacionTUPA;