import React, { useCallback } from 'react';
import DatePicker, { registerLocale } from 'react-datepicker';
import es from 'date-fns/locale/es';
import './FormDatePicker.css';
import 'react-datepicker/dist/react-datepicker.css';

registerLocale('es', es);

const isValidDate = (date) => date instanceof Date && !isNaN(date);

const FormDatePicker = ({ id, label, selected, onChange, required = false }) => {
    const handleChange = useCallback((date) => {
        onChange({ target: { name: id, value: date } });
    }, [id, onChange]);

    // Comprobamos de forma fiable si hay un valor
    const hasValue = isValidDate(selected);

    // Construimos las clases dinámicamente para un control total
    const wrapperClassNames = [
        'form-group',
        'floating',
        'date-picker-wrapper',
        required && !hasValue ? 'required' : '',
        hasValue ? 'has-value' : '' // La clase clave para la solución
    ].filter(Boolean).join(' ');

    return (
        <div className={wrapperClassNames}>
            <DatePicker
                id={id}
                name={id}
                selected={selected}
                onChange={handleChange}
                dateFormat="dd/MM/yyyy"
                locale="es"
                className="date-picker-input"
                placeholderText=" "
            />
            <label htmlFor={id}>
                {label} {required && <span className="required-mark">*</span>}
            </label>
        </div>
    );
};

export default FormDatePicker;
