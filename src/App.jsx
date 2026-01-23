
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '@/pages/Login';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { Box, CircularProgress, Typography } from '@mui/material';
import {
  Inicio,
  RegistroExpedientes,
  DashboardExpedientes,
  Trabajadores,
  RegistroQFDIRIS,
  InformesTecnicos,
  ControlOCI,
  Consultas,
  AnalisisEstadistico,
  Configuracion,
  Agenda,
  EEFFPublicos,
  Geolocalizacion,
  RegistroUsuarios,
  AdminTUPAList,
  Tupa,
  AdminExpedientes,
  AdminSelectors,
} from '@/pages/index.jsx';
import './App.css';

const ProtectedRoute = ({ children, roles = null }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const userRole = user?.role;

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>Cargando...</Typography>
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(userRole)) {
    return <Navigate to="/inicio" replace />;
  }

  return children;
};

const AppRoutes = () => {
  const { isAuthenticated, user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (loading) return;

    const initialRedirectDone = sessionStorage.getItem('initialRedirectDone');

    if (isAuthenticated) {
      if (!initialRedirectDone) {
        const desiredPath = user?.role === 'admin' ? '/admin-tupa' : '/inicio';
        navigate(desiredPath, { replace: true });
        sessionStorage.setItem('initialRedirectDone', 'true');
      }
    } else {
      sessionStorage.removeItem('initialRedirectDone');
      if (location.pathname !== '/login') {
        navigate('/login', { replace: true });
      }
    }
  }, [isAuthenticated, loading, user, navigate, location.pathname]);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState('light');

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    document.documentElement.setAttribute('data-theme', newTheme);
    console.log('Theme toggled to:', newTheme);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
        <CircularProgress />
        <Typography variant="h6" sx={{ mt: 2 }}>Inicializando aplicación...</Typography>
      </Box>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to="/inicio" replace />} />
      <Route
        path="/*"
        element={(
          <ProtectedRoute>
            <Layout
              sidebarCollapsed={sidebarCollapsed}
              toggleSidebar={toggleSidebar}
              toggleTheme={toggleTheme}
              theme={theme}
            >
              <Routes>
                <Route path="/inicio" element={<Inicio />} />
                <Route path="/solicitudes/registro-expedientes/:id?" element={<RegistroExpedientes />} />
                <Route path="/admin-expedientes" element={<ProtectedRoute roles={['admin', 'quimico']}><AdminExpedientes /></ProtectedRoute>} />
                <Route path="/dashboard-expedientes" element={<DashboardExpedientes />} />
                <Route path="/trabajadores" element={<Trabajadores />} />
                <Route path="/registro-qf-diris" element={<RegistroQFDIRIS />} />
                <Route path="/informes-tecnicos" element={<InformesTecnicos />} />
                <Route path="/control-oci" element={<ControlOCI />} />
                <Route path="/consultas" element={<Consultas />} />
                <Route path="/analisis-estadistico" element={<AnalisisEstadistico />} />
                <Route path="/configuracion" element={<Configuracion />} />
                <Route path="/agenda" element={<Agenda />} />
                <Route path="/eeff-publicos" element={<EEFFPublicos />} />
                <Route path="/geolocalizacion" element={<Geolocalizacion />} />
                <Route path="/registro-usuarios" element={<RegistroUsuarios />} />
                <Route path="/admin-tupa" element={<ProtectedRoute roles={['admin', 'quimico']}><AdminTUPAList /></ProtectedRoute>} />
                <Route path="/tupa" element={<Tupa />} />
                <Route path="/admin-selectors" element={<ProtectedRoute roles={['admin']}><AdminSelectors /></ProtectedRoute>} />
                <Route path="*" element={<Navigate to="/inicio" replace />} />
              </Routes>
            </Layout>
          </ProtectedRoute>
        )}
      />
    </Routes>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
};

export default App;
