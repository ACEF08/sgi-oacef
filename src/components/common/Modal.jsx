import './Modal.css'; // Vinculamos su propia hoja de estilos

/**
 * Un componente reutilizable que genera la estructura de un modal de Bootstrap.
 * @param {object} props
 * @param {string} props.id - El ID único para el modal, necesario para que data-bs-target funcione.
 * @param {string} props.title - El título que aparecerá en la cabecera del modal.
 * @param {React.ReactNode} props.children - El contenido que se renderizará en el cuerpo del modal.
 * @param {React.ReactNode} [props.headerContent] - Contenido personalizado para el header, si se necesita más que un simple título.
 * @param {React.ReactNode} [props.footer] - El contenido del pie de página del modal, típicamente botones.
 */
const Modal = ({ id, title, children, headerContent, footer }) => {
  return (
    <div className="modal fade" id={id} tabIndex="-1" aria-labelledby={`${id}Label`} aria-hidden="true">
      {/* Añadimos 'modal-fullscreen' para que siempre ocupe toda la pantalla */}
      <div className="modal-dialog modal-fullscreen modal-dialog-centered">
        <div className="modal-content border-0 shadow-lg">
          
          {/* Cabecera del Modal */}
          <div className="modal-header bg-gradient-primary text-white rounded-top-3">
            {headerContent ? headerContent : (
              <h5 className="modal-title" id={`${id}Label`}>{title}</h5>
            )}
            <button type="button" className="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>

          {/* Cuerpo del Modal (donde va el contenido principal) */}
          <div className="modal-body p-4">
            {children}
          </div>

          {/* Pie de página del Modal (opcional) */}
          {footer && (
            <div className="modal-footer bg-light">
              {footer}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default Modal;
