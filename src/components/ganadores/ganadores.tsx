
import { useState } from 'react';
import { ganadoresData } from '../ganadores/ganadoresData';
import './ganadores.css';

const Ganadores = () => {
  const [selectedEdition, setSelectedEdition] = useState(
    ganadoresData[0]?.id ?? ''
  );

  const [selectedWinner, setSelectedWinner] = useState<string | null>(null);

  const edition = ganadoresData.find(
    (item) => item.id === selectedEdition
  );

  if (!edition) {
    return (
      <section className="winners-page">
        <h1>No hay ediciones disponibles</h1>
      </section>
    );
  }

  return (
    <section className="winners-page">

      <header className="winners-header">
        <p className="winners-overline">SARROZOS AWARDS</p>

        <h1>GALERÍA DE GANADORES</h1>

        <p className="winners-description">
          Celebrando a nuestros Sarrozos.
        </p>

        <div className="edition-selector">
          <label htmlFor="edition-select">
            SELECCIONAR EDICIÓN
          </label>

          <select
            id="edition-select"
            value={selectedEdition}
            onChange={(e) => {
              setSelectedEdition(e.target.value);
              setSelectedWinner(null);
            }}
          >
            {ganadoresData.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* SARROZO DEL AÑO */}

      <div className="main-winner-section">
        <p className="main-winner-overline">
          EL MÁXIMO RECONOCIMIENTO
        </p>

        <h2>SARROZO DEL AÑO</h2>

        <div className="main-winner-card">

          {selectedWinner === 'main' ? (
            <div
              className="winner-comments"
              onClick={() => setSelectedWinner(null)}
            >
              <span>COMENTARIOS</span>
              <h3>{edition.sarrozoDelAnio.name}</h3>

              <div className="winner-gold-line" />

              <div className="comments-list">
                {edition.sarrozoDelAnio.comentarios.map(
                  (comentario, index) => (
                    <p key={index}>{comentario}</p>
                  )
                )}
              </div>

              <small>HAZ CLIC PARA VOLVER</small>
            </div>
          ) : (
            <>
              <div
                className="main-winner-image"
                onClick={() => setSelectedWinner('main')}
              >
                <img
                  src={edition.sarrozoDelAnio.photo}
                  alt={edition.sarrozoDelAnio.name}
                />
              </div>

              <div className="main-winner-info">
                <span>GANADOR DE {edition.name.toUpperCase()}</span>

                <h3>{edition.sarrozoDelAnio.name}</h3>

                <div className="winner-gold-line" />

                <p>
                  El reconocimiento más importante de los Sarrozos Awards.
                </p>
              </div>
            </>
          )}

        </div>
      </div>

      {/* RESTO DE CATEGORÍAS */}

      <div className="other-winners-section">

        <div className="other-winners-heading">
          <span>LOS RECONOCIMIENTOS</span>
          <h2>OTRAS CATEGORÍAS</h2>
        </div>

        {edition.categories.length > 0 ? (
          <div className="winners-grid">

            {edition.categories.map((winner, index) => {

              const winnerId = `${edition.id}-${index}`;
              const isSelected = selectedWinner === winnerId;

              return (
                <article
                  className={`winner-card ${isSelected ? 'showing-comments' : ''}`}
                  key={winnerId}
                  onClick={() =>
                    setSelectedWinner(isSelected ? null : winnerId)
                  }
                >

                  {isSelected ? (
                    <div className="winner-comments">

                      <span>COMENTARIOS</span>

                      <h3>{winner.category}</h3>

                      <div className="winner-card-divider" />

                      <div className="comments-list">
                        {winner.comentarios.map((comentario, i) => (
                          <p key={i}>{comentario}</p>
                        ))}
                      </div>

                      <small>HAZ CLIC PARA VOLVER</small>

                    </div>
                  ) : (
                    <>
                      <div className="winner-card-image">
                        <img
                          src={winner.photo}
                          alt={winner.name}
                          loading="lazy"
                        />

                        <div className="winner-card-number">
                          {String(index + 1).padStart(2, '0')}
                        </div>
                      </div>

                      <div className="winner-card-info">
                        <span>CATEGORÍA</span>

                        <h3>{winner.category}</h3>

                        <div className="winner-card-divider" />

                        <p>{winner.name}</p>
                      </div>
                    </>
                  )}

                </article>
              );
            })}

          </div>
        ) : (
          <p className="no-winners">
            Esta edición todavía no tiene otras categorías registradas.
          </p>
        )}

      </div>

      <footer className="winners-footer">
        SARROZOS AWARDS · {edition.name.toUpperCase()}
      </footer>

    </section>
  );
};

export default Ganadores;
