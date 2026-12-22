
import React from 'react';
import './Navbar.css';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  readOnly?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  readOnly = false,
}) => {
  return (
    <header className="navbar dark-mode">
      <div
        className="navbar-brand"
        onClick={() => setActiveTab(readOnly ? 'resumen' : 'inicio')}
        style={{ cursor: 'pointer' }}
      >
        <h1>SARROZOS AWARDS</h1>
      </div>

      <nav className="navbar-links">
        {!readOnly && (
          <>
            <button
              className={activeTab === 'inicio' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setActiveTab('inicio')}
            >
              Inicio
            </button>

            <button
              className={activeTab === 'primera-votacion' ? 'nav-btn active' : 'nav-btn'}
              onClick={() => setActiveTab('primera-votacion')}
            >
              Primera votación
            </button>
          </>
        )}

        {readOnly && (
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
          Cronómetro
        </button>

        <button
          className={activeTab === 'ganadores' ? 'nav-btn active' : 'nav-btn'}
          onClick={() => setActiveTab('ganadores')}
        >
          Ganadores
        </button>
      </nav>
    </header>
  );
};

export default Navbar;
