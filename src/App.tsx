
import { useState, useEffect } from 'react';
import { SiteProvider } from './context/SiteContext';
import Winners from './components/ganadores/ganadores';
import Navbar from './components/layout/Navbar';
import HeroSection from './components/home/HeroSection';
import CategoryVoting from './components/voting/CategoryVoting';
import type { Participant } from './components/voting/CategoryVoting';
import CronometroOverlay from './components/CronometroOverlay';
import { supabase } from './lib/supabase';
import AccountSelection from './components/auth/AccountSelection';
import type { Session } from '@supabase/supabase-js';
import {
  preloadParticipantPhotos,
  getParticipantPhoto
} from './lib/participantPhotos';
import ClipSubmission from './components/clips/ClipSubmission';
import './App.css';

const categories = [
  { id: 1, name: 'FICHAJE DEL AÑO', maxSelections: 2, allowedParticipants: [17, 18, 23, 9] },
  { id: 2, name: 'GAGA DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 3, name: 'GOONER DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 4, name: 'CARRITO DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 5, name: 'PAYASO DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 6, name: 'WHOLESOME DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 7, name: 'ARDIDO DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 8, name: 'MOCHILA DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 9, name: 'INCEL DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 10, name: 'LARPER DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 12, name: 'DESEMPLEADO DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 13, name: 'DESCONECTADO DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 14, name: 'ASNO DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 15, name: 'EINSTEIN DEL AÑO', maxSelections: 3, allowedParticipants: null },
  { id: 16, name: 'SARROZO DEL AÑO', maxSelections: 3, allowedParticipants: null },
];

interface SummaryParticipant {
  id: number;
  nombre: string;
  foto: string;
}

interface VoteSummary {
  categoria_id: number;
  categoria: string;
  participantes: SummaryParticipant[];
}

interface AccountSummary {
  edicion_id: number;
  participante_id: number;
  completada: boolean;
  votos: VoteSummary[];
  clip_url?: string | null;
}

type EditionStage =
  | 'pendiente'
  | 'preparacion'
  | 'primera_votacion'
  | 'votacion_final'
  | 'finalizada';

interface PreparationCountdownProps {
  endsAt: string | null;
}

const PreparationCountdown = ({ endsAt }: PreparationCountdownProps) => {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!endsAt) {
      setRemaining(0);
      return;
    }

    const updateCountdown = () => {
      const difference = new Date(endsAt).getTime() - Date.now();
      setRemaining(Math.max(0, difference));
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, [endsAt]);

  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return (
    <div className="preparation-countdown">
      <span className="preparation-countdown-label">
        TIEMPO FALTANTE PARA LA PRIMERA VOTACION
      </span>

      {endsAt && remaining > 0 ? (
        <div className="preparation-countdown-time">
          <span>
            {String(days).padStart(2, '0')}<small>D</small>
          </span>
          <span>
            {String(hours).padStart(2, '0')}<small>H</small>
          </span>
          <span>
            {String(minutes).padStart(2, '0')}<small>M</small>
          </span>
          <span>
            {String(seconds).padStart(2, '0')}<small>S</small>
          </span>
        </div>
      ) : (
        <p className="preparation-countdown-finished">
          {endsAt
            ? 'TIEMPO DE PREPARACIÓN FINALIZADO'
            : 'ESPERANDO INICIO'}
        </p>
      )}
    </div>
  );
};

interface MainContentProps {
  isAuthenticated: boolean;
  onRequireLogin: () => void;
  startAfterLogin: boolean;
  readOnly: boolean;
  summary: AccountSummary | null;
  onLogout: () => void;
  editionStage: EditionStage;
  currentUserName: string;
  firstVotingStartsAt: string | null;
  preparationEndsAt: string | null;
  onRefreshSummary: () => Promise<void>;
}

