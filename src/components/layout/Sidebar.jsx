// src/components/layout/Sidebar.jsx
import './Sidebar.css';
import { useState, useEffect, useCallback } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import logo from '@assets/img/favicon-DEB5_csG.ico';
import { useAuth } from '../../context/AuthContext'; // Import useAuth

const navLinks = [
  { id: 'inicio', to: '/inicio', icon: 'bx bx-home-alt', text: 'Inicio' },
  { id: 'dashboard', to: '/dashboard-expedientes', icon: 'bx bxs-dashboard', text: 'Dashboard Expedientes' },
  { id: 'analisis', to: '/analisis-estadistico', icon: 'bx bx-bar-chart-alt-2', text: 'Análisis Estadístico' },
  {
    id: 'expedientes',
    text: 'Expedientes',
    icon: 'bx bx-folder',
    children: [
      { id: 'registro-exp', to: '/solicitudes/registro-expedientes', icon: 'bx bxs-file-plus', text: 'Registro Expedientes' },
      { id: 'consultas', to: '/consultas', icon: 'bx bx-search', text: 'Consultas' },
      { id: 'informes', to: 'informes-tecnicos', icon: 'bx bx-file-find', text: 'Informes Técnicos' },
      { id: 'tupa', to: '/tupa', icon: 'bx bx-book', text: 'TUPA' },
    ],
  },
  {
    id: 'geolocalizacion',
    text: 'Geolocalización',
    icon: 'bx bx-map-alt',
    children: [
      { id: 'eeff', to: '/eeff-publicos', icon: 'bx bx-plus-medical', text: 'EE.FF. Públicos' },
      { id: 'mapa', to: '/geolocalizacion', icon: 'bx bx-map', text: 'Mapa General' },
    ],
  },
  {
    id: 'administracion',
    text: 'Administración',
    icon: 'bx bxs-user-account',
    children: [
      { id: 'trabajadores', to: '/trabajadores', icon: 'bx bx-group', text: 'Trabajadores' },
      { id: 'qf-diris', to: '/registro-qf-diris', icon: 'bx bx-user-pin', text: 'Registro QF-DIRIS' },
      { id: 'usuarios', to: '/registro-usuarios', icon: 'bx bx-user-plus', text: 'Registro Usuarios' },
      { id: 'oci', to: '/control-oci', icon: 'bx bx-task', text: 'Control OCI' },
      { id: 'agenda', to: '/agenda', icon: 'bx bx-calendar', text: 'Agenda' },
      { id: 'admin-tupa', to: '/admin-tupa', icon: 'bx bx-file', text: 'Gestión Formatos TUPA', roles: ['admin', 'quimico'] },
      { id: 'admin-expedientes', to: '/admin-expedientes', icon: 'bx bxs-inbox', text: 'Admin Expedientes', roles: ['admin', 'quimico'] },
      { id: 'admin-selectors', to: '/admin-selectors', icon: 'bx bx-list-check', text: 'Admin Selectors', roles: ['admin'] },
    ],
  },
  {
    id: 'sistema',
    text: 'Sistema',
    icon: 'bx bx-cog',
    children: [
      { id: 'config', to: '/configuracion', icon: 'bx bxs-cog', text: 'Configuración' },
    ],
  },
];

