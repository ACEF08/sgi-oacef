
// index.js - Corrige la exportación de los nuevos módulos
import Inicio from './Inicio';
import RegistroExpedientes from './RegistroExpedientes';
import DashboardExpedientes from './DashboardExpedientes';
import Geolocalizacion from './Geolocalizacion';
import Tupa from './Tupa';
import AdminExpedientes from './AdminExpedientes';
import AdminTUPAList from './AdminTUPAList';
import AdminSelectors from './AdminSelectors.jsx';

// Importaciones de los nuevos componentes
import ControlOCI from './ControlOCI.jsx';
import Trabajadores from './Trabajadores.jsx';
import Consultas from './Consultas.jsx';
import Agenda from './Agenda.jsx';

// Placeholders para las páginas no implementadas
const RegistroQFDIRIS = () => <h2>Registro QF-DIRIS</h2>;
const InformesTecnicos = () => <h2>Informes Técnicos</h2>;
const AnalisisEstadistico = () => <h2>Análisis Estadístico</h2>;
const Configuracion = () => <h2>Configuración</h2>;
const EEFFPublicos = () => <h2>EE.FF. Públicos</h2>;
const RegistroUsuarios = () => <h2>Registro Usuarios</h2>;

export {
  Inicio,
  RegistroExpedientes,
  DashboardExpedientes,
  Trabajadores, // Exportación corregida
  RegistroQFDIRIS,
  InformesTecnicos,
  ControlOCI, // Exportación corregida
  Consultas, // Exportación corregida
  AnalisisEstadistico,
  Configuracion,
  Agenda,
  EEFFPublicos,
  Geolocalizacion, 
  RegistroUsuarios,
  Tupa,
  AdminTUPAList,
  AdminExpedientes,
  AdminSelectors,
};
