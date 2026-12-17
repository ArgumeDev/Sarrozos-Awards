
import type { FC } from 'react';
import { useState, useEffect } from 'react';
import './CategoryVoting.css';
import { supabase } from '../../lib/supabase';

export interface Participant {
  id: number;
  nombre: string;
  foto: string;
}

interface CategoryVotingProps {
  categoryName: string;
  maxSelections?: number;
  allowedParticipants?: number[] | null;
  onVote?: (participants: Participant[]) => void;
}

const CategoryVoting: FC<CategoryVotingProps> = ({
  categoryName,
  maxSelections = 1,
  allowedParticipants = null,
  onVote
}) => {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Participant[]>([]);

  // =====================================
  // OBTENER PARTICIPANTES DESDE SUPABASE
  // =====================================

  useEffect(() => {
  const loadParticipants = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase
        .schema('sarrozos')
        .from('participantes')
        .select('id, nombre, foto')
        .eq('activo', true)
        .order('id');

      if (error) {
        throw error;
      }

      setParticipants(data ?? []);
    } catch (err) {
      console.error('Error cargando participantes:', err);
      setError('No se pudieron cargar los participantes desde Supabase.');
    } finally {
      setLoading(false);
    }
  };

  loadParticipants();
}, []);

  // =====================================
  // OBTENER FOTO DESDE STORAGE
  // =====================================

  const getParticipantPhoto = (filename: string) => {
    const { data } = supabase.storage
      .from('participantes')
      .getPublicUrl(filename);

    return data.publicUrl;
  };

  // =====================================
  // FILTRAR PARTICIPANTES
  // =====================================

const availableParticipants = (participants ?? []).filter((participant) =>
  allowedParticipants === null ||
  allowedParticipants.includes(participant.id)
);

const filteredParticipants = availableParticipants.filter((participant) =>
  (participant.nombre ?? '')
    .toLowerCase()
    .includes(search.toLowerCase())
);
  // =====================================
  // SELECCIONAR PARTICIPANTES
  // =====================================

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

  // =====================================
  // CONFIRMAR VOTO
  // =====================================

  const handleVote = () => {
    if (selected.length === 0) return;

    if (onVote) {
      onVote(selected);
    }
  };

  // =====================================
  // ESTADOS DE CARGA Y ERROR
  // =====================================

  if (loading) {
    return (
      <section className="voting-page">
        <h2>CARGANDO PARTICIPANTES...</h2>
      </section>
    );
  }

  if (error) {
    return (
      <section className="voting-page">
        <h2>{error}</h2>
      </section>
    );
  }

  // =====================================
  // INTERFAZ
  // =====================================

  return (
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
                  src={getParticipantPhoto(participant.foto)}
                  alt={participant.nombre}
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
                {participant.nombre}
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
              ? selected.map((item) => item.nombre).join(', ')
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
  );
};

export default CategoryVoting;
