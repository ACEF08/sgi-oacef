import './ControlCertification.css';
import React from 'react';

const certificationLinks = [
  {
    title: "Consultas Técnicas del Administrado",
    subtitle: "Gestión digital integrada",
    icon: "fas fa-clipboard-check",
    url: "https://docs.google.com/spreadsheets/d/14wMc4ksi2bVPc8N5UemjRK20LT_-hBbx0Alm5li5tPY/edit?gid=946477185#gid=946477185",
    badge: {
      text: "Nuevo",
      type: "blue"
    }
  },
  {
    title: "Actas Virtuales",
    subtitle: "Registro documental digital",
    icon: "bx bxs-book-content",
    url: "https://docs.google.com/spreadsheets/d/1gKFLtTQ22IQP44x1YrnBPnmuv1jjsiyNpFjQObwo2yY/edit?gid=1386834576#gid=1386834576",
    badge: {
      text: "Nuevo",
      type: "green"
    }
  },
  {
    title: "Directivas DIRIS LS",
    subtitle: "Cumplimiento y regulación de normativas",
    icon: "fas fa-shield-alt",
    isModal: true,
    modalTarget: "#directivasModal",
    badge: {
      text: "Nuevo",
      type: "yellow"
    }
  },
  {
    title: "Establecimientos Autorizados para Cannabis",
    subtitle: "Lista de EE.FF. con permiso",
    icon: "fas fa-cannabis",
    url: "https://docs.google.com/spreadsheets/d/1gh2tnks5GJXmyKa-Pcw-KzE7APS6Z6_Y_8sppjj3AQE/edit?usp=sharing",
    badge: {
      text: "Actualizado",
      type: "green"
    }
  },
];

const ControlCertification = () => {
  return (
    <div className="vstack gap-4">
      <div className="col-12 mb-0">
        <h2 className="textoTitulo mb-0">Control y Certificación</h2>
      </div>
      {certificationLinks.map((link, index) => {
        const linkProps = link.isModal
          ? {
              "data-bs-toggle": "modal",
              "data-bs-target": link.modalTarget
            }
          : {
              href: link.url,
              target: "_blank",
              rel: "noopener noreferrer"
            };
        const Tag = 'a'; 

        return (
          <Tag key={index} {...linkProps} className="info-card">
            <div className="info-card-content">
              <div className="icon-platform bg-gradient-primary text-white">
                <i className={link.icon}></i>
              </div>
              <div className="info-card-text">
                <h5>{link.title}</h5>
                <p>{link.subtitle}</p>
                {link.badge && <span className={`badge badge-${link.badge.type}`}>{link.badge.text}</span>}
              </div>
              <i className='bx bx-chevron-right info-card-arrow'></i>
            </div>
          </Tag>
        );
      })}
    </div>
  );
};

export default ControlCertification;
