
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
      <div className="navbar-brand">
        <div className="heart-icon">
          <img
            src="/images/Monograma dorado S y A entrelazadas.png"
            alt="Sarrozos Awards"
          />
        </div>

        <div className="navbar-brand-text">
          <h1>SARROZOS AWARDS</h1>
          <span className="brand-sub">EDICIÓN 2026</span>
        </div>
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
          className={activeTab === 'votacion-final' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('votacion-final')}
        >
          Votación definitiva
        </button>

        <button
          className={activeTab === 'ganadores' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('ganadores')}
        >
          Ganadores
        </button>

        {isAuthenticated && (
          <>
            <button
              className={`nav-btn navbar-user-name ${activeTab === 'perfil' ? 'active' : ''}`}
              type="button"
              onClick={() => setActiveTab('perfil')}
            >
              <span className="profile-user-icon">♙</span>
              {currentUserName || 'Usuario'}
            </button>

            <button
              className="nav-btn logout-btn"
              onClick={onLogout}
              type="button"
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