const MainContent = ({
  isAuthenticated,
  onRequireLogin,
  startAfterLogin,
  readOnly,
  summary,
  onLogout,
  editionStage,
  firstVotingStartsAt,
  preparationEndsAt,
  currentUserName,
  onRefreshSummary
}: MainContentProps) => {
  const [activeTab, setActiveTab] = useState(
    readOnly
      ? 'resumen'
      : startAfterLogin
        ? (editionStage === 'preparacion' ? 'subir-clip' : 'primera-votacion')
        : 'inicio'
  );
  const [editingCategory, setEditingCategory] =
    useState<VoteSummary | null>(null);
  const [clipStepCompleted, setClipStepCompleted] = useState(
    !!summary?.clip_url
  );

  const [currentCategory, setCurrentCategory] = useState(0);
  const [votingCompleted, setVotingCompleted] = useState(false);

  // Redirigir según el estado real de la cuenta.
  useEffect(() => {
    if (!isAuthenticated) {
      setActiveTab('inicio');
      setCurrentCategory(0);
      setVotingCompleted(false);
      return;
    }

    if (readOnly) {
      setActiveTab('resumen');
      return;
    }

    if (startAfterLogin) {
      if (editionStage === 'preparacion' && !summary?.clip_url) {
        setActiveTab('subir-clip');
      } else if (editionStage === 'preparacion') {
        setActiveTab('primera-votacion');
      } else {
        setActiveTab('primera-votacion');
      }

      setClipStepCompleted(!!summary?.clip_url);
    }
  }, [
    isAuthenticated,
    readOnly,
    startAfterLogin,
    summary?.clip_url,
    editionStage,
  ]);

  const handleTabChange = (tab: string) => {
    if (tab === 'primera-votacion' && !isAuthenticated) {
      onRequireLogin();
      return;
    }

    if (tab === 'resumen' && !isAuthenticated) {
      return;
    }

    // Una cuenta completada no puede volver a votar.
    if (tab === 'primera-votacion' && readOnly) {
      setActiveTab('resumen');
      return;
    }

    if (
      readOnly &&
      !['inicio', 'resumen', 'votacion-final', 'ganadores', 'perfil'].includes(tab)
    ) {
      return;
    }
    if (tab === 'primera-votacion') {
      if (editionStage === 'preparacion' && !clipStepCompleted) {
        setActiveTab('subir-clip');
        return;
      }
    }

    setActiveTab(tab);
  };

  const handleVote = (_selected: Participant[]) => {
    if (currentCategory < categories.length - 1) {
      setCurrentCategory((previous) => previous + 1);
    } else {
      setVotingCompleted(true);
    }
  };

  const handleClipSubmitted = () => {
    setClipStepCompleted(true);
    setActiveTab('primera-votacion');
  };

  return (
    <div className="app">
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        readOnly={readOnly}
        isAuthenticated={isAuthenticated}
        onLogout={onLogout}
        currentUserName={currentUserName}
      />

      <main>
        {activeTab === 'inicio' && (
          <HeroSection
            onStart={() => handleTabChange('primera-votacion')}
            editionStage={editionStage}
            preparationEndsAt={preparationEndsAt}
            firstVotingStartsAt={firstVotingStartsAt}
          />
        )}
        {activeTab === 'resumen' &&
          isAuthenticated &&
          editingCategory && (() => {
            const config = categories.find(
              (item) => item.id === editingCategory.categoria_id
            );

            if (!config) {
              return (
                <section className="voting-page">
                  <h2>No se encontró la configuración de esta categoría.</h2>
                  <button
                    className="summary-cancel-edit"
                    onClick={() => setEditingCategory(null)}
                  >
                    VOLVER
                  </button>
                </section>
              );
            }

            return (
              <CategoryVoting
                key={`edit-${editingCategory.categoria_id}`}
                categoryId={editingCategory.categoria_id}
                categoryName={editingCategory.categoria}
                maxSelections={config.maxSelections}
                allowedParticipants={config.allowedParticipants}
                editMode={true}
                initialParticipants={editingCategory.participantes}
                onCancel={() => setEditingCategory(null)}
                onSaved={async () => {
                  await onRefreshSummary();
                  setEditingCategory(null);
                }}
              />
            );
          })()} 
       {activeTab === 'resumen' && isAuthenticated && !editingCategory && (
          <section className="voting-page">
            <div className="voting-header">
              <p className="voting-overline">SARROZOS AWARDS 2026</p>
              <h1>VOTACIÓN COMPLETADA</h1>
              <p className="voting-instruction">
                Ya realizaste todas tus votaciones. Aquí puedes consultar tus elecciones.
              </p>
            </div>

            <div className="vote-summary-container">
              <div className="vote-summary-heading">
                <span className="summary-eyebrow">
                  SARROZOS AWARDS 2026
                </span>
                <h1>MI VOTACIÓN</h1>
                <p>Estas fueron mis elecciones para esta edición.</p>
                <div className="summary-divider" />
              </div>

              {(() => {
                const mainAward = summary?.votos?.find(
                  (category) => category.categoria_id === 16
                );

                const otherAwards = summary?.votos?.filter(
                  (category) => category.categoria_id !== 16
                ) ?? [];

                return (
                  <>
                    {mainAward && (
                      <section className="main-award-section">
                        <div className="main-award-label">
                          <span>✦</span> PREMIO PRINCIPAL <span>✦</span>
                        </div>

                        <article className="main-award-card">
                          <div className="main-award-content">
                            <span className="main-award-number">
                              01 / EL MÁS IMPORTANTE
                            </span>

                            <h2>SARROZO<br />DEL AÑO</h2>

                            <div className="main-award-line" />

                            <div className="main-award-participants">
                              {mainAward.participantes.map((participant) => (
                                <div
                                  className="main-award-participant"
                                  key={participant.id}
                                >
                                  <img
                                    src={getParticipantPhoto(participant.foto)}
                                    alt={participant.nombre}
                                  />
                                  <span>{participant.nombre}</span>
                                </div>
                              ))}
                            </div>
                            {editionStage === 'primera_votacion' && (
                        <button
                          className="summary-edit-button"
                          onClick={() => setEditingCategory(mainAward)}
                        >
                          ✎ EDITAR VOTO
                        </button>
                      )}
                          </div>

                          <div className="main-award-decoration">★</div>
                        </article>
                      </section>
                    )}

                    <section className="other-awards-section">
                      <div className="other-awards-heading">
                        <h2>EL RESTO DE MIS VOTOS</h2>
                        <span>{otherAwards.length} CATEGORÍAS</span>
                      </div>

                      <div className="vote-summary-list">
                        {otherAwards.map((category, index) => (
                          <article
                            className="vote-summary-card"
                            key={category.categoria_id}
                          >
                            <span className="summary-card-number">
                              {String(index + 1).padStart(2, '0')}
                            </span>

                            <h3>{category.categoria}</h3>

                            <div className="vote-summary-participants">
                              {category.participantes.map((participant) => (
                                <div
                                  className="vote-summary-participant"
                                  key={participant.id}
                                >
                                  <img
                                    src={getParticipantPhoto(participant.foto)}
                                    alt={participant.nombre}
                                  />
                                  <span>{participant.nombre}</span>
                                </div>
                              ))}
                            </div>
                            {editionStage === 'primera_votacion' && (
                            <button
                              className="summary-edit-button"
                              onClick={() => setEditingCategory(category)}
                            >
                              ✎ EDITAR VOTO
                            </button>
                          )}
                          </article>
                        ))}
                      </div>
                    </section>

                    <section className="my-clip-section">
                      <div className="other-awards-heading">
                        <h2>MI CLIP DEL AÑO</h2>
                        <span>EDICIÓN 2026</span>
                      </div>

                      {summary?.clip_url ? (
                        <div className="my-clip-container">
                          <video
                            className="my-clip-player"
                            controls
                            playsInline
                            preload="metadata"
                          >
                            <source
                              src={summary.clip_url}
                              type="video/mp4"
                            />
                            Tu navegador no puede reproducir este video.
                          </video>
                        </div>
                      ) : (
                        <div className="clip-empty">
                          <span>✦</span>
                          <h3>NO HAY CLIP REGISTRADO</h3>
                          <p>
                            No encontramos un video asociado a esta cuenta.
                          </p>
                        </div>
                      )}
                    </section>

                    {!summary?.votos?.length && (
                      <p>No se encontraron votos para mostrar.</p>
                    )}
                  </>
                );
              })()}
            </div>
          </section>
        )}

        {activeTab === 'subir-clip' && !readOnly && (
          editionStage === 'preparacion' ? (
            <ClipSubmission onSuccess={handleClipSubmitted} />
          ) : (
            <section className="voting-page preparation-waiting">
              <h1>SUBIDA DE CLIPS NO DISPONIBLE</h1>
              <p>
                La etapa de preparación todavía no está habilitada
                o ya ha finalizado.
              </p>

              <button
                className="view-votes-button"
                onClick={() => setActiveTab('inicio')}
              >
                VOLVER AL INICIO
              </button>
            </section>
          )
        )}

        {activeTab === 'primera-votacion' && !readOnly && (
          <>
            {editionStage === 'preparacion' ? (
              <section className="voting-page preparation-waiting">
                <h1>LA VOTACIÓN AÚN NO HA COMENZADO</h1>
                <PreparationCountdown endsAt={preparationEndsAt} />
                <p>Actualmente estamos en la fase de subir clips.</p>
                <p>Podrás votar cuando termine el contador.</p>
              </section>
            ) : editionStage !== 'primera_votacion' ? (
              <section className="voting-page preparation-waiting">
                <h1>VOTACIÓN NO DISPONIBLE</h1>
                <p>Estamos esperando a que se habilite la primera votación.</p>
              </section>
            ) : !votingCompleted ? (
              <CategoryVoting
                key={categories[currentCategory].id}
                categoryId={categories[currentCategory].id}
                categoryName={categories[currentCategory].name}
                maxSelections={categories[currentCategory].maxSelections}
                allowedParticipants={categories[currentCategory].allowedParticipants}
                onVote={handleVote}
              />
            ) : (
              <section className="voting-page">
                <div className="voting-header">
                  <p className="voting-overline">SARROZOS AWARDS</p>
                  <h1>¡VOTACIÓN COMPLETADA!</h1>
                  <p className="voting-instruction">
                    Has terminado de votar en todas las categorías.
                  </p>
                  <button
                    className="view-votes-button"
                    onClick={() => setActiveTab('resumen')}
                  >
                    VER MIS VOTOS
                  </button>
                </div>
              </section>
            )}
          </>
        )}

        {activeTab === 'votacion-final' && (
          <section className="voting-page">
            <div className="voting-header">
              <p className="voting-overline">SARROZOS AWARDS</p>
              <h1>VOTACIÓN DEFINITIVA</h1>
              <p className="voting-instruction">
                El tiempo corre. ¡Que gane el mejor!
              </p>
            </div>

            <CronometroOverlay
              onClose={() => handleTabChange(readOnly ? 'resumen' : 'inicio')}
              editionStage={editionStage}
              firstVotingStartsAt={firstVotingStartsAt}
              preparationEndsAt={preparationEndsAt}
            />
          </section>
        )}

        {activeTab === 'ganadores' && <Winners />}

        {activeTab === 'perfil' && isAuthenticated && (
          <section className="voting-page">
            <div className="voting-header">
              <p className="voting-overline">SARROZOS AWARDS 2026</p>
              <h1>MI PERFIL</h1>
              <p className="voting-instruction">
                yow
              </p>
            </div>

            <div className="profile-placeholder">
              <h2>{currentUserName || 'PARTICIPANTE'}</h2>
              <p>Proximamente podros editar este pedo (tal vez)</p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

function App() {
  const [startAfterLogin, setStartAfterLogin] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [checkingVotingStatus, setCheckingVotingStatus] = useState(false);
  const [showAccountSelection, setShowAccountSelection] = useState(false);
  const [summary, setSummary] = useState<AccountSummary | null>(null);
  const [currentUserName, setCurrentUserName] = useState('');
  const [editionStage, setEditionStage] =
    useState<EditionStage>('pendiente');

  const [firstVotingStartsAt, setFirstVotingStartsAt] =
    useState<string | null>(null);

  const [preparationEndsAt, setPreparationEndsAt] =
    useState<string | null>(null);

  const firstVotingEndsAt = firstVotingStartsAt
  ? new Date(
      new Date(firstVotingStartsAt).getTime() +
      7 * 24 * 60 * 60 * 1000
    ).toISOString()
  : null;

  const refreshSummary = async () => {
    const { data, error } = await supabase
      .schema('sarrozos')
      .rpc('obtener_mi_resumen_votacion');

    if (error) {
      console.error('Error actualizando resumen:', error);
      throw error;
    }

    if (!data) {
      throw new Error('No se pudo recuperar el resumen actualizado.');
    }

    const votingSummary = data as AccountSummary;

    const { data: clipUrl, error: clipError } = await supabase
      .schema('sarrozos')
      .rpc('obtener_mi_clip', {
        p_edicion_id: votingSummary.edicion_id,
      });

    if (clipError) {
      console.error('Error actualizando clip:', clipError);
    }

    setSummary({
      ...votingSummary,
      clip_url: clipError ? null : clipUrl,
    });
  };
  // Consultar la etapa y las fechas de la edición activa.
  useEffect(() => {
    let mounted = true;

    const loadEditionStage = async () => {
      const { data, error } = await supabase
        .schema('sarrozos')
        .from('ediciones')
        .select(`
          estado_edicion,
          fecha_inicio_primera_votacion,
          fecha_fin_preparacion
        `)
        .eq('estado', 'activa')
        .maybeSingle();

      if (error) {
        console.error('Error consultando etapa de edición:', error);
        return;
      }

      if (!mounted || !data) return;

      setEditionStage(data.estado_edicion as EditionStage);
      setFirstVotingStartsAt(data.fecha_inicio_primera_votacion);
      setPreparationEndsAt(data.fecha_fin_preparacion);
    };

    loadEditionStage();

    const interval = window.setInterval(loadEditionStage, 15000);

    return () => {
      mounted = false;
      window.clearInterval(interval);
    };
  }, []);

  // Obtener el nombre del participante autenticado.
  useEffect(() => {
    let mounted = true;

    const loadCurrentUserName = async () => {
      if (!session?.user?.id) {
        setCurrentUserName('');
        return;
      }

      const { data: account, error: accountError } = await supabase
        .schema('sarrozos')
        .from('cuentas_participantes')
        .select('participante_id')
        .eq('usuario_id', session.user.id)
        .maybeSingle();

      if (accountError || !account) {
        console.error('Error obteniendo participante:', accountError);
        if (mounted) setCurrentUserName('');
        return;
      }

      const { data: participant, error: participantError } = await supabase
        .schema('sarrozos')
        .from('participantes')
        .select('nombre')
        .eq('id', account.participante_id)
        .single();

      if (participantError) {
        console.error('Error obteniendo nombre:', participantError);
        if (mounted) setCurrentUserName('');
        return;
      }

      if (mounted) {
        setCurrentUserName(participant.nombre);
      }
    };

    loadCurrentUserName();

    return () => {
      mounted = false;
    };
  }, [session?.user?.id]);

  useEffect(() => {
    preloadParticipantPhotos();
  }, []);

  // Cerrar sesión y limpiar los datos locales.
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Error al cerrar sesión:', error);
      return;
    }

    setSession(null);
    setSummary(null);
    setCurrentUserName('');
    setStartAfterLogin(false);
    setShowAccountSelection(false);
  };

  // Obtener la sesión actual.
  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setCheckingSession(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setCheckingSession(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // Consultar el resumen y el estado real de votación en Supabase.
  useEffect(() => {
    let mounted = true;

    const loadVotingStatus = async () => {
      if (!session) {
        setSummary(null);
        setCheckingVotingStatus(false);
        return;
      }

      setCheckingVotingStatus(true);

      try {
        console.log('INICIANDO CONSULTA DE RESUMEN');

        const { data, error } = await supabase
          .schema('sarrozos')
          .rpc('obtener_mi_resumen_votacion');

        console.log('DATOS DEL RESUMEN:', data);
        console.log('ERROR DEL RESUMEN:', error);

        if (error) throw error;
        if (!mounted) return;

        if (!data) {
          console.error('La función no devolvió un resumen.');
          setSummary(null);
          return;
        }

        const votingSummary = data as AccountSummary;

        const { data: clipUrl, error: clipError } = await supabase
          .schema('sarrozos')
          .rpc('obtener_mi_clip', {
            p_edicion_id: votingSummary.edicion_id,
          });

        if (clipError) {
          console.error('Error consultando clip:', clipError);
        }

        if (!mounted) return;

        const updatedSummary: AccountSummary = {
          ...votingSummary,
          clip_url: clipError ? null : clipUrl,
        };

        setSummary(updatedSummary);

        console.log('ESTADO REAL DE COMPLETADO:', updatedSummary.completada);

      } catch (error) {
        console.error('Error cargando estado de votación:', error);

        if (mounted) {
          setSummary(null);
        }
      } finally {
        if (mounted) {
          setCheckingVotingStatus(false);
        }
      }
    };

    loadVotingStatus();

    return () => {
      mounted = false;
    };
  }, [session?.user.id]);

  if (checkingSession || (session && checkingVotingStatus)) {
    return <div className="account-loading">Cargando...</div>;
  }

  // Supabase es la única fuente de verdad.
  const readOnly = summary?.completada === true;

  console.log('ESTADO DE VOTACIÓN:', {
    usuario: session?.user.id,
    summary,
    completada: summary?.completada,
    readOnly,
  });

  return (
    <SiteProvider>
      {showAccountSelection ? (
        <AccountSelection
          onLoginSuccess={() => {
            setStartAfterLogin(true);
            setShowAccountSelection(false);
          }}
          onBack={() => {
            setShowAccountSelection(false);
          }}
        />
      ) : (
        <MainContent
          isAuthenticated={!!session}
          onRequireLogin={() => setShowAccountSelection(true)}
          startAfterLogin={startAfterLogin}
          readOnly={readOnly}
          summary={summary}
          onLogout={handleLogout}
          editionStage={editionStage}
          firstVotingStartsAt={firstVotingStartsAt}
          currentUserName={currentUserName}
          preparationEndsAt={preparationEndsAt}
          onRefreshSummary={refreshSummary}
        />
      )}
    </SiteProvider>
  );
}

export default App;
