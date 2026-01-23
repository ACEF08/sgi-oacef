import React, { useState, useEffect, useCallback } from 'react';
import { db, storage } from '@/firebase';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import FormInput from '@/components/common/FormInput';
import FormDatePicker from '@/components/common/FormDatePicker';
import Icon from '@/components/common/Icon';
import './FormularioDirectivas.css';

const initialFormState = {
    codigo: '',
    nombre: '',
    descripcion: '',
    fechaPublicacion: null,
    archivoUrl: ''
};

const isValidDate = (date) => date instanceof Date && !isNaN(date);

const FormularioDirectivas = () => {
  const [directivas, setDirectivas] = useState([]);
  const [formData, setFormData] = useState(initialFormState);
  const [file, setFile] = useState(null);
  const [isEditing, setIsEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'directivas'), (snapshot) => {
      const data = snapshot.docs.map(doc => {
        const docData = doc.data();
        const fecha = docData.fechaPublicacion?.toDate ? docData.fechaPublicacion.toDate() : null;
        return { id: doc.id, ...docData, fechaPublicacion: fecha };
      });
      setDirectivas(data);
    });
    return () => unsubscribe();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files[0]) {
        setFile(e.target.files[0]);
    }
  };

  const handleInputChange = useCallback((e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.nombre || !formData.codigo) {
      alert('Por favor, complete el nombre y el código de la directiva.');
      return;
    }
    setIsLoading(true);

    let archivoUrl = formData.archivoUrl;
    if (file) {
      const storageRef = ref(storage, `directivas/${Date.now()}_${file.name}`);
      await uploadBytes(storageRef, file);
      archivoUrl = await getDownloadURL(storageRef);
    }

    const dataToSave = {
      ...formData,
      archivoUrl,
      fechaPublicacion: isValidDate(formData.fechaPublicacion) ? formData.fechaPublicacion : null
    };

    try {
      if (isEditing) {
        const docRef = doc(db, 'directivas', isEditing);
        await updateDoc(docRef, dataToSave);
        alert('Directiva actualizada con éxito.');
      } else {
        await addDoc(collection(db, 'directivas'), dataToSave);
        alert('Directiva guardada con éxito.');
      }
      cancelAction();
    } catch (error) {
      console.error("Error al guardar la directiva: ", error);
      alert("Hubo un error al guardar la directiva.");
    }
    setIsLoading(false);
  };

  const handleEdit = (directiva) => {
    setIsEditing(directiva.id);
    setFormData({
        codigo: directiva.codigo,
        nombre: directiva.nombre,
        descripcion: directiva.descripcion,
        fechaPublicacion: directiva.fechaPublicacion ? new Date(directiva.fechaPublicacion) : null,
        archivoUrl: directiva.archivoUrl || ''
    });
    setFile(null);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de que desea eliminar esta directiva?')) {
      try {
        await deleteDoc(doc(db, 'directivas', id));
        alert('Directiva eliminada.');
      } catch (error) {
        console.error("Error al eliminar la directiva: ", error);
        alert("Error al eliminar la directiva.");
      }
    }
  };

  const cancelAction = () => {
    setIsEditing(null);
    setFormData(initialFormState);
    setFile(null);
    setShowForm(false);
  };

  return (
    <div className="container-fluid">
      <div className="row">
        <div className={`col-lg-4 ${showForm ? 'd-block' : 'd-none d-lg-block'}`}>
          <div className="p-4 bg-light rounded-3 shadow-sm border">
            <h4 className="mb-3 fw-semibold text-primary">{isEditing ? 'Editar Directiva' : 'Agregar Directiva'}</h4>
            <form onSubmit={handleSubmit}>
                <FormInput id="nombre" name="nombre" label="Nombre de la Directiva" value={formData.nombre} onChange={handleInputChange} required />
                <FormInput id="codigo" name="codigo" label="Código" value={formData.codigo} onChange={handleInputChange} required />
                <div className="form-floating my-3">
                    <textarea className="form-control" id="descripcion" name="descripcion" value={formData.descripcion} onChange={handleInputChange} placeholder="descripción" style={{ height: '100px' }}></textarea>
                    <label htmlFor="descripcion" className="px-3">Descripción</label>
                </div>
                <FormDatePicker
                    id="fechaPublicacion"
                    label="Fecha de Publicación"
                    selected={formData.fechaPublicacion}
                    onChange={handleInputChange}
                />
                <div className="my-3">
                    <label htmlFor="archivo" className="form-label fw-semibold">Adjuntar Documento (PDF)</label>
                    <input className="form-control" type="file" id="archivo" onChange={handleFileChange} accept=".pdf" />
                </div>
                <div className="d-flex justify-content-end gap-2 mt-4">
                    <button type="button" className="btn btn-secondary" onClick={cancelAction} disabled={isLoading}><Icon name="FaTimes" className="me-2" />Cancelar</button>
                    <button type="submit" className="btn btn-primary" disabled={isLoading}>
                        {isLoading ? <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span> : <Icon name="FaSave" className="me-2" />}
                        {isEditing ? 'Actualizar' : 'Guardar'}
                    </button>
                </div>
            </form>
          </div>
        </div>

        <div className={showForm ? 'col-lg-8' : 'col-12'}>
             {!showForm && (
                <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary mb-3">
                    <Icon name="FaPlus" className="me-2" />Nueva Directiva
                </button>
            )}
          <h5 className="text-dark mb-3"><Icon name="FaList" className="me-2" />Directivas Registradas</h5>
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-light">
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Fecha</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {directivas.map((d) => (
                  <tr key={d.id}>
                    <td><span className="badge bg-primary bg-opacity-10 text-primary">{d.codigo}</span></td>
                    <td>{d.nombre}</td>
                    <td>{isValidDate(d.fechaPublicacion) ? d.fechaPublicacion.toLocaleDateString('es-ES') : 'N/A'}</td>
                    <td className="d-flex gap-2">
                        {d.archivoUrl && (
                            <a href={d.archivoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-sm btn-outline-info" title="Ver Documento">
                                <Icon name="FaEye" />
                            </a>
                        )}
                        <button onClick={() => handleEdit(d)} className="btn btn-sm btn-outline-primary" title="Editar"><Icon name="FaEdit" /></button>
                        <button onClick={() => handleDelete(d.id)} className="btn btn-sm btn-outline-danger" title="Eliminar"><Icon name="FaTrash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormularioDirectivas;
