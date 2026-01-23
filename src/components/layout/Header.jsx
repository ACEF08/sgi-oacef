import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { db } from '@/firebase';
import { collection, query, where, onSnapshot, getDocs, limit } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import './Header.css';

const Header = ({ toggleSidebar, toggleTheme, theme }) => {
    // --- Estados y Refs para menús desplegables ---
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [notificationPanelOpen, setNotificationPanelOpen] = useState(false);
    const [searchPanelOpen, setSearchPanelOpen] = useState(false);
    const dropdownRef = useRef(null);
    const notificationRef = useRef(null);
    const searchRef = useRef(null);

    // --- Estados para datos ---
    const [notifications, setNotifications] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // --- Efecto para obtener las notificaciones de la agenda ---
    useEffect(() => {
        if (!user) return;
        const today = new Date().toISOString().slice(0, 10);
        const q = query(collection(db, 'agenda'), where('date', '==', today));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const todaysEvents = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setNotifications(todaysEvents);
        }, error => {
            console.error("Error al obtener notificaciones: ", error);
        });
        return () => unsubscribe();
    }, [user]);

    // --- Efecto para manejar la búsqueda en tiempo real ---
    useEffect(() => {
        const handleSearch = async () => {
            if (searchTerm.trim() === '' || searchTerm.length < 2) {
                setSearchResults([]);
                setSearchPanelOpen(false);
                return;
            }
            setIsSearching(true);
            
            const searchTermLower = searchTerm.toLowerCase();
            const q = query(
                collection(db, 'formatosTupa'),
                where('keywords', 'array-contains', searchTermLower),
                limit(10)
            );

            try {
                const querySnapshot = await getDocs(q);
                const results = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                setSearchResults(results);
                setSearchPanelOpen(true);
            } catch (error) {
                console.error("Error al buscar documentos:", error);
                // Posiblemente falte el índice en Firestore para 'keywords'
            }
            setIsSearching(false);
        };

        const debounceTimeout = setTimeout(() => {
            handleSearch();
        }, 300);

        return () => clearTimeout(debounceTimeout);
    }, [searchTerm]);

    // --- Efecto para cerrar menús/paneles al hacer clic fuera ---
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setDropdownOpen(false);
            if (notificationRef.current && !notificationRef.current.contains(event.target)) setNotificationPanelOpen(false);
            if (searchRef.current && !searchRef.current.contains(event.target)) setSearchPanelOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error("Error al cerrar sesión:", error);
        }
    };

    const handleResultClick = (id) => {
        setSearchPanelOpen(false);
        // navigate(`/formatos/${id}`);
        console.log(`Navegar al formato con ID: ${id}`);
    };

    return (
        <header className="main-header">
            <div className="header-left">
                 <button className="toggle-button" onClick={toggleSidebar} aria-label="Toggle sidebar">
                    <i className="fas fa-bars"></i>
                </button>
                <span className="header-title">O-ACEF</span>
            </div>

            <div className="header-search" ref={searchRef}>
                <div className="input-group">
                    <span className="input-group-text"><i className="fas fa-search"></i></span>
                    <input 
                        type="text" 
                        className="form-control" 
                        placeholder="Buscar expedientes, informes..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onFocus={() => searchTerm.length > 1 && setSearchPanelOpen(true)}
                    />
                </div>
                
                <div className={`search-results-panel ${searchPanelOpen ? 'show' : ''}`}>
                    {isSearching && <div className="search-feedback">Buscando...</div>}
                    {!isSearching && searchResults.length === 0 && searchTerm.length > 1 && (
                        <div className="search-feedback">No se encontraron resultados.</div>
                    )}
                    {searchResults.map(result => (
                        <div key={result.id} className="search-result-item" onClick={() => handleResultClick(result.id)}>
                            <i className="fas fa-file-alt result-icon"></i>
                            <div className="result-content">
                                <span className="result-title">{result.nombre}</span>
                                <span className="result-description">{result.descripcion || 'Sin descripción'}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="header-right">
                <div className="theme-switch-wrapper">
                     <a className="nav-link" onClick={toggleTheme} role="button" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}>
                        <i className={`fas ${theme === 'light' ? 'fa-moon' : 'fa-sun'}`}></i>
                    </a>
                </div>

                <div className="notification-wrapper" ref={notificationRef}>
                    <button onClick={() => setNotificationPanelOpen(!notificationPanelOpen)} className="notification-button">
                         <i className="fas fa-bell notification-bell"></i>
                         {notifications.length > 0 && (
                            <span className="notification-badge">{notifications.length}</span>
                        )}
                    </button>
                    <div className={`notification-panel ${notificationPanelOpen ? 'show' : ''}`}>
                        <div className="notification-header">
                            Eventos para Hoy ({notifications.length})
                        </div>
                        <div className="notification-body">
                            {notifications.length > 0 ? (
                                notifications.map(item => (
                                    <div key={item.id} className="notification-item">
                                        <div className={`notification-icon ${item.eventType?.toLowerCase()}`}>
                                            <i className="fas fa-calendar-check"></i>
                                        </div>
                                        <div className="notification-content">
                                            <span className="notification-title">{item.title}</span>
                                            <span className="notification-time">{item.time}</span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="notification-empty">
                                    No hay eventos programados para hoy.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {user && (
                    <div className="user-panel" ref={dropdownRef}>
                         <button onClick={() => setDropdownOpen(!dropdownOpen)} className="user-panel-button">
                            <img src={user.foto} alt={`Foto de ${user.nombres}`} className="user-avatar" />
                            <div className="user-info">
                                <span className="user-name">{`${user.nombres} ${user.apellidos}`}</span>
                                <span className="user-role">{user.cargo}</span>
                            </div>
                        </button>
                        <div className={`custom-user-menu ${dropdownOpen ? 'show' : ''}`}>
                            <div className="custom-menu-header">
                                <img src={user.foto} alt={`Foto de ${user.nombres}`} className="dropdown-avatar" />
                                <div className="dropdown-user-info">
                                    <span className="dropdown-user-name">{`${user.nombres} ${user.apellidos}`}</span>
                                    <span className="dropdown-user-email">{user.email}</span>
                                    <span className="dropdown-user-role">{user.cargo}</span>
                                </div>
                            </div>

                            <div className="custom-menu-body">
                                <a href="#" className="custom-menu-item">
                                    <i className='fas fa-user-circle'></i>
                                    <span>Mi Perfil</span>
                                </a>
                                <a href="#" className="custom-menu-item">
                                    <i className='fas fa-cog'></i>
                                    <span>Ajustes</span>
                                </a>
                                <div className="custom-menu-divider"></div>
                                <button onClick={handleLogout} className="custom-menu-item danger">
                                    <i className='fas fa-sign-out-alt'></i>
                                    <span>Cerrar Sesión</span>
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
