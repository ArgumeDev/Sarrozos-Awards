
import type { FC } from 'react';
import { useState, useEffect } from 'react';
import './ClipVoting.css';
import { supabase } from '../../lib/supabase';

interface ClipRow {
  participante_id: number;
  nombre: string;
  foto: string;
  clip_url: string;
}

interface ClipVotingProps {
  categoryId?: number;
  categoryName?: string;
  onVote?: (participant: ClipRow) => void;
}

const ClipVoting: FC<ClipVotingProps> = ({
  categoryId = 17,
  categoryName = 'CLIP DEL AÑO',
  onVote
}) => {
  const [clips, setClips] = useState<ClipRow[]>([]);
  const [selected, setSelected] = useState<ClipRow | null>(null);
  const [editionId, setEditionId] = useState<number | null>(null);

  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // CARGAR EDICIÓN Y CLIPS

  useEffect(() => {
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

        setEditionId(edition.id);

        const { data, error: clipsError } = await supabase
          .schema('sarrozos')
          .rpc('obtener_clips_edicion', {
            p_edicion_id: edition.id
          });

        if (clipsError) throw clipsError;

        setClips((data ?? []) as ClipRow[]);

      } catch (err) {
        console.error('Error cargando clips:', err);

        setError(
          err instanceof Error
            ? err.message
            : 'No se pudieron cargar los clips.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // FILTRAR CLIPS

  const filteredClips = clips.filter((clip) =>
    (clip.nombre ?? '')
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  // SELECCIONAR CLIP

  const toggleClip = (clip: ClipRow) => {
    setSelected((current) =>
      current?.participante_id === clip.participante_id
        ? null
        : clip
    );
  };

  // GUARDAR VOTO

  const handleVote = async () => {
    if (!selected || !editionId || saving) return;

    try {
      setSaving(true);
      setError(null);

      const { data, error: voteError } = await supabase
        .schema('sarrozos')
        .rpc('registrar_votos_categoria', {
          p_edicion_id: editionId,
          p_categoria_id: categoryId,
          p_participantes: [selected.participante_id]
        });

      if (voteError) throw voteError;

      if (!data?.success) {
        throw new Error('Supabase no confirmó el registro del voto.');
      }

      onVote?.(selected);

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

  // CARGANDO

  if (loading) {
    return (
      <section className="clip-voting-page">
        <h2>CARGANDO CLIPS...</h2>
      </section>
    );
  }

  if (error && !editionId) {
    return (
      <section className="clip-voting-page">
        <h2>{error}</h2>
      </section>
    );
  }

  // INTERFAZ

  return (
    <section className="clip-voting-page">

      <header className="clip-voting-header">
        <p className="clip-voting-overline">
          SARROZOS AWARDS
        </p>

        <h1>{categoryName}</h1>

        <p className="clip-voting-instruction">
          Reproduce los clips y selecciona tu favorito.
        </p>

        <p className="clip-selection-counter">
          {selected ? '1 / 1 CLIP SELECCIONADO' : '0 / 1 CLIPS SELECCIONADOS'}
        </p>
      </header>

      <div className="clip-voting-search">
        <span>⌕</span>

        <input
          type="text"
          placeholder="Buscar participante..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          disabled={saving}
        />
      </div>

      <div className="clips-grid">

        {filteredClips.map((clip) => {
          const isSelected =
            selected?.participante_id === clip.participante_id;

          return (
            <article
              key={clip.participante_id}
              className={`clip-card ${isSelected ? 'selected' : ''}`}
              role="button"
              tabIndex={saving ? -1 : 0}
              aria-pressed={isSelected}
              onClick={() => !saving && toggleClip(clip)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (!saving) toggleClip(clip);
                }
              }}
            >

              <div className="clip-player-container">
                <video
                  className="clip-player"
                  src={clip.clip_url}
                  controls
                  playsInline
                  preload="metadata"
                  onClick={(e) => e.stopPropagation()}
                />
              </div>

              <div className="clip-card-information">
                <h3>{clip.nombre}</h3>

                <span>
                  {isSelected ? '✓ CLIP SELECCIONADO' : 'SELECCIONAR CLIP'}
                </span>
              </div>

              {isSelected && (
                <div className="clip-selected-indicator">
                  ✓
                </div>
              )}

            </article>
          );
        })}

        {filteredClips.length === 0 && (
          <div className="clip-no-results">
            No se encontraron clips.
          </div>
        )}

      </div>

      <footer className="clip-voting-confirmation">

        <div className="clip-selected-information">
          <span>TU SELECCIÓN</span>

          <strong>
            {selected
              ? selected.nombre
              : 'Ningún clip seleccionado'}
          </strong>
        </div>

        {error && (
          <p className="clip-voting-error">{error}</p>
        )}

        <button
          className="clip-vote-button"
          disabled={!selected || saving}
          onClick={handleVote}
        >
          {saving ? 'GUARDANDO VOTO...' : 'CONFIRMAR VOTO'}
        </button>

      </footer>

    </section>
  );
};

export default ClipVoting;
