
import React, { createContext, useState, useCallback, useContext } from 'react';

const DataContext = createContext();

export const useData = () => useContext(DataContext);

export const DataProvider = ({ children }) => {
    const [consultasData, setConsultasData] = useState(null);
    const [ociData, setOciData] = useState(null);
    const [trabajadoresData, setTrabajadoresData] = useState(null);
    
    const [loading, setLoading] = useState({});

    const fetchData = useCallback(async (type) => {
        const URL_MAP = {
            consultas: 'https://script.google.com/macros/s/AKfycbzI_V0c90EQB7CPkzOC-0IMh9gIEBCRAbgBjuu6KdbNfo6rVVIWVigZb0j7aYtE6amq/exec?type=tramite',
            oci: 'https://script.google.com/macros/s/AKfycbzI_V0c90EQB7CPkzOC-0IMh9gIEBCRAbgBjuu6KdbNfo6rVVIWVigZb0j7aYtE6amq/exec?type=oci',
            trabajadores: 'https://script.google.com/macros/s/AKfycbzI_V0c90EQB7CPkzOC-0IMh9gIEBCRAbgBjuu6KdbNfo6rVVIWVigZb0j7aYtE6amq/exec?type=qfdiris'
        };

        const SETTER_MAP = {
            consultas: setConsultasData,
            oci: setOciData,
            trabajadores: setTrabajadoresData
        };

        const currentSetter = SETTER_MAP[type];
        const url = URL_MAP[type];

        setLoading(prev => ({ ...prev, [type]: true }));

        try {
            const finalUrl = url.includes('?') ? `${url}&t=${Date.now()}` : `${url}?t=${Date.now()}`;
            const res = await fetch(finalUrl);
            const json = await res.json();
            if (json.data && Array.isArray(json.data)) {
                currentSetter(json.data);
            }
        } catch (err) {
            console.error(`Error fetching ${type} data:`, err);
        } finally {
            setLoading(prev => ({ ...prev, [type]: false }));
        }
    }, []);

    const value = {
        consultasData,
        ociData,
        trabajadoresData,
        loading,
        fetchData
    };

    return (
        <DataContext.Provider value={value}>
            {children}
        </DataContext.Provider>
    );
};
