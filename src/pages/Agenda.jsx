import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import AgendaItem from '../components/AgendaItem';
import AddAgendaItem from '../components/AddAgendaItem';
import { useAuth } from '../context/AuthContext'; // Importamos el hook de autenticación
import './Agenda.css';

const Agenda = () => {
    const [agendaItems, setAgendaItems] = useState([]);
    const [todaysAlerts, setTodaysAlerts] = useState([]);
    const { user } = useAuth(); // Obtenemos la información del usuario actual

    useEffect(() => {
        const q = query(collection(db, 'agenda'), orderBy('date', 'desc'), orderBy('time', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            setAgendaItems(items);

            const today = new Date().toISOString().slice(0, 10);
            const alerts = items.filter(item => item.date === today);
            setTodaysAlerts(alerts);
        });

        return () => unsubscribe();
    }, []);

    // Verificamos si el rol del usuario es 'admin'
    const isAdmin = user?.role === 'admin';

    return (
        <div className="agenda-container">
            <h1 className="agenda-header">Agenda de Eventos</h1>

            {/* Mostramos el formulario de registro SOLO si es admin */}
            {isAdmin && <AddAgendaItem />}

            {todaysAlerts.length > 0 && (
                <div className="todays-alerts">
                    <h2 className="alerts-header">Alertas para Hoy</h2>
                    {todaysAlerts.map(item => (
                        <AgendaItem key={item.id} item={item} isAdmin={isAdmin} />
                    ))}
                </div>
            )}

            <div className="agenda-list">
                <h2 className="list-header">Todos los Eventos</h2>
                {agendaItems.map(item => (
                    // Pasamos la prop 'isAdmin' a cada item de la agenda
                    <AgendaItem key={item.id} item={item} isAdmin={isAdmin} />
                ))}
            </div>
        </div>
    );
};

export default Agenda;
