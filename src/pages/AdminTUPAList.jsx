import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { collection, query, where, orderBy as firebaseOrderBy, onSnapshot, doc, deleteDoc, getDoc, serverTimestamp } from 'firebase/firestore';
// Componentes de Material-UI
import {
    Container, Typography, Box, CircularProgress, Alert, Snackbar,
    Dialog, DialogTitle, DialogContent, DialogActions, Button, IconButton, ThemeProvider, createTheme,
    Divider, Chip, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination,
    Paper, TableSortLabel
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { useMediaQuery } from '@mui/system';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import VisibilityIcon from '@mui/icons-material/Visibility';
import CancelIcon from '@mui/icons-material/Cancel'; // Agregado: Import para el ícono de anular
import DownloadIcon from '@mui/icons-material/Download'; // Agregado: Import para el ícono de descarga
import CloseIcon from '@mui/icons-material/Close';
// Contexto
import { useAuth } from '../context/AuthContext';
// Agregado: Import para exportar a Excel
import * as XLSX from 'xlsx';

const AdminTUPAList = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const currentUser = user;
    const userRole = user?.role;
    const [createdFormats, setCreatedFormats] = useState([]);
    const [updatedFormats, setUpdatedFormats] = useState([]);
    const [adminFormats, setAdminFormats] = useState([]);
    const [userNames, setUserNames] = useState({});
    const [cargando, setCargando] = useState(true);
    const [errorMensaje, setErrorMensaje] = useState(null);
   
    const [snackbarAbierto, setSnackbarAbierto] = useState(false);
    const [mensajeSnackbar, setMensajeSnackbar] = useState('');
    const [severidadSnackbar, setSeveridadSnackbar] = useState('info');
    const [dialogoAbierto, setDialogoAbierto] = useState(false);
    const [modoDialogo, setModoDialogo] = useState('view');
    const [formatoSeleccionado, setFormatoSeleccionado] = useState(null);
    // Estados para paginación y ordenamiento
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [sortBy, setSortBy] = useState('createdAtDisplay');
    const [sortOrder, setSortOrder] = useState('desc');
    const theme = useTheme();
    const esMovil = useMediaQuery('(max-width:600px)');
    const temaPersonalizado = createTheme({
        palette: {
            mode: 'light',
            primary: { main: userRole === 'quimico' ? '#198754' : '#0b5ed7' },
            background: { default: userRole === 'quimico' ? '#d1e7dd' : '#f8f9fa' },
        },
        components: {
            MuiPaper: {
                styleOverrides: {
                    root: {
                        backgroundColor: 'var(--color-bg-content)',
                        boxShadow: 'var(--shadow-md)',
                    },
                },
            },
            MuiTableContainer: {
                styleOverrides: {
                    root: {
                        backgroundColor: 'var(--color-bg-content)',
                        borderRadius: 'var(--border-radius-md)',
                        overflow: 'hidden',
                    },
                },
            },
            MuiChip: {
                styleOverrides: {
                    root: {
                        fontSize: '0.75rem',
                    },
                },
            },
            MuiButton: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--border-radius-sm)',
                        textTransform: 'none',
                        fontWeight: 500,
                        boxShadow: 'var(--shadow-sm)',
                        '&:hover': {
                            boxShadow: 'var(--shadow-md)',
                        },
                    },
                },
            },
            MuiDialog: {
                styleOverrides: {
                    paper: {
                        backgroundColor: 'var(--color-bg-content)',
                        boxShadow: 'var(--shadow-xl)',
                        borderRadius: 'var(--border-radius-lg)',
                    },
                },
            },
            MuiAlert: {
                styleOverrides: {
                    root: {
                        borderRadius: 'var(--border-radius-md)',
                        boxShadow: 'var(--shadow-sm)',
                    },
                },
            },
        },
    });
    const handleCerrarSnackbar = (event, reason) => {
        if (reason === 'clickaway') return;
        setSnackbarAbierto(false);
    };

    const tupaFormats = useMemo(() => {
        if (userRole === 'admin') {
            return adminFormats;
        } else if (userRole === 'quimico') {
            return [...createdFormats, ...updatedFormats];
        }
        return [];
    }, [userRole, adminFormats, createdFormats, updatedFormats]);

    useEffect(() => {
        if (!userRole || (userRole !== 'admin' && userRole !== 'quimico') || !currentUser) {
            setCargando(false);
            return;
        }

        let unsub1, unsub2;
        const formatosCollection = collection(db, 'formatosTupa');

        const mapDoc = (doc) => {
            const data = doc.data();
            const createdAtDate = data.createdAt ? data.createdAt.toDate() : null;
            const updatedAtDate = data.updatedAt ? data.updatedAt.toDate() : null;
            const tipoProcedimiento = data.procedimientos; // Corregido: Usar 'procedimientos' en lugar de 'tipoProcedimiento'
            let tipoProcedimientoDisplay = 'N/D';
            if (tipoProcedimiento && typeof tipoProcedimiento === 'object') {
                for (const [key, value] of Object.entries(tipoProcedimiento)) {
                    if (value === true) {
                        tipoProcedimientoDisplay = key;
                        break;
                    }
                }
            }
            return {
                id: doc.id,
                ...data,
                createdAt: createdAtDate,
                createdAtDisplay: createdAtDate ? createdAtDate.toLocaleDateString('es-PE') : 'N/D',
                updatedAtDisplay: updatedAtDate ? updatedAtDate.toLocaleDateString('es-PE') : 'N/D',
                tipoProcedimientoDisplay
            };
        };

        if (userRole === 'quimico' && currentUser.uid) {
            // Listener para formatos creados por el químico
            const q1 = query(
                formatosCollection,
                where('createdBy', '==', currentUser.uid),
                firebaseOrderBy('createdAt', 'desc')
            );
            unsub1 = onSnapshot(q1, (snapshot) => {
                const formatos = snapshot.docs.map(mapDoc);
                setCreatedFormats(formatos);
                console.log(`Cargados ${formatos.length} formatos creados para químico`);
            });

            // Listener separado para formatos actualizados por el químico (no creados por él)
            const q2 = query(
                formatosCollection,
                where('updatedBy', '==', currentUser.uid),
                where('createdBy', '!=', currentUser.uid),
                firebaseOrderBy('updatedAt', 'desc')
            );
            unsub2 = onSnapshot(q2, (snapshot) => {
                const additional = snapshot.docs.map(mapDoc);
                setUpdatedFormats(additional);
                console.log(`Cargados ${additional.length} formatos actualizados para químico`);
            });
        } else if (userRole === 'admin') {
            const q = query(formatosCollection, firebaseOrderBy('createdAt', 'desc'));
            unsub1 = onSnapshot(q, (snapshot) => {
                const formatos = snapshot.docs.map(mapDoc);
                setAdminFormats(formatos);
                console.log(`Cargados ${formatos.length} formatos para admin`);
            });
        }

        setCargando(false);

        return () => {
            if (unsub1) unsub1();
            if (unsub2) unsub2();
        };
    }, [userRole, currentUser?.uid]);

    // Fetch user names for creators
    useEffect(() => {
        const fetchUserNames = async () => {
            const uniqueUids = [...new Set(tupaFormats.map(f => f.createdBy).filter(Boolean))];
            const newNames = {};
            const promises = uniqueUids.map(async (uid) => {
                if (userNames[uid]) return; // Already fetched
                try {
                    const userDoc = await getDoc(doc(db, 'users', uid));
                    if (userDoc.exists()) {
                        const userData = userDoc.data();
                        newNames[uid] = userData.name || userData.displayName || userData.email || uid;
                    } else {
                        newNames[uid] = uid;
                    }
                } catch (err) {
                    console.error(`Error fetching user ${uid}:`, err);
                    newNames[uid] = uid;
                }
            });
            await Promise.all(promises);
            setUserNames(prev => ({ ...prev, ...newNames }));
        };

        if (tupaFormats.length > 0 && userRole === 'admin') {
            fetchUserNames();
        }
    }, [tupaFormats, userRole]);

    const getCreatedByDisplay = (row) => {
        return userNames[row.createdBy] || row.createdByName || row.createdBy || 'N/D';
    };

    const handleCerrarSesion = useCallback(async () => {
        try {
            await logout();
            navigate('/login');
        } catch (err) {
            console.error('Error al cerrar sesión:', err);
            setMensajeSnackbar('Error al cerrar sesión: ' + err.message);
            setSeveridadSnackbar('error');
            setSnackbarAbierto(true);
        }
    }, [logout, navigate]);
    const handleCrearClick = useCallback(() => {
        // Navegar al editor TUPA para crear nuevo
        navigate('/tupa');
    }, [navigate]);
    const handleEditarClick = useCallback((id, codigo) => {
        const formatoAEditar = tupaFormats.find(formato => formato.id === id);
        if (!formatoAEditar) return;
        const esPropietario = currentUser && (formatoAEditar.createdBy === currentUser.uid || formatoAEditar.updatedBy === currentUser.uid);
        if (userRole === 'admin' || (userRole === 'quimico' && esPropietario)) {
            const searchTypeParam = codigo ? 'codigo' : 'id';
            navigate(`/tupa?searchType=${searchTypeParam}&codeSearch=${encodeURIComponent(codigo || id)}&mode=edit`);
        } else {
            setMensajeSnackbar('No tienes permiso para editar este formato.');
            setSeveridadSnackbar('warning');
            setSnackbarAbierto(true);
        }
    }, [tupaFormats, currentUser, userRole, navigate]);
    const handleVerClick = useCallback((id, codigo) => {
        // Para vista, navegar al editor con búsqueda (sin editar)
        const searchTypeParam = codigo ? 'codigo' : 'id';
        navigate(`/tupa?searchType=${searchTypeParam}&codeSearch=${encodeURIComponent(codigo || id)}&mode=view`);
    }, [navigate]);
    const handleEliminarClick = useCallback(async (id) => {
        const formatoAEliminar = tupaFormats.find(formato => formato.id === id);
        if (!formatoAEliminar) return;
        const esPropietario = currentUser && (formatoAEliminar.createdBy === currentUser.uid || formatoAEliminar.updatedBy === currentUser.uid);
        if (userRole === 'admin' || (userRole === 'quimico' && esPropietario)) {
            if (window.confirm('¿Estás seguro de eliminar este formato?')) {
                try {
                    await deleteDoc(doc(db, 'formatosTupa', id));
                    setMensajeSnackbar('Formato eliminado con éxito.');
                    setSeveridadSnackbar('success');
                    setSnackbarAbierto(true);
                } catch (err) {
                    console.error('Error al eliminar:', err);
                    setMensajeSnackbar('Error al eliminar: ' + err.message);
                    setSeveridadSnackbar('error');
                    setSnackbarAbierto(true);
                }
            }
        } else {
            setMensajeSnackbar('No tienes permiso para eliminar.');
            setSeveridadSnackbar('warning');
            setSnackbarAbierto(true);
        }
    }, [tupaFormats, currentUser, userRole]);
    const handleAnularClick = useCallback(async (id) => {
        // Integración con anulación de TUPA (pero como es lista, simular o navegar)
        // Por simplicidad, navegar al editor para anular allí
        const formato = tupaFormats.find(f => f.id === id);
        if (formato) {
            const searchTypeParam = formato.codigo ? 'codigo' : 'id';
            navigate(`/tupa?searchType=${searchTypeParam}&codeSearch=${encodeURIComponent(formato.codigo || id)}&mode=edit`);
            setMensajeSnackbar('Abra el editor para anular el formato.');
            setSeveridadSnackbar('info');
            setSnackbarAbierto(true);
        }
    }, [tupaFormats, navigate]);
    const mapeoEstados = {
        'active': { label: 'Activo', color: 'success' },
        'draft': { label: 'Borrador', color: 'warning' },
        'cancelled': { label: 'Anulado', color: 'error' }
    };
    // Agregado: Función para exportar a Excel
    const exportToExcel = useCallback(() => {
        if (tupaFormats.length === 0) {
            setMensajeSnackbar('No hay datos para exportar.');
            setSeveridadSnackbar('warning');
            setSnackbarAbierto(true);
            return;
        }

        const headers = [
            'ID', 'Código', 'Tipo Procedimiento', 'Expediente Inicial', 'Nombre Comercial', 'RUC', 'Propietario', 'Estado', 'Fecha Creación', 'Fecha Actualización'
        ];

        if (userRole === 'admin') {
            headers.push('Creado Por');
        }

        const data = tupaFormats.map(row => [
            row.id,
            row.codigo || 'Borrador',
            row.tipoProcedimientoDisplay || 'N/D',
            row.nroExpedienteInicial || 'N/D',
            row.nombreComercial || 'N/D',
            row.ruc || 'N/D',
            row.propietario || 'N/D',
            mapeoEstados[row.status]?.label || row.status,
            row.createdAtDisplay,
            row.updatedAtDisplay,
            ...(userRole === 'admin' ? [getCreatedByDisplay(row)] : [])
        ]);

        const ws = XLSX.utils.aoa_to_sheet([headers, ...data]);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Formatos TUPA');
        const fileName = `Formatos_TUPA_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(wb, fileName);

        setMensajeSnackbar(`Archivo ${fileName} exportado con éxito.`);
        setSeveridadSnackbar('success');
        setSnackbarAbierto(true);
    }, [tupaFormats, userRole, mapeoEstados, getCreatedByDisplay]);
    const handleCerrarDialogo = useCallback(() => {
        setDialogoAbierto(false);
        setFormatoSeleccionado(null);
    }, []);
    // Funciones para ordenamiento
    const handleRequestSort = (property) => {
        const isAsc = sortBy === property && sortOrder === 'asc';
        setSortOrder(isAsc ? 'desc' : 'asc');
        setSortBy(property);
    };
    // Filtrar y ordenar datos
    const sortedFormats = React.useMemo(() => {
        let sorted = [...tupaFormats];
        sorted.sort((a, b) => {
            let aValue, bValue;
            if (sortBy === 'createdAtDisplay' || sortBy === 'updatedAtDisplay') {
                const dateField = sortBy === 'createdAtDisplay' ? 'createdAt' : 'updatedAt';
                aValue = a[dateField] ? a[dateField].getTime() : (sortOrder === 'asc' ? Infinity : -Infinity);
                bValue = b[dateField] ? b[dateField].getTime() : (sortOrder === 'asc' ? Infinity : -Infinity);
            } else {
                aValue = a[sortBy] ?? '';
                bValue = b[sortBy] ?? '';
            }
            if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
            if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });
        return sorted.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
    }, [tupaFormats, sortOrder, sortBy, page, rowsPerPage]);
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };
    if (!userRole || userRole === 'unauthorized') {
        return (
            <Container sx={{ 
                mt: 4, 
                backgroundColor: 'var(--color-bg-content)', 
                borderRadius: 'var(--border-radius-md)', 
                boxShadow: 'var(--shadow-sm)',
                p: 3 
            }}>
                <Alert severity="error">Acceso denegado. No tienes permisos para ver esta página.</Alert>
                <Button variant="contained" color="primary" onClick={handleCerrarSesion} sx={{ mt: 2 }}>
                    Cerrar Sesión
                </Button>
            </Container>
        );
    }
    if (cargando) {
        return (
            <Container sx={{ 
                mt: 4, 
                display: 'flex', 
                justifyContent: 'center', 
                alignItems: 'center', 
                minHeight: '80vh',
                backgroundColor: 'var(--color-bg-page)' 
            }}>
                <CircularProgress />
                <Typography variant="h6" sx={{ ml: 2, color: 'var(--color-text-primary)' }}>Cargando datos...</Typography>
            </Container>
        );
    }
    if (errorMensaje) {
        return (
            <Container sx={{ 
                mt: 4,
                backgroundColor: 'var(--color-bg-content)', 
                borderRadius: 'var(--border-radius-md)', 
                boxShadow: 'var(--shadow-sm)',
                p: 3 
            }}>
                <Alert severity="error">{errorMensaje}</Alert>
                <Button variant="contained" color="primary" onClick={() => window.location.reload()} sx={{ mt: 2 }}>
                    Reintentar
                </Button>
            </Container>
        );
    }
    const subtitulo = userRole === 'admin' ? 'Vista Administrador - Todos los formatos' : 'Mis Formatos (Químico)';
    return (
        <ThemeProvider theme={temaPersonalizado}>
            <Container maxWidth="xl" sx={{ 
                mt: 4, 
                mb: 4, 
                backgroundColor: 'var(--color-bg-page)', 
                borderRadius: 'var(--border-radius-md)', 
                boxShadow: 'var(--shadow-sm)',
                p: { xs: 2, sm: 3 } 
            }}>
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center', 
                    mb: 3,
                    backgroundColor: 'var(--color-bg-content)',
                    p: 3,
                    borderRadius: 'var(--border-radius-md)',
                    boxShadow: 'var(--shadow-sm)',
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: { xs: 2, sm: 0 },
                    alignItems: { xs: 'stretch', sm: 'center' }
                }}>
                    <Box>
                        <Typography 
                            variant="h4" 
                            component="h1"
                            className="dashboard-title"
                        >
                            Gestión de Formatos TUPA
                        </Typography>
                        <Typography 
                            variant="subtitle1" 
                            color="text.secondary"
                            sx={{ color: 'var(--color-text-secondary)' }}
                        >
                            {subtitulo} - Total: {tupaFormats.length} registros
                        </Typography>
                    </Box>
                    {(userRole === 'admin' || userRole === 'quimico') && (
                        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, alignItems: { xs: 'stretch', sm: 'center' } }}>
                            <Button 
                                color="secondary" 
                                startIcon={<DownloadIcon />} 
                                onClick={exportToExcel}
                                sx={{ 
                                    alignSelf: { xs: 'center', sm: 'auto' },
                                    minWidth: { xs: '100%', sm: 'auto' }
                                }}
                            >
                                Exportar Excel
                            </Button>
                            <Button 
                                color="primary" 
                                startIcon={<AddIcon />} 
                                onClick={handleCrearClick}
                                sx={{ 
                                    alignSelf: { xs: 'center', sm: 'auto' },
                                    minWidth: { xs: '100%', sm: 'auto' }
                                }}
                            >
                                Nuevo Formato
                            </Button>
                        </Box>
                    )}
                </Box>
                <Snackbar open={snackbarAbierto} autoHideDuration={6000} onClose={handleCerrarSnackbar}>
                    <Alert onClose={handleCerrarSnackbar} severity={severidadSnackbar} sx={{ width: '100%' }}>
                        {mensajeSnackbar}
                    </Alert>
                </Snackbar>
                <Box sx={{ width: '100%' }}>
                    {tupaFormats.length === 0 && !cargando && userRole === 'quimico' ? (
                        <Box sx={{ 
                            p: 3, 
                            textAlign: 'center',
                            backgroundColor: 'var(--color-bg-content-alt)',
                            borderRadius: 'var(--border-radius-md)',
                            boxShadow: 'var(--shadow-sm)'
                        }}>
                            <Typography variant="h6" sx={{ color: 'var(--color-text-primary)' }}>No tienes formatos TUPA registrados aún.</Typography>
                            <Typography variant="body1" sx={{ mt: 1, color: 'var(--color-text-secondary)' }}>Crea uno nuevo para empezar.</Typography>
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={handleCrearClick}
                                sx={{ mt: 2 }}
                            >
                                Crear Nuevo Formato
                            </Button>
                        </Box>
                    ) : (
                        <>
                            <TableContainer component={Paper} sx={{ overflowX: 'auto' }}>
                                <Table sx={{ minWidth: 650 }} aria-label="tabla de formatos TUPA">
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>
                                                <TableSortLabel
                                                    active={sortBy === 'id'}
                                                    direction={sortBy === 'id' ? sortOrder : 'asc'}
                                                    onClick={() => handleRequestSort('id')}
                                                >
                                                    ID
                                                </TableSortLabel>
                                            </TableCell>
                                            <TableCell>
                                                <TableSortLabel
                                                    active={sortBy === 'codigo'}
                                                    direction={sortBy === 'codigo' ? sortOrder : 'asc'}
                                                    onClick={() => handleRequestSort('codigo')}
                                                >
                                                    Código
                                                </TableSortLabel>
                                            </TableCell>
                                            <TableCell>
                                                <TableSortLabel
                                                    active={sortBy === 'tipoProcedimientoDisplay'}
                                                    direction={sortBy === 'tipoProcedimientoDisplay' ? sortOrder : 'asc'}
                                                    onClick={() => handleRequestSort('tipoProcedimientoDisplay')}
                                                >
                                                    Tipo Procedimiento
                                                </TableSortLabel>
                                            </TableCell>
                                            <TableCell>
                                                <TableSortLabel
                                                    active={sortBy === 'nroExpedienteInicial'}
                                                    direction={sortBy === 'nroExpedienteInicial' ? sortOrder : 'asc'}
                                                    onClick={() => handleRequestSort('nroExpedienteInicial')}
                                                >
                                                    Expediente Inicial
                                                </TableSortLabel>
                                            </TableCell>
                                            <TableCell>
                                                <TableSortLabel
                                                    active={sortBy === 'nombreComercial'}
                                                    direction={sortBy === 'nombreComercial' ? sortOrder : 'asc'}
                                                    onClick={() => handleRequestSort('nombreComercial')}
                                                >
                                                    Nombre Comercial
                                                </TableSortLabel>
                                            </TableCell>
                                            <TableCell>RUC</TableCell>
                                            <TableCell>Propietario</TableCell>
                                            <TableCell>
                                                <TableSortLabel
                                                    active={sortBy === 'status'}
                                                    direction={sortBy === 'status' ? sortOrder : 'asc'}
                                                    onClick={() => handleRequestSort('status')}
                                                >
                                                    Estado
                                                </TableSortLabel>
                                            </TableCell>
                                            <TableCell>
                                                <TableSortLabel
                                                    active={sortBy === 'createdAtDisplay'}
                                                    direction={sortBy === 'createdAtDisplay' ? sortOrder : 'asc'}
                                                    onClick={() => handleRequestSort('createdAtDisplay')}
                                                >
                                                    Fecha Creación
                                                </TableSortLabel>
                                            </TableCell>
                                            <TableCell>Fecha Actualización</TableCell>
                                            {userRole === 'admin' && (
                                                <TableCell>Creado Por</TableCell>
                                            )}
                                            <TableCell>Acciones</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {sortedFormats.map((row) => (
                                            <TableRow
                                                key={row.id}
                                                sx={{ 
                                                    '&:last-child td, &:last-child th': { border: 0 },
                                                    '&:hover': { 
                                                        backgroundColor: 'var(--color-bg-content-alt)' 
                                                    }
                                                }}
                                                onDoubleClick={() => handleEditarClick(row.id, row.codigo)}
                                            >
                                                <TableCell sx={{ color: 'var(--color-text-primary)' }}>{row.id}</TableCell>
                                                <TableCell sx={{ color: 'var(--color-text-primary)' }}>{row.codigo || 'Borrador'}</TableCell>
                                                <TableCell sx={{ color: 'var(--color-text-primary)' }}>{row.tipoProcedimientoDisplay || 'N/D'}</TableCell>
                                                <TableCell sx={{ color: 'var(--color-text-primary)' }}>{row.nroExpedienteInicial || 'N/D'}</TableCell>
                                                <TableCell sx={{ color: 'var(--color-text-primary)' }}>{row.nombreComercial || 'N/D'}</TableCell>
                                                <TableCell sx={{ color: 'var(--color-text-primary)' }}>{row.ruc || 'N/D'}</TableCell>
                                                <TableCell sx={{ color: 'var(--color-text-primary)' }}>{row.propietario ? row.propietario.substring(0, 30) + '...' : 'N/D'}</TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={mapeoEstados[row.status]?.label || row.status}
                                                        color={mapeoEstados[row.status]?.color || 'default'}
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell sx={{ color: 'var(--color-text-primary)' }}>{row.createdAtDisplay}</TableCell>
                                                <TableCell sx={{ color: 'var(--color-text-primary)' }}>{row.updatedAtDisplay}</TableCell>
                                                {userRole === 'admin' && (
                                                    <TableCell sx={{ color: 'var(--color-text-primary)' }}>{getCreatedByDisplay(row)}</TableCell>
                                                )}
                                                <TableCell>
                                                    <IconButton onClick={() => handleVerClick(row.id, row.codigo)} sx={{ color: 'var(--color-text-secondary)' }}>
                                                        <VisibilityIcon />
                                                    </IconButton>
                                                    {(userRole === 'admin' || (userRole === 'quimico' && (row.createdBy === currentUser.uid || row.updatedBy === currentUser.uid))) && (
                                                        <>
                                                            <IconButton onClick={() => handleEditarClick(row.id, row.codigo)} sx={{ color: 'var(--color-primary)' }}>
                                                                <EditIcon />
                                                            </IconButton>
                                                            <IconButton onClick={() => handleEliminarClick(row.id)} color="error">
                                                                <DeleteIcon />
                                                            </IconButton>
                                                            {row.status !== 'cancelled' && (
                                                                <IconButton onClick={() => handleAnularClick(row.id)} color="secondary" sx={{ color: 'var(--color-warning)' }}>
                                                                    <CancelIcon />
                                                                </IconButton>
                                                            )}
                                                        </>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                            <TablePagination
                                rowsPerPageOptions={[5, 10, 25, 50]}
                                component="div"
                                count={tupaFormats.length}
                                rowsPerPage={rowsPerPage}
                                page={page}
                                onPageChange={handleChangePage}
                                onRowsPerPageChange={handleChangeRowsPerPage}
                                sx={{ 
                                    backgroundColor: 'var(--color-bg-content-alt)',
                                    borderTop: '1px solid var(--color-border)',
                                    '& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows': {
                                        color: 'var(--color-text-secondary)'
                                    }
                                }}
                            />
                        </>
                    )}
                </Box>
                {/* Diálogo simple para vista rápida (opcional, pero como navegamos al editor, lo removemos o lo usamos para info */}
                <Dialog open={dialogoAbierto} onClose={handleCerrarDialogo} maxWidth="md" fullWidth>
                    <DialogTitle sx={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-text-on-primary)' }}>
                        Detalles del Formato TUPA
                        <IconButton sx={{ position: 'absolute', right: 8, top: 8, color: 'var(--color-text-on-primary)' }} onClick={handleCerrarDialogo}>
                            <CloseIcon />
                        </IconButton>
                    </DialogTitle>
                    <DialogContent dividers sx={{ backgroundColor: 'var(--color-bg-content)' }}>
                        {formatoSeleccionado && (
                            <>
                                <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>Código:</strong> {formatoSeleccionado.codigo || 'Borrador'}</Typography>
                                <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>Tipo Procedimiento:</strong> {formatoSeleccionado.tipoProcedimientoDisplay || 'N/D'}</Typography>
                                <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>Expediente Inicial:</strong> {formatoSeleccionado.nroExpedienteInicial || 'N/D'}</Typography>
                                <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>Nombre Comercial:</strong> {formatoSeleccionado.nombreComercial || 'N/D'}</Typography>
                                <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>RUC:</strong> {formatoSeleccionado.ruc || 'N/D'}</Typography>
                                <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>Estado:</strong> {mapeoEstados[formatoSeleccionado.status]?.label || formatoSeleccionado.status}</Typography>
                                <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>Fecha Creación:</strong> {formatoSeleccionado.createdAtDisplay}</Typography>
                                {formatoSeleccionado.motivoAnulacion && (
                                    <>
                                        <Divider sx={{ my: 1, backgroundColor: 'var(--color-border)' }} />
                                        <Typography variant="subtitle2" sx={{ color: 'var(--color-text-primary)' }}>Anulación:</Typography>
                                        <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>Motivo:</strong> {formatoSeleccionado.motivoAnulacion}</Typography>
                                        <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>Por:</strong> {formatoSeleccionado.usuarioAnulacion}</Typography>
                                        <Typography sx={{ color: 'var(--color-text-primary)' }}><strong>Fecha:</strong> {formatoSeleccionado.fechaAnulacion}</Typography>
                                    </>
                                )}
                            </>
                        )}
                    </DialogContent>
                    <DialogActions sx={{ backgroundColor: 'var(--color-bg-content-alt)', justifyContent: 'flex-end' }}>
                        <Button onClick={handleCerrarDialogo} color="primary">
                            Cerrar
                        </Button>
                    </DialogActions>
                </Dialog>
            </Container>
        </ThemeProvider>
    );
};
export default AdminTUPAList;