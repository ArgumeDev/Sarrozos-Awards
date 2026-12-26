import React from 'react';
import './Navbar.css';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  readOnly?: boolean;
  isAuthenticated?: boolean;
  onLogout: () => void;
  currentUserName: string;
}

const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  readOnly = false,
  isAuthenticated = false,
  onLogout,
  currentUserName,
}) => {
  return (
    <header className="navbar dark-mode">
      <div
        className="navbar-brand"
        onClick={() => setActiveTab('inicio')}
        style={{ cursor: 'pointer' }}
      >
        <h1>SARROZOS AWARDS</h1>
      </div>

      <nav className="navbar-links">
        <button
          className={activeTab === 'inicio' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('inicio')}
        >
          Inicio
        </button>

        {isAuthenticated && !readOnly && (
          <button
            className={activeTab === 'primera-votacion' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setActiveTab('primera-votacion')}
          >
            Primera votación
          </button>
        )}

        {isAuthenticated && readOnly && (
          <button
            className={activeTab === 'resumen' ? 'nav-btn active' : 'nav-btn'}
            onClick={() => setActiveTab('resumen')}
          >
            Mis votos
          </button>
        )}
        <button
          className={activeTab === 'primera-votacion' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('primera-votacion')}
        >
          Primera votación
        </button>
        
        <button
          className={activeTab === 'votacion-final' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('votacion-final')}
        >
          Votación Definitiva
        </button>

        <button
          className={activeTab === 'ganadores' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('ganadores')}
        >
          Ganadores
        </button>

        {isAuthenticated && (
          <>
            <span className="navbar-user-name">
              {currentUserName || 'Usuario'}
            </span>
            <button
              className="nav-btn logout-btn"
              onClick={onLogout}
            >
              Cerrar sesión
            </button>
          </>
        )}
      </nav>
    </header>
  );
};

export default Navbar;