
import { useEffect, useState } from 'react';
import './CronometroOverlay.css';

type EditionStage =
  | 'pendiente'
  | 'preparacion'
  | 'primera_votacion'
  | 'votacion_final'
  | 'finalizada';

interface Props {
  onClose: () => void;
  editionStage: EditionStage;
  firstVotingStartsAt: string | null;
  preparationEndsAt: string | null;
}

const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
export default function CronometroOverlay({
  onClose,
  editionStage,
  firstVotingStartsAt,
    preparationEndsAt,

}: Props) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const firstStart = firstVotingStartsAt
    ? new Date(firstVotingStartsAt).getTime()
    : null;

  const finalStart = firstStart !== null
    ? firstStart + SEVEN_DAYS
    : null;

  const preparationEnd = preparationEndsAt
  ? new Date(preparationEndsAt).getTime()
  : null;

const target =
  editionStage === 'preparacion'
    ? preparationEnd
    : editionStage === 'primera_votacion'
      ? finalStart
      : null;

  const remaining = target !== null
    ? Math.max(0, target - now)
    : 0;

  const totalSeconds = Math.floor(remaining / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const format = (value: number) =>
    String(value).padStart(2, '0');

  let heading = 'ESPERANDO PROGRAMACIÓN';

  if (editionStage === 'preparacion') {
    heading = 'PRIMERA VOTACIÓN COMIENZA EN';
  } else if (editionStage === 'primera_votacion') {
    heading = 'VOTACIÓN DEFINITIVA COMIENZA EN';
  } else if (editionStage === 'votacion_final') {
    heading = 'Proximamente estara la votacion definitiva';
  } else if (editionStage === 'finalizada') {
    heading = 'SARROZOS AWARDS FINALIZADOS';
  }

  return (
    <div className="cronometro-overlay">
      <div className="cronometro-content">
        <span className="cronometro-label">
          SARROZOS AWARDS
        </span>

        <h2>{heading}</h2>

        {target !== null && remaining > 0 ? (
          <h1>
            {format(days)}:{format(hours)}:
            {format(minutes)}:{format(seconds)}
          </h1>
        ) : target !== null ? (
          <h1>00:00:00:00</h1>
        ) : null}

        <div className="cronometro-buttons">
          <button onClick={onClose}>
            VOLVER
          </button>
        </div>
      </div>
    </div>
  );
}
