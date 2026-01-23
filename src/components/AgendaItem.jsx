import React from 'react';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import './AgendaItem.css';

const AgendaItem = ({ item, isAdmin }) => { // Recibimos la prop isAdmin
    const handleDelete = async () => {
        if (!window.confirm('¿Estás seguro de que quieres eliminar este evento?')) return;
        try {
            await deleteDoc(doc(db, 'agenda', item.id));
        } catch (error) {
            console.error('Error deleting document: ', error);
        }
    };

    return (
        <div className="agenda-item">
            <div className="item-content">
                <h3>{item.title}</h3>
                <p><strong>Tipo:</strong> {item.eventType}</p>
                <p>{item.description}</p>
                {item.link && <a href={item.link} target="_blank" rel="noopener noreferrer">Enlace</a>}
                <span>{item.date} a las {item.time}</span>
            </div>
            {/* Mostramos el botón de eliminar SOLO si es admin */}
            {isAdmin && <button onClick={handleDelete} className="delete-button">Eliminar</button>}
        </div>
    );
};

export default AgendaItem;
