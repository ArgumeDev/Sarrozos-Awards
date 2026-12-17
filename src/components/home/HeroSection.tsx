import { motion } from 'framer-motion';
import type { FC } from 'react';
import './HeroSection.css';

interface HeroSectionProps {
  onStart: () => void;
}

const HeroSection: FC<HeroSectionProps> = ({ onStart }) => {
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
      </motion.div>

      <div className="awards-footer">
        :v
      </div>
    </main>
  );
};

export default HeroSection;