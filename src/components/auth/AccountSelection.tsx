import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import './AccountSelection.css';
import { getParticipantPhoto } from '../../lib/participantPhotos';

interface ParticipantAccount {
  id: number;
  nombre: string;
  foto: string;
  completada: boolean;
}

const DEFAULT_AVATAR = '/default-avatar.png';

interface AccountSelectionProps {
  onLoginSuccess: (completada: boolean) => void;
  onBack: () => void;
}

export default function AccountSelection({
  onLoginSuccess,
  onBack
}: AccountSelectionProps) {
  const [participants, setParticipants] = useState<ParticipantAccount[]>([]);
  const [selected, setSelected] = useState<ParticipantAccount | null>(null);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingParticipants, setLoadingParticipants] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadParticipants = async () => {
      try {
        const { data, error } = await supabase
          .schema('sarrozos')
          .from('participantes')
          .select('id, nombre, foto')
          .eq('activo', true)
          .order('id', { ascending: true });

        if (error) throw error;

        const { data: statusData, error: statusError } = await supabase
          .schema('sarrozos')
          .rpc('obtener_estado_votacion_cuentas');

        if (statusError) throw statusError;
        console.log('ESTADO DE CUENTAS:', statusData);

        const statusMap = new Map<number, boolean>(
          (statusData ?? []).map((item: {
            participante_id: number;
            completada: boolean;
          }) => [item.participante_id, item.completada])
        );

        setParticipants(
          (data ?? []).map((participant) => ({
            ...participant,
            completada: statusMap.get(participant.id) ?? false
          }))
        );

      } catch (err) {
        console.error('Error cargando participantes:', err);
        setError('No se pudieron cargar los participantes.');
      } finally {
        setLoadingParticipants(false);
      }
    };

    loadParticipants();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selected || !password) return;

    setLoading(true);
    setError('');

    try {
      const { data, error: functionError } =
        await supabase.functions.invoke('login-participante', {
          body: {
            participante_id: selected.id,
            password,
          },
        });

      if (functionError) {
        console.error('ERROR LOGIN:', functionError);

        if (functionError.context instanceof Response) {
          console.error(
            'RESPUESTA DEL SERVIDOR:',
            await functionError.context.clone().text()
          );
        }

        throw new Error('No se pudo iniciar sesión.');
      }

      if (!data?.session?.access_token || !data?.session?.refresh_token) {
        throw new Error('La respuesta del servidor no contiene una sesión válida.');
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token,
      });

      if (sessionError) throw sessionError;

      onLoginSuccess(selected.completada);
      console.log('CUENTA SELECCIONADA:', selected);
      console.log('¿YA COMPLETÓ?', selected.completada);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : 'Ocurrió un error al iniciar sesión.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingParticipants) {
    return <div className="account-loading">Cargando participantes...</div>;
  }

  return (
    <div className="account-page">
      <div className="account-container">

        <p className="account-overline">SARROZOS AWARDS</p>

        <h1>¿QUIÉN ERES?</h1>

        <p className="account-subtitle">
          Selecciona tu cuenta para continuar.
        </p>

        {!selected ? (
          <div className="account-grid">
            {participants.map((participant) => {
              const isPreviousWinner =
                participant.nombre.toLowerCase().trim() === 'jeremias' ||
                participant.nombre.toLowerCase().trim() === 'jeremías';

              const MiAmorchitop =
                participant.nombre.toLowerCase().trim() === 'ilse patabionica' ||
                participant.nombre.toLowerCase().trim() === 'ilse patabionica';

              return (
                <button
                  className={`account-card ${
                    participant.completada ? 'account-completed' : ''
                  } ${isPreviousWinner ? 'previous-winner' : ''} ${MiAmorchitop ? 'MIAMORCHITA-MIAMORCHITA' : ''}`}
                  key={participant.id}
                  onClick={() => {
                    setSelected(participant);
                    setError('');
                  }}
                >
                  <img
                    src={getParticipantPhoto(participant.foto)}
                    alt={participant.nombre}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = DEFAULT_AVATAR;
                    }}
                  />

                  <span>{participant.nombre}</span>

                  {isPreviousWinner && (
                    <small className="previous-winner-label">
                      ♛ CAMPEÓN 2025
                    </small>
                  )}

                  {MiAmorchitop && (
                    <small className="MIAMORCHITA-MIAMORCHITA">
                       <h1> </h1>
                      ∞︎︎ ☼ 𖦹 ⋆｡˚⋆ฺ ♡
                    </small>
                  )}
                  {participant.completada && (
                    <small
                      className={`account-completed-label ${MiAmorchitop ? 'MIAMORCHITA-MIAMORCHITA' : ''}`}
                    >
                      VOTACIÓN COMPLETADA
                    </small>
                  )}
                </button>
              );
            })}
          </div>
        ) : (
          <form className="account-login" onSubmit={handleLogin}>

            <img
              className="account-selected-image"
              src={getParticipantPhoto(selected.foto)}
              alt={selected.nombre}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = DEFAULT_AVATAR;
              }}
            />

            <h2>{selected.nombre}</h2>

            <label htmlFor="account-password">Contraseña</label>

            <input
              id="account-password"
              type="password"
              placeholder="Introduce tu contraseña"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
              required
            />

            {error && <p className="account-error">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading ? 'INICIANDO SESIÓN...' : 'ENTRAR'}
            </button>

            <button
              type="button"
              className="account-back"
              onClick={() => {
                setSelected(null);
                setPassword('');
                setError('');
              }}
            >
              VOLVER
            </button>

          </form>
        )}
        <button
          type="button"
          className="account-back-home"
          onClick={onBack}
        >
          VOLVER AL INICIO
        </button>
        {!selected && error && (
          <p className="account-error">{error}</p>
        )}

      </div>
    </div>
  );
}
