import './DirectAccess.css';
import React from 'react';

const accessLinks = [
  {
    title: "Formatos TUPA",
    subtitle: "Procedimientos Farmacéuticos",
    icon: "bx bxs-file-blank",
    url: "https://sisacef24.web.app/",
  },
  {
    title: "CQFLIMA",
    subtitle: "Colegiados Habilitados",
    icon: "bx bxs-user-check",
    url: "http://intranet.tescanet.com/habilidad/",
  },
  {
    title: "CQFPERU",
    subtitle: "Certificación Profesional",
    icon: "bx bxs-file-doc",
    url: "https://cqfgo.appcqfp.pe/usuario/buscar.xhtml",
  },
  {
    title: "CQFCALLAO",
    subtitle: "Verificación de Colegiados",
    icon: "bx bxs-clinic",
    url: "https://www.cqfpccallao.org/busqueda-colegiado.php",
  },
  {
    title: "Consulta RUC",
    subtitle: "Registro SUNAT",
    icon: "bx bxs-building",
    url: "https://e-consultaruc.sunat.gob.pe/cl-ti-itmrconsruc/FrameCriterioBusquedaWeb.jsp",
  },
  {
    title: "INFORHUS",
    subtitle: "Validación de Registros",
    icon: "bx bxs-check-shield",
    url: "https://digep.minsa.gob.pe/verifica_tus_datos/index.html",
  },
  {
    title: "DIGEMID",
    subtitle: "Establecimientos Farmacéuticos",
    icon: "bx bxs-first-aid",
    url: "http://serviciosweb.digemid.minsa.gob.pe/Consultas/Establecimientos",
  },
  {
    title: "Observatorio de Precios",
    subtitle: "Módulo de Consulta al Ciudadano",
    icon: "bx bxs-capsule",
    url: "https://opm-digemid.minsa.gob.pe/#/consulta-producto",
  },
  {
    title: "RENIPRESS",
    subtitle: "Establecimientos de Salud",
    icon: "bx bxs-building-house",
    url: "http://app20.susalud.gob.pe:8080/registro-renipress-webapp/listadoEstablecimientosRegistrados.htm?action=mostrarBuscar#no-back-button",
  },
  {
    title: "Validar Correo Electrónico",
    subtitle: "Para Autorización Sanitaria",
    icon: "bx bxs-envelope",
    url: "https://www.site24x7.com/es/tools/email-validator.html",
  },
];

const DirectAccess = () => {
  return (
    <div className="card border-0 shadow-lg h-100 rounded-top-4 rounded-bottom-4 bg-transparent">
      <div className="card-header bg-gradient-primary text-white py-4 rounded-top-4">
        <div className="d-flex align-items-center gap-3">
          <div className="icon-platform bg-white bg-opacity-25">
            <i className='bx bxs-rocket'></i>
          </div>
          <h4 className="mb-0">Accesos Directos</h4>
        </div>
      </div>
      <div className="card-body p-3 rounded-bottom-4">
        <div className="vstack gap-3">
          {accessLinks.map((link, index) => (
            <a key={index} href={link.url} className="access-card" target="_blank" rel="noopener noreferrer">
              <div className="icon-platform bg-gradient-primary text-white">
                <i className={link.icon}></i>
              </div>
              <div className="access-card-text">
                <h6>{link.title}</h6>
                <small>{link.subtitle}</small>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DirectAccess;
