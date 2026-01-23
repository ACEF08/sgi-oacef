import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

// Este componente es el ÚNICO responsable de la estructura visual del layout.
const Layout = ({ children, toggleTheme, theme, sidebarCollapsed, toggleSidebar }) => {
  return (
    // El div `wrapper` ahora gestiona TODAS las clases dinámicas del layout.
    <div className={`wrapper theme-${theme} ${sidebarCollapsed ? 'sidebar-collapse' : ''}`}>
      <Header 
        toggleSidebar={toggleSidebar} 
        toggleTheme={toggleTheme} 
        theme={theme} 
      />
      <Sidebar isSidebarCollapsed={sidebarCollapsed} />
      <main className="content-wrapper">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
