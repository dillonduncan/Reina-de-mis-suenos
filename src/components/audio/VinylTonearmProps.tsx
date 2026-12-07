import React from 'react';
import { motion } from 'framer-motion';

interface VinylTonearmProps {
  isPlaying: boolean;
}

export const VinylTonearm: React.FC<VinylTonearmProps> = ({ isPlaying }) => {
  return (
    <div className="pointer-events-none select-none z-20">
      <motion.div      
        initial={{ rotate: -38 }}
        animate={{ rotate: isPlaying ? -14 : -38 }}
        transition={{
          type: 'spring',
          stiffness: 140,
          damping: 18,
          mass: 0.9,
        }}
        style={{ transformOrigin: '82% 14%' }}
        className="relative w-28 h-32 md:w-32 md:h-36"
      >
        <svg
          viewBox="0 0 140 160"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-[0_6px_12px_rgba(0,0,0,0.75)]"
        >
          {/* Base circular del brazo */}
          <circle
            cx="114"
            cy="22"
            r="16"
            fill="#171421"
            stroke="#eab308"
            strokeWidth="2.5"
          />
          <circle cx="114" cy="22" r="6" fill="#efb810" />

          {/* Brazo metálico curvo */}
          <path
            d="M112 26 C 102 68, 72 106, 36 130"
            stroke="#d4d4d8"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M112 26 C 102 58, 72 106, 36 130"
            stroke="#facc15"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />

          {/* Cabezal y aguja */}
          <g transform="translate(36, 130) rotate(38)">
            <rect
              x="-7"
              y="-5"
              width="14"
              height="20"
              rx="3"
              fill="#27272a"
              stroke="#efb810"
              strokeWidth="1.8"
            />
            {/* Punta de la aguja tocando el vinilo */}
            <path
              d="M0 15 L0 23"
              stroke="#fde047"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </g>
        </svg>
      </motion.div>
    </div>
  );
};