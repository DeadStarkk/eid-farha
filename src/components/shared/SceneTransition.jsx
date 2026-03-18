import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const SceneTransition = ({ status, children }) => {
  const [showSunrise, setShowSunrise] = useState(false);
  const [showMoonrise, setShowMoonrise] = useState(false);

  useEffect(() => {
    if (status === 'day_trivia') {
      setShowSunrise(true);
      const timer = setTimeout(() => setShowSunrise(false), 3000);
      return () => clearTimeout(timer);
    }
    if (status === 'night_trivia') {
      setShowMoonrise(true);
      const timer = setTimeout(() => setShowMoonrise(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [status]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={status}
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
          className="w-full h-full"
        >
          {children}
        </motion.div>
      </AnimatePresence>

      <AnimatePresence>
        {showSunrise && (
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 0.8 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="sunrise-overlay"
          />
        )}
        {showMoonrise && (
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: '0%', opacity: 0.9 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="moonrise-overlay"
          >
            <div className="starfield" />
            <motion.div 
               initial={{ y: 200 }}
               animate={{ y: -150 }}
               transition={{ duration: 3, delay: 0.5 }}
               className="crescent-moon" 
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SceneTransition;
