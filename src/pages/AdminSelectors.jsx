// AdminSelectors.jsx
import React, { useState, useEffect } from 'react';
import { db } from '../firebase'; // Assuming you have firebase configured in this file
import { collection, getDocs, doc, updateDoc, addDoc, deleteDoc } from 'firebase/firestore';

const AdminSelectors = () => {
    const [selectors, setSelectors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newSelector, setNewSelector] = useState({ name: '', options: '' });
    const [editStates, setEditStates] = useState({});

    const fetchSelectors = async () => {
        setLoading(true);
        const selectorsCollection = collection(db, 'selectors');
        const selectorsSnapshot = await getDocs(selectorsCollection);
        const selectorsList = selectorsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setSelectors(selectorsList);
        setLoading(false);
    };

    useEffect(() => {
        fetchSelectors();
    }, []);

    const handleNewSelectorChange = (e) => {
        const { name, value } = e.target;
        setNewSelector(prevState => ({ ...prevState, [name]: value }));
    };

    const handleAddSelector = async () => {
        if (!newSelector.name || !newSelector.options) {
            alert('Please fill both selector name and options.');
            return;
        }
        await addDoc(collection(db, 'selectors'), { 
            name: newSelector.name, 
            options: newSelector.options.split(',').map(s => s.trim()) 
        });
        setNewSelector({ name: '', options: '' });
        fetchSelectors();
    };

    const handleOptionChange = (selectorId, newOptions) => {
        setEditStates(prev => ({ ...prev, [selectorId]: newOptions }));
    };

    const handleUpdateSelector = async (selectorId) => {
        const selectorRef = doc(db, 'selectors', selectorId);
        await updateDoc(selectorRef, { options: editStates[selectorId].split(',').map(s => s.trim()) });
        setEditStates(prev => ({ ...prev, [selectorId]: undefined }));
        fetchSelectors();
    };

    const handleDeleteSelector = async (selectorId) => {
        const selectorRef = doc(db, 'selectors', selectorId);
        await deleteDoc(selectorRef);
        fetchSelectors();
    };
    
    const toggleEditMode = (selectorId, options) => {
        setEditStates(prev => ({ ...prev, [selectorId]: options.join(', ') }));
    };

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div className="container mt-4">
            <h2>Administer Selectors</h2>
            <div className="card mb-4">
                <div className="card-header">Add New Selector</div>
                <div className="card-body">
                    <div className="input-group mb-3">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Selector Name (e.g., tipoSolicitud)"
                            name="name"
                            value={newSelector.name}
                            onChange={handleNewSelectorChange}
                        />
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Options (comma-separated)"
                            name="options"
                            value={newSelector.options}
                            onChange={handleNewSelectorChange}
                        />
                        <button className="btn btn-primary" onClick={handleAddSelector}>Add Selector</button>
                    </div>
                </div>
            </div>

            {selectors.map(selector => (
                <div key={selector.id} className="card mb-3">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <strong>{selector.name}</strong>
                        <div>
                            <button className="btn btn-danger btn-sm" onClick={() => handleDeleteSelector(selector.id)}>Delete Selector</button>
                        </div>
                    </div>
                    <div className="card-body">
                        {editStates[selector.id] !== undefined ? (
                            <div className="input-group">
                                <input
                                    type="text"
                                    className="form-control"
                                    value={editStates[selector.id]}
                                    onChange={(e) => handleOptionChange(selector.id, e.target.value)}
                                />
                                <button className="btn btn-success" onClick={() => handleUpdateSelector(selector.id)}>Save</button>
                                <button className="btn btn-secondary" onClick={() => toggleEditMode(selector.id, selector.options)}>Cancel</button>
                            </div>
                        ) : (
                            <div className="d-flex justify-content-between align-items-center">
                                <p className="mb-0">{selector.options.join(', ')}</p>
                                <button className="btn btn-warning btn-sm" onClick={() => toggleEditMode(selector.id, selector.options)}>Edit Options</button>
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default AdminSelectors;