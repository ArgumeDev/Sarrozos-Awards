
import { useState, useEffect } from 'react';
import './CronometroOverlay.css';

interface Props {
  onClose: () => void;
}

export default function CronometroOverlay({ onClose }: Props) {
  const [seconds, setSeconds] = useState(129600);
  const [running, setRunning] = useState(true);

  useEffect(() => {
    if (!running || seconds <= 0) return;

    const interval = setInterval(() => {
      setSeconds(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [running, seconds]);

  useEffect(() => {
    if (seconds === 0) {
      setRunning(false);
    }
  }, [seconds]);

  const formatTime = (time: number) => {
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const secs = time % 60;

    return [hours, minutes, secs]
      .map(n => String(n).padStart(2, '0'))
      .join(':');
  };

  return (
    <div className="cronometro-overlay">
      <div className="cronometro-content">
        <span className="cronometro-label">
          SARROZOS AWARDS
        </span>

        <h2>LAS VOTACIONES COMIENZAN EN</h2>

        <h1>{formatTime(seconds)}</h1>

        <div className="cronometro-buttons">
          <button
            onClick={() => setRunning(!running)}
            disabled={seconds === 0}
          >
            {running ? 'PAUSAR' : 'INICIAR'}
          </button>

          <button onClick={onClose}>
            VOLVER
          </button>
        </div>
      </div>
    </div>
  );
}
