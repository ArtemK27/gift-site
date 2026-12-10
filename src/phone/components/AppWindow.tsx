import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export const AppWindow: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={reducedMotion ? { opacity: 0 } : { scale: 0.9, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={reducedMotion ? { opacity: 0 } : { scale: 0.88, opacity: 0, y: -16 }}
      transition={
        reducedMotion
          ? { duration: 0.12 }
          : {
              type: 'spring',
              stiffness: 380,
              damping: 32,
              mass: 0.72,
            }
      }
      className="absolute inset-0 w-full h-full z-40 bg-[#000000] overflow-hidden shadow-2xl flex flex-col will-change-transform"
    >
      <div className="flex-1 w-full h-full overflow-hidden flex flex-col">{children}</div>
    </motion.div>
  );
};
