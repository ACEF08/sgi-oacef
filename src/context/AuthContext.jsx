import React, { createContext, useState, useContext, useEffect } from 'react';
import { auth, db } from '@/firebase'; // Importamos las instancias de Firebase
import { 
    signInWithEmailAndPassword, 
    signOut, 
    onAuthStateChanged 
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true); // Estado para saber si se está cargando la sesión inicial

    useEffect(() => {
        // onAuthStateChanged es un observador que escucha los cambios en el estado de autenticación.
        // Es la forma recomendada y más segura de manejar las sesiones.
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    // Si hay un usuario de Firebase, buscamos su perfil en Firestore
                    const userDocRef = doc(db, 'users', firebaseUser.uid);
                    const userDocSnap = await getDoc(userDocRef);

                    if (userDocSnap.exists()) {
                        // Si el documento existe, combinamos los datos de auth y firestore
                        const firestoreData = userDocSnap.data();
                        const userData = {
                            uid: firebaseUser.uid,
                            email: firebaseUser.email,
                            ...firestoreData,
                            // Derivar 'role' automáticamente para consistencia (usado en Sidebar)
                            role: firestoreData.cargo?.toLowerCase() || 
                                  (firestoreData.isAdmin ? 'admin' : 'user') ||
                                  firestoreData.role?.toLowerCase() || 'user'
                        };
                        
                        // Log para debug (comenta en prod)
                        if (process.env.NODE_ENV === 'development') {
                            console.log('[AuthContext] Usuario cargado:', {
                                uid: userData.uid,
                                email: userData.email,
                                role: userData.role,
                                isAdmin: userData.isAdmin,
                                cargo: firestoreData.cargo
                            });
                        }
                        
                        setUser(userData);
                    } else {
                        // Si el usuario existe en Auth pero no en Firestore, lo deslogueamos
                        // para evitar un estado inconsistente.
                        console.error("Usuario autenticado pero no encontrado en Firestore.");
                        await signOut(auth);
                        setUser(null);
                    }
                } catch (error) {
                    console.error('Error al cargar datos de usuario desde Firestore:', error);
                    setUser(null);
                }
            } else {
                // No hay usuario logueado
                setUser(null);
            }
            setLoading(false); // Terminamos la carga inicial
        });

        // Se retorna una función de limpieza para cancelar la suscripción cuando el componente se desmonte
        return () => unsubscribe();
    }, []);

    const login = async (email, password) => {
        // La función de login ahora es asíncrona y puede arrojar errores
        // que serán capturados por el componente Login.jsx
        await signInWithEmailAndPassword(auth, email, password);
        // El resto de la lógica (obtener datos de firestore y setear el usuario)
        // ya es manejada por el observador onAuthStateChanged.
    };

    const logout = async () => {
        await signOut(auth);
        setUser(null);
    };

    const isAuthenticated = !!user;

    // No renderizamos nada hasta que se haya verificado el estado de autenticación inicial
    if (loading) {
        // Aquí podrías poner un componente de "Spinner" o "Loading..." a pantalla completa
        return <div>Cargando sesión...</div>;
    }

    return (
        <AuthContext.Provider value={{ isAuthenticated, user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    return useContext(AuthContext);
};