import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { FC } from 'react';
import './HeroSection.css';

interface HeroSectionProps {
  onStart: () => void;
  editionStage: string;
  preparationEndsAt: string | null;
}

const HeroSection: FC<HeroSectionProps> = ({
  onStart,
  editionStage,
  preparationEndsAt,
}) => {
  const [remaining, setRemaining] = useState(0);

  useEffect(() => {
    if (!preparationEndsAt || editionStage !== 'preparacion') {
      setRemaining(0);
      return;
    }

    const updateCountdown = () => {
      const difference =
        new Date(preparationEndsAt).getTime() - Date.now();

      setRemaining(Math.max(0, difference));
    };

    updateCountdown();

    const interval = window.setInterval(updateCountdown, 1000);

    return () => window.clearInterval(interval);
  }, [preparationEndsAt, editionStage]);

  const totalSeconds = Math.floor(remaining / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const stageInfo: Record<string, { title: string; next: string }> = {
    pendiente: {
      title: 'EDICIÓN PENDIENTE',
      next: 'Próximamente: subida de clips',
    },
    preparacion: {
      title: 'SUBIDA DE CLIPS DEL AÑO',
      next: 'Siguiente etapa: primera votación',
    },
    primera_votacion: {
      title: 'PRIMERA VOTACIÓN',
      next: 'Siguiente etapa: votación definitiva',
    },
    votacion_final: {
      title: 'VOTACIÓN DEFINITIVA',
      next: 'Última etapa de la competencia',
    },
    finalizada: {
      title: 'EDICIÓN FINALIZADA',
      next: 'Consulta los ganadores',
    },
  };

  const currentStage = stageInfo[editionStage] || stageInfo.pendiente;

  return (
    <main className="awards-home">
      <motion.div
        className="awards-content"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1 }}
      >
        <motion.p
          className="awards-subtitle"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 1 }}
        >
          2026
        </motion.p>

        <motion.h1
          className="awards-title"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 1 }}
        >
          SARROZOS
          <span>AWARDS</span>
        </motion.h1>

        <motion.div
          className="awards-divider"
          initial={{ width: 0 }}
          animate={{ width: '120px' }}
          transition={{ delay: 1, duration: 0.8 }}
        />

        <motion.p
          className="awards-description"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          Ir a las votaciones
        </motion.p>

        <motion.button
          className="awards-start-btn"
          onClick={onStart}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.5, duration: 0.8 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          COMENZAR
        </motion.button>

        {/* ESTADO Y CRONÓMETRO */}
        <motion.div
          className="awards-countdown"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8, duration: 0.8 }}
        >
          <span className="countdown-stage">
            {currentStage.title}
          </span>

          {editionStage === 'preparacion' && remaining > 0 ? (
            <>
              <div className="countdown-numbers">
                <div>
                  <strong>{String(days).padStart(2, '0')}</strong>
                  <small>DÍAS</small>
                </div>
                <span>:</span>
                <div>
                  <strong>{String(hours).padStart(2, '0')}</strong>
                  <small>HORAS</small>
                </div>
                <span>:</span>
                <div>
                  <strong>{String(minutes).padStart(2, '0')}</strong>
                  <small>MIN</small>
                </div>
                <span>:</span>
                <div>
                  <strong>{String(seconds).padStart(2, '0')}</strong>
                  <small>SEG</small>
                </div>
              </div>
            </>
          ) : editionStage === 'preparacion' ? (
            <p className="countdown-message">
              PLAZO DE SUBIDA FINALIZADO
            </p>
          ) : (
            <p className="countdown-message">
              {currentStage.next}
            </p>
          )}

          {editionStage === 'preparacion' && (
            <p className="countdown-next">
              {currentStage.next}
            </p>
          )}
        </motion.div>
      </motion.div>

      <div className="awards-footer">
        :v
      </div>
    </main>
  );
};

export default HeroSection;