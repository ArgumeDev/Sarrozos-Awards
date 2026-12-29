
import type { FC } from 'react';
import { useState, useEffect } from 'react';
import './CategoryVoting.css';
import { supabase } from '../../lib/supabase';
import { getParticipantPhoto } from '../../lib/participantPhotos';

export interface Participant {
  id: number;
  nombre: string;
  foto: string;
}

interface CategoryVotingProps {
  categoryId: number;
  categoryName: string;
  maxSelections?: number;
  allowedParticipants?: number[] | null;
  onVote?: (participants: Participant[]) => void;

  // Opciones para editar votos existentes
  editMode?: boolean;
  initialParticipants?: Participant[];
  onCancel?: () => void;
  onSaved?: () => void | Promise<void>;
}

const EMPTY_PARTICIPANTS: Participant[] = [];


const CategoryVoting: FC<CategoryVotingProps> = ({
  categoryId,
  categoryName,
  maxSelections = 1,
  allowedParticipants = null,
  onVote,
  editMode = false,
  initialParticipants = EMPTY_PARTICIPANTS,
  onCancel,
  onSaved
}) => {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Participant[]>([]);
  const [editionId, setEditionId] = useState<number | null>(null);

  // CARGAR EDICIÓN Y PARTICIPANTES

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data: edition, error: editionError } = await supabase
          .schema('sarrozos')
          .from('ediciones')
          .select('id')
          .eq('estado', 'activa')
          .maybeSingle();

        if (editionError) throw editionError;

        if (!edition) {
          throw new Error('No hay ninguna edición activa.');
        }

        const { data, error: participantsError } = await supabase
          .schema('sarrozos')
          .from('participantes')
          .select('id, nombre, foto')
          .eq('activo', true)
          .order('id');

        if (participantsError) throw participantsError;

        if (!mounted) return;

        setEditionId(edition.id);
        setParticipants(data ?? []);

        // Precargar las selecciones anteriores al editar
        if (editMode) {
          const previousSelections = (data ?? []).filter(
            (participant) =>
              initialParticipants.some(
                (previous) => previous.id === participant.id
              )
          );

          setSelected(previousSelections);
        } else {
          setSelected([]);
        }

      } catch (err) {
        console.error('Error cargando votación:', err);

        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'No se pudieron cargar los datos.'
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [categoryId, editMode, initialParticipants]);

  // FILTRAR PARTICIPANTES

  const availableParticipants = participants.filter((participant) =>
    allowedParticipants === null ||
    allowedParticipants.includes(participant.id)
  );

  const filteredParticipants = availableParticipants.filter((participant) =>
    (participant.nombre ?? '')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // SELECCIONAR PARTICIPANTES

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

  // GUARDAR O EDITAR VOTO

  const handleVote = async () => {
    if (
      selected.length === 0 ||
      !editionId ||
      saving
    ) return;

    try {
      setSaving(true);
      setError(null);

      if (editMode) {
        const { data, error: editError } = await supabase
          .schema('sarrozos')
          .rpc('editar_mi_voto_categoria', {
            p_edicion_id: editionId,
            p_categoria_id: categoryId,
            p_participantes: selected.map(
              (participant) => participant.id
            )
          });

        if (editError) throw editError;

        if (!data?.success) {
          throw new Error('Supabase no confirmó la edición.');
        }

        await onSaved?.();

      } else {
        const { data, error: voteError } = await supabase
          .schema('sarrozos')
          .rpc('registrar_votos_categoria', {
            p_edicion_id: editionId,
            p_categoria_id: categoryId,
            p_participantes: selected.map(
              (participant) => participant.id
            )
          });

        if (voteError) throw voteError;

        if (!data?.success) {
          throw new Error('Supabase no confirmó el registro del voto.');
        }

        onVote?.(selected);
      }

    } catch (err) {
      console.error('Error guardando voto:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo guardar tu voto.'
      );
    } finally {
      setSaving(false);
    }
  };

  // CARGA

  if (loading) {
    return (
      <section className="voting-page">
        <h2>CARGANDO PARTICIPANTES...</h2>
      </section>
    );
  }

  if (error && !editionId) {
    return (
      <section className="voting-page">
        <h2>{error}</h2>
      </section>
    );
  }

  // INTERFAZ

  return (
    <section className="voting-page">

      <div className="voting-header">
        <p className="voting-overline">
          SARROZOS AWARDS
        </p>

        <h1>{categoryName}</h1>

        <p className="voting-instruction">
          {editMode
            ? 'Modifica los participantes que seleccionaste anteriormente.'
            : 'Selecciona a tus participantes favoritos.'}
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
          disabled={saving}
        />
      </div>

      <div className="participants-grid">

        {filteredParticipants.map((participant) => {
          const isSelected = selected.some(
            (item) => item.id === participant.id
          );

          const limitReached = selected.length >= maxSelections;

          return (
            <article
              key={participant.id}
              className={`participant-card ${
                isSelected ? 'selected' : ''
              } ${!isSelected && limitReached ? 'selection-disabled' : ''}`}
              onClick={() => {
                if (!saving && (isSelected || !limitReached)) {
                  toggleParticipant(participant);
                }
              }}
              role="button"
              tabIndex={saving || (!isSelected && limitReached) ? -1 : 0}
              aria-pressed={isSelected}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();

                  if (!saving && (isSelected || !limitReached)) {
                    toggleParticipant(participant);
                  }
                }
              }}
            >
              <div className="participant-image">
                <img
                  src={getParticipantPhoto(participant.foto)}
                  alt={participant.nombre}
                />
              </div>

              <div className="participant-name">
                {participant.nombre}
              </div>

              {isSelected && (
                <div className="participant-selected-indicator">
                  ✓ SELECCIONADO
                </div>
              )}
            </article>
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

        {error && (
          <p className="account-error">{error}</p>
        )}

        <button
          className="vote-button"
          disabled={selected.length === 0 || saving}
          onClick={handleVote}
        >
          {saving
            ? 'GUARDANDO...'
            : editMode
              ? 'GUARDAR CAMBIOS'
              : 'CONFIRMAR VOTO'}
        </button>

        {editMode && (
          <button
            className="summary-cancel-edit"
            disabled={saving}
            onClick={onCancel}
          >
            CANCELAR
          </button>
        )}

      </div>

    </section>
  );
};

export default CategoryVoting;
