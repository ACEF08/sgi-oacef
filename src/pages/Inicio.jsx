import './Inicio.css'; // Estilos específicos de la página de Inicio
import './FormularioDirectivas.css'; // Estilos para el nuevo formulario

// Importamos los componentes modulares que hemos refactorizado
import WelcomeBanner from '@/components/WelcomeBanner';
import Modal from '@/components/common/Modal';
import DirectAccess from '@/components/DirectAccess';
import ControlCertification from '@/components/ControlCertification';
import FormularioDirectivas from './FormularioDirectivas'; // El componente que contiene la lógica

const Inicio = () => {
  return (
    <div className="inicio-container">
      <div className="inicio-grid">
        {/* Columna Principal */}
        <div className="inicio-main-content">
          <WelcomeBanner />
          <div className="card border-0 shadow-lg overflow-hidden bg-transparent mt-4">
            <div className="card-body p-4">
              <div className="row g-5 align-items-center">
                <div className="col-md-6">
                  <img src="https://i.postimg.cc/fLhjJPnh/Image-1.png" alt="Gestión Farmacéutica" className="img-fluid rounded-4 shadow-hover" />
                </div>
                <div className="col-md-6">
                  <ControlCertification />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar Derecha */}
        <aside className="inicio-sidebar">
          <DirectAccess />
        </aside>
      </div>

      {/* Modal para el Formulario de Directivas. La prop 'size' ya no es necesaria. */}
      <Modal
        id="directivasModal"
        title="Gestión de Directivas"
        footer={
          <button type="button" className="btn btn-secondary" data-bs-dismiss="modal">
            Cerrar
          </button>
        }
      >
        <FormularioDirectivas />
      </Modal>
    </div>
  );
};

export default Inicio;