// COMPONENTE NavItem REFACTORIZADO (MÁS LIMPIO Y ACCESIBLE)
const NavItem = ({ link, isSidebarCollapsed, isOpen, onToggle, currentUserRole }) => {
  const location = useLocation();
  const hasChildren = link.children && link.children.length > 0;

  // Normalizar rol a minúsculas para matching case-insensitive
  const normalizedRole = currentUserRole ? currentUserRole.toString().toLowerCase() : null;
  const normalizedRoles = link.roles ? link.roles.map(r => r.toLowerCase()) : [];

  // Filtrado por roles: No renderizar si el usuario no tiene el rol requerido (o rol es null durante loading)
  if (normalizedRoles.length > 0 && (!normalizedRole || !normalizedRoles.includes(normalizedRole))) {
    // Log para debug (comenta en prod)
    if (process.env.NODE_ENV === 'development') {
      console.log(`[Sidebar] Ocultando "${link.text}" para rol: ${normalizedRole} (requerido: ${normalizedRoles.join(', ')})`);
    }
    return null;
  }

  const isChildActive = hasChildren && link.children.some((child) => location.pathname.startsWith(child.to));
  const isActive = !hasChildren && location.pathname.startsWith(link.to);

  if (hasChildren) {
    // Filtrar hijos autorizados (usando normalizedRole)
    const filteredChildren = link.children.filter(child => {
      const childNormalizedRoles = child.roles ? child.roles.map(r => r.toLowerCase()) : [];
      return childNormalizedRoles.length === 0 || (normalizedRole && childNormalizedRoles.includes(normalizedRole));
    });
    // Ocultar padre si no hay hijos autorizados
    if (filteredChildren.length === 0) return null;

    return (
      <li
        className={`nav-item ${isOpen ? 'menu-open' : ''} ${isChildActive ? 'active-section' : ''}`}
        role="menuitem"
        aria-haspopup={true}
        aria-expanded={isOpen}
      >
        <button
          type="button"
          onClick={onToggle}
          className="nav-link"
          aria-label={`${link.text} ${isOpen ? 'colapsar' : 'expandir'} menú`}
          title={isSidebarCollapsed ? link.text : ''}
        >
          <i className={`nav-icon ${link.icon}`} aria-hidden="true" />
          <span className="nav-text">{link.text}</span>
          <i className="right bx bx-chevron-right" aria-hidden="true" />
        </button>
        <ul className="nav nav-treeview" role="menu">
          {filteredChildren.map((child) => (
            <li className="nav-item" key={child.id} role="none">
              <NavLink
                to={child.to}
                className={({ isActive: childActive }) =>
                  `nav-link ${childActive ? 'active' : ''}`
                }
                title={isSidebarCollapsed ? child.text : ''}
                role="menuitem"
              >
                <i className={`nav-icon ${child.icon}`} aria-hidden="true" />
                <span className="nav-text">{child.text}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </li>
    );
  }

  return (
    <li className="nav-item" role="none">
      <NavLink
        to={link.to}
        className={({ isActive: active }) => `nav-link ${active ? 'active' : ''}`}
        title={isSidebarCollapsed ? link.text : ''}
        role="menuitem"
      >
        <i className={`nav-icon ${link.icon}`} aria-hidden="true" />
        <span className="nav-text">{link.text}</span>
      </NavLink>
    </li>
  );
};

// COMPONENTE Sidebar PRINCIPAL (OPTIMIZADO CON useCallback PARA RENDIMIENTO)
const Sidebar = ({ isSidebarCollapsed }) => {
  const location = useLocation();
  const [activeMenu, setActiveMenu] = useState(null);
  const { user, loading } = useAuth(); // Obtener usuario actual y estado de loading
  // Priorizar 'role' o fallback a 'cargo' (basado en tus datos de Firestore)
  const currentUserRole = user?.role || user?.cargo; // Ajusta si AuthContext no expone 'cargo'

  // Effect para detectar menú activo basado en ruta
  useEffect(() => {
    if (!loading && currentUserRole !== undefined) { 
      const activeParent = navLinks.find((link) =>
        link.children?.some((child) => location.pathname.startsWith(child.to))
      );
      setActiveMenu(activeParent ? activeParent.id : null);
    }
  }, [location.pathname, loading, currentUserRole]); 

  // Handler optimizado con useCallback
  const handleMenuToggle = useCallback((menuId) => {
    setActiveMenu((prevActiveMenu) => (prevActiveMenu === menuId ? null : menuId));
  }, []);

  // Effect para cerrar menús al colapsar sidebar
  useEffect(() => {
    if (isSidebarCollapsed) {
      setActiveMenu(null);
    }
  }, [isSidebarCollapsed]);

  // Log para debug (comenta en prod)
  if (process.env.NODE_ENV === 'development' && !loading) {
    console.log(`[Sidebar] Rol actual: "${currentUserRole}" (normalizado: "${currentUserRole?.toLowerCase()}")`);
  }

  // No renderizar sidebar hasta que el rol del usuario esté cargado (evita flickering)
  if (loading) {
    return null; 
  }

  return (
    <aside className="main-sidebar" aria-label="Navegación principal">
      <a href="/inicio" className="sidebar-header" aria-label="Ir al inicio">
        <img src={logo} alt="Logo SGI-OACEF" className="sidebar-logo" />
        {!isSidebarCollapsed && <span className="logo-text" aria-label="SGI-OACEF">SGI-OACEF</span>}
      </a>
      <div className="sidebar-menu">
        <nav className="mt-2" aria-label="Menú de navegación">
          <ul className="nav nav-pills nav-sidebar flex-column" role="menu" data-accordion="false">
            {navLinks.map((link) => (
              <NavItem
                key={link.id}
                link={link}
                isSidebarCollapsed={isSidebarCollapsed}
                isOpen={activeMenu === link.id}
                onToggle={() => handleMenuToggle(link.id)}
                currentUserRole={currentUserRole} // Pasar rol actual a NavItem
              />
            ))}
          </ul>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
