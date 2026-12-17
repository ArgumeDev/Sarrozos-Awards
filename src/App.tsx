
  import { useState } from 'react';
  import { SiteProvider } from './context/SiteContext';
  import Winners from './components/ganadores/ganadores';
  import Navbar from './components/layout/Navbar';
  import HeroSection from './components/home/HeroSection';
  import CategoryVoting from './components/voting/CategoryVoting';
  import { participants } from './data/participantes';
  import type { Participant } from './components/voting/CategoryVoting';
  import CronometroOverlay from './components/CronometroOverlay';
  const categories = [  
    {
      id: 1,
      name: 'FICHAJE DEL AÑO',
      maxSelections: 3,
      allowedParticipants: null

    },
    {
      id: 2,
      name: 'GAGA DEL AÑO',
      maxSelections: 3,
      allowedParticipants: null
    },
    {
      id: 3,
      name: 'GOONER DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 4,
      name: 'CARRITO DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 5,
      name: 'PAYASO DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 6,
      name: 'WHOLESOME DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 7,
      name: 'ARDIDO DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 8,
      name: 'MOCHILA DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 9,
      name: 'INCEL DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 10,
      name: 'LARPER DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 12,
      name: 'DESEMPLEADO DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 13,
      name: 'DESCONECTADO DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null

    },
    {
      id: 14,
      name: 'SARROZO DEL AÑO',
      maxSelections: 2,
      allowedParticipants: null
    }

  ];

  const MainContent = () => {
    const [activeTab, setActiveTab] = useState('inicio');

    const [currentCategory, setCurrentCategory] = useState(0);

    const [votes, setVotes] = useState<Record<number, Participant[]>>({});

    const [votingCompleted, setVotingCompleted] = useState(false);

    const handleVote = (selected: Participant[]) => {
      const category = categories[currentCategory];

      // Guardar la selección de esta categoría
      setVotes((previousVotes) => ({
        ...previousVotes,
        [category.id]: selected
      }));

      // Avanzar a la siguiente categoría
      if (currentCategory < categories.length - 1) {
        setCurrentCategory((previous) => previous + 1);
      } else {
        setVotingCompleted(true);
      }
    };

    const startVoting = () => {
      setCurrentCategory(0);
      setVotingCompleted(false);
      setVotes({});
      setActiveTab('primera-votacion');
    };

    return (
      <div className="app">

        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />

        <main>

          {activeTab === 'inicio' && (
            <HeroSection onStart={startVoting} />
          )}

          {activeTab === 'primera-votacion' && (
            <>
              {!votingCompleted ? (
                <CategoryVoting
                  key={categories[currentCategory].id}
                  categoryName={categories[currentCategory].name}
                  participants={participants}
                  maxSelections={categories[currentCategory].maxSelections}
                  allowedParticipants={categories[currentCategory].allowedParticipants}
                  onVote={handleVote}
                />
              ) : (
                <section className="voting-page">
                  <div className="voting-header">
                    <p className="voting-overline">
                      SARROZOS AWARDS
                    </p>

                    <h1>¡VOTACIÓN COMPLETADA!</h1>

                    <p className="voting-instruction">
                      Has terminado de votar en todas las categorías.
                    </p>
                  </div>
                </section>
              )}
            </>
          )}

          {activeTab === 'votacion-final' && (
          <section className="voting-page">
            <div className="voting-header">
              <p className="voting-overline">
                SARROZOS AWARDS
              </p>

              <h1>VOTACIÓN DEFINITIVA</h1>

              <p className="voting-instruction">
                El tiempo corre. ¡Que gane el mejor!
              </p>
            </div>

            <CronometroOverlay
              onClose={() => setActiveTab('inicio')}
            />
          </section>
        )}

          {activeTab === 'ganadores' && <Winners/>}

        </main>
      </div>
    );
  };

  function App() {
    return (
      <SiteProvider>
        <MainContent />
      </SiteProvider>
    );
  }

  export default App;
