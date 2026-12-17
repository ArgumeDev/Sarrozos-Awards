
import { useState } from 'react';
import type { FC } from 'react';
import './CategoryVoting.css';
import CronometroOverlay from '../CronometroOverlay';

export interface Participant {
  id: number;
  name: string;
  photo: string;
}

interface CategoryVotingProps {
  categoryName: string;
  participants: Participant[];
  maxSelections?: number;
  allowedParticipants?: number[] | null;
  onVote?: (participants: Participant[]) => void;
}


const CategoryVoting: FC<CategoryVotingProps> = ({
  categoryName,
  participants,
  maxSelections = 1,
  allowedParticipants = null,
  onVote
}) => {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Participant[]>([]);

 const availableParticipants = participants.filter((participant) =>
  allowedParticipants === null ||
  allowedParticipants.includes(participant.id)
  );

  const filteredParticipants = availableParticipants.filter((participant) =>
    participant.name.toLowerCase().includes(search.toLowerCase())
  );
  const toggleParticipant = (participant: Participant) => {
    const alreadySelected = selected.some(
      (item) => item.id === participant.id
    );

    if (alreadySelected) {
      setSelected(selected.filter((item) => item.id !== participant.id));
      return;
    }

    if (selected.length < maxSelections) {
      setSelected([...selected, participant]);
    }
  };

  const handleVote = () => {
    if (selected.length === 0) return;

    if (onVote) {
      onVote(selected);
    }
  };

  return (
        <>
    <section className="voting-page">

      <div className="voting-header">
        <p className="voting-overline">SARROZOS AWARDS</p>

        <h1>{categoryName}</h1>

        <p className="voting-instruction">
          Selecciona a tus participantes favoritos.
        </p>

        <p className="selection-counter">
          SELECCIONADOS: {selected.length} / {maxSelections}
        </p>
      </div>

      <div className="voting-search">
        <span>⌕</span>

        <input
          type="text"
          placeholder="Buscar participante..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="participants-grid">

        {filteredParticipants.map((participant) => {
          const isSelected = selected.some(
            (item) => item.id === participant.id
          );

          const limitReached = selected.length >= maxSelections;

          return (
            <button
              key={participant.id}
              className={`participant-card ${
                isSelected ? 'selected' : ''
              } ${!isSelected && limitReached ? 'selection-disabled' : ''}`}
              onClick={() => toggleParticipant(participant)}
            >
              <div className="participant-image">
                <img
                  src={participant.photo}
                  alt={participant.name}
                />

                <div className="participant-overlay">
                  <span>
                    {isSelected ? 'QUITAR SELECCIÓN' : 'SELECCIONAR'}
                  </span>
                </div>

                {isSelected && (
                  <div className="selected-indicator">✓</div>
                )}
              </div>

              <div className="participant-name">
                {participant.name}
              </div>
            </button>
          );
        })}

        {filteredParticipants.length === 0 && (
          <div className="no-participants">
            No se encontraron participantes.
          </div>
        )}

      </div>

      <div className="voting-confirmation">

        <div className="selected-information">
          <span>
            TU SELECCIÓN ({selected.length}/{maxSelections})
          </span>

          <strong>
            {selected.length > 0
              ? selected.map((item) => item.name).join(', ')
              : 'Ningún participante seleccionado'}
          </strong>
        </div>

        <button
          className="vote-button"
          disabled={selected.length === 0}
          onClick={handleVote}
        >
          CONFIRMAR VOTO
        </button>

      
      </div>

    </section>

    

    </>
  );
};

export default CategoryVoting;
