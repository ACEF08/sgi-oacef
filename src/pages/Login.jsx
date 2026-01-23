import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/firebase';
import { Box, Typography, CircularProgress } from '@mui/material';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import logo from '@/assets/img/favicon-DEB5_csG.ico';
import './Login.css';

const Login = () => {
    const [email, setEmail] = useState(process.env.NODE_ENV === 'development' ? 'omctrabajo123@gmail.com' : '');
    const [password, setPassword] = useState(process.env.NODE_ENV === 'development' ? '123456' : '');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();

    const handleLogin = async (e) => {
        e.preventDefault();

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !password) {
            toast.error("Por favor, complete todos los campos.");
            return;
        }
        if (!emailRegex.test(email)) {
            toast.error("El formato del correo electrónico no es válido.");
            return;
        }

        setLoading(true);

        try {
            await login(email, password);
            toast.success('Inicio de sesión exitoso. Bienvenido!');
            if (process.env.NODE_ENV === 'development') {
                console.log('[Login] Login exitoso para:', email);
            }
        } catch (err) {
            let friendlyMessage = 'Ocurrió un error inesperado.';
            switch (err.code) {
                case 'auth/invalid-login-credentials':
                    friendlyMessage = 'El correo electrónico o la contraseña son incorrectos.';
                    break;
                case 'auth/user-not-found':
                    friendlyMessage = 'No se encontró un usuario con ese correo electrónico.';
                    break;
                case 'auth/wrong-password':
                    friendlyMessage = 'La contraseña es incorrecta. Por favor, intente de nuevo.';
                    break;
                case 'auth/invalid-email':
                    friendlyMessage = 'El formato del correo electrónico no es válido.';
                    break;
                case 'auth/too-many-requests':
                    friendlyMessage = 'Acceso bloqueado temporalmente debido a demasiados intentos fallidos.';
                    break;
                case 'auth/network-request-failed':
                    friendlyMessage = 'Error de conexión. Verifique su internet e intente de nuevo.';
                    break;
                default:
                    console.error("Error de autenticación:", err);
                    friendlyMessage = err.message || friendlyMessage;
                    break;
            }
            toast.error(friendlyMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleForgotPassword = async () => {
        if (!email) {
            toast.error('Ingrese su correo electrónico para restablecer la contraseña.');
            return;
        }
        try {
            await sendPasswordResetEmail(auth, email);
            toast.success('Se ha enviado un enlace para restablecer su contraseña. Revise su correo.');
        } catch (err) {
            toast.error('Error al enviar el correo de restablecimiento. Intente de nuevo.');
            console.error('Error en forgot password:', err);
        }
    };

    const togglePasswordVisibility = () => {
        setShowPassword(!showPassword);
    };

    return (
        <>
            <Box className="login-page-container">
                <Box className="login-card">
                    {/* Sección del formulario */}
                    <Box className="login-form-section">
                        <Box className="form-header login-header">
                            <img src={logo} alt="MINSA Logo" className="login-logo" />
                            <Typography 
                                variant="h4" 
                                component="h2" 
                                gutterBottom
                                className="form-header-title"
                            >
                                Bienvenido
                            </Typography>
                            <Typography variant="body1" className="form-header-subtitle">
                                Inicie sesión para acceder al sistema O-ACEF.
                            </Typography>
                        </Box>
                        
                        <form onSubmit={handleLogin} className="form-base login-form">
                            {/* Campo Email con Floating Label */}
                            <div className="form-group floating">
                                <input
                                    id="email"
                                    type="email"
                                    className="form-control"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={loading}
                                    autoComplete="email"
                                    placeholder=" "
                                />
                                <label htmlFor="email">Correo Electrónico *</label>
                            </div>

                            {/* Campo Password con Floating Label y Toggle */}
                            <div className="form-group floating password-group">
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    className="form-control"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    disabled={loading}
                                    autoComplete="current-password"
                                    placeholder=" "
                                />
                                <label htmlFor="password">Contraseña *</label>
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={togglePasswordVisibility}
                                    disabled={loading}
                                >
                                    {showPassword ? (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M12 7c2.76 0 5 2.24 5 5 0 .65-.13 1.26-.36 1.83l2.92 2.92c1.51-1.26 2.7-2.89 3.43-4.75-1.73-4.39-6-7.5-11-7.5-1.4 0-2.74.25-3.98.7l2.16 2.16C10.74 7.13 11.35 7 12 7zM2 4.27l2.28 2.28.46.46C3.08 8.3 1.78 10.02 1 12c1.73 4.39 6 7.5 11 7.5 1.55 0 3.03-.3 4.38-.84l.42.42L19.73 22 21 20.73 3.27 3 2 4.27zM7.53 9.8l1.55 1.55c-.05.21-.08.43-.08.65 0 1.66 1.34 3 3 3 .22 0 .44-.03.65-.08l1.55 1.55c-.67.33-1.41.53-2.2.53-2.76 0-5-2.24-5-5 0-.79.2-1.53.53-2.2zm4.31-.78l3.15 3.15.02-.16c0-1.66-1.34-3-3-3l-.17.01z"/>
                                        </svg>
                                    ) : (
                                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/>
                                        </svg>
                                    )}
                                </button>
                            </div>

                            <Box className="form-actions">
                                <div className="forgot-password-link">
                                    <button
                                        type="button"
                                        className="btn-link"
                                        onClick={handleForgotPassword}
                                        disabled={loading}
                                    >
                                        ¿Olvidaste tu contraseña?
                                    </button>
                                </div>
                                
                                {loading && (
                                    <div className="loading-state">
                                        <div className="spinner"></div>
                                        <Typography variant="body2" sx={{ color: 'var(--color-text-secondary)' }}>
                                            Iniciando sesión...
                                        </Typography>
                                    </div>
                                )}
                            </Box>

                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary login-button"
                            >
                                {loading ? 'Iniciando Sesión...' : 'Iniciar Sesión'}
                            </button>
                        </form>
                    </Box>

                    {/* Sección de imagen */}
                    <Box className="login-image-section">
                        <Box className="image-text-overlay">
                            <Typography 
                                variant="h3" 
                                component="h1" 
                                gutterBottom 
                                sx={{ 
                                    fontWeight: 'bold',
                                    fontFamily: "'Roboto', sans-serif",
                                    fontSize: '2.5rem',
                                    lineHeight: 1.2,
                                    color: 'var(--color-text-on-primary)',
                                    mb: '1rem'
                                }}
                            >
                                Sistema Integrado de Gestión
                            </Typography>
                            <Typography 
                                variant="body1" 
                                sx={{ 
                                    maxWidth: 300,
                                    lineHeight: 1.6,
                                    color: 'var(--color-text-on-primary-muted)'
                                }}
                            >
                                Tu plataforma centralizada para la gestión de expedientes y control de calidad farmacéutica.
                            </Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
                style={{ fontFamily: "'Roboto', sans-serif" }}
            />
        </>
    );
};

export default Login;