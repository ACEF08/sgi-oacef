import React from 'react';
import './FormInput.css';

const FormInput = ({ id, label, type = 'text', value, onChange, disabled, onInput, required }) => (
    <div className="form-group floating">
        <input
            type={type}
            id={id}
            name={id}
            placeholder=" " // El placeholder es importante para la animación de la etiqueta
            value={value}
            onChange={onChange}
            disabled={disabled}
            onInput={onInput}
            required={required}
        />
        <label htmlFor={id}>{label}</label>
    </div>
);

export default FormInput;
