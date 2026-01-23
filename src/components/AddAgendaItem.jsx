import React, { useState } from 'react';
import { addDoc, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '@/context/AuthContext'; // Necesario para el ID del creador
import FormInput from './common/FormInput'; // Importamos el componente de input reutilizable
import './AddAgendaItem.css';

const AddAgendaItem = () => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [link, setLink] = useState('');
    const [date, setDate] = useState('');
    const [time, setTime] = useState('');
    const [eventType, setEventType] = useState('Reunión');
    const { user } = useAuth(); // Obtenemos el usuario para registrar quién crea el evento

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title || !date || !time || !user) {
            alert('Por favor, complete todos los campos obligatorios.');
            return;
        }

        try {
            await addDoc(collection(db, 'agenda'), {
                title,
                description,
                link,
                date,
                time,
                eventType,
                createdBy: user.uid, // Guardamos el ID del usuario que creó el evento
                createdAt: new Date(), // Guardamos la fecha de creación
            });
            // Limpiamos el formulario
            setTitle('');
            setDescription('');
            setLink('');
            setDate('');
            setTime('');
            setEventType('Reunión');
        } catch (error) {
            console.error('Error adding document: ', error);
            alert(`Error al agregar el evento: ${error.message}`);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="add-agenda-item-form">
            <FormInput 
                id="title"
                label="Título del Evento"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required 
            />

            <div className="form-group floating">
                <textarea 
                    id="description" 
                    placeholder=" " 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                />
                <label htmlFor="description">Descripción (Opcional)</label>
            </div>

            <FormInput 
                id="link"
                label="Enlace (Opcional)"
                type="url"
                value={link}
                onChange={(e) => setLink(e.target.value)}
            />
            
            <div className="form-group-inline">
                <div className="form-group floating" style={{ flex: 1 }}>
                     <select id="eventType" value={eventType} onChange={(e) => setEventType(e.target.value)} required>
                        <option value="Reunión">Reunión</option>
                        <option value="Capacitación">Capacitación</option>
                        <option value="Taller">Taller</option>
                        <option value="Seminario">Seminario</option>
                        <option value="Otro">Otro</option>
                    </select>
                    <label htmlFor="eventType">Tipo de Evento</label>
                </div>

                <FormInput 
                    id="date"
                    label="Fecha"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required 
                />

                <FormInput 
                    id="time"
                    label="Hora"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required 
                />
            </div>

            <button type="submit" className="submit-button">Agregar a la Agenda</button>
        </form>
    );
};

export default AddAgendaItem;
