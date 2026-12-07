import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface SkyBackgroundProps {
    showConstellation?: boolean;
    constellationRun?: number;
}

interface ConstellationShape {
    name: string;
    nodes: { id: number; x: number; y: number }[];
    edges: [number, number][];
}

const FourPointStar = ({ className = "w-4 h-4 text-amber-100", style = {} }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} style={style}>
        <path d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z" />
    </svg>
);

const RealisticTulip = ({ colorClass, glowColor, height = "h-20" }: { colorClass: string; glowColor: string; height?: string }) => (
    <div className="relative flex flex-col items-center group">
        <div className={`relative w-6 h-9 md:w-8 md:h-11 ${colorClass} rounded-b-full rounded-t-3xl shadow-lg ${glowColor} transition-transform duration-300 group-hover:scale-110`}>
            <div className="absolute inset-x-1 top-0 bottom-1 bg-white/20 rounded-b-full rounded-t-2xl pointer-events-none" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 h-3 bg-black/10 rounded-full" />
        </div>
        <div className="relative w-full flex justify-center">
            <div className="absolute -left-2 top-2 w-3 h-8 bg-emerald-700 rounded-tl-full rounded-br-full transform -rotate-12" />
            <div className="absolute -right-2 top-3 w-3 h-7 bg-emerald-800 rounded-tr-full rounded-bl-full transform rotate-12" />
            <div className={`w-1 ${height} bg-linear-to-b from-emerald-600 to-emerald-950 rounded-full shadow-sm`} />
        </div>
    </div>
);

// Figuras de constelación ubicadas en la parte superior del cielo (y entre 6% y 30%)
// Coordenadas dentro de un contenedor cuadrado (0 a 100 en X y Y)
const CONSTELLATION_SHAPES: ConstellationShape[] = [
    /* {
      name: 'Corazón',
      nodes: [
        { id: 1, x: 50, y: 78 },   // Punta inferior
        { id: 2, x: 24, y: 48 },   // Curva izquierda
        { id: 3, x: 32, y: 24 },   // Lóbulo izquierdo
        { id: 4, x: 50, y: 38 },   // Centro superior
        { id: 5, x: 68, y: 24 },   // Lóbulo derecho
        { id: 6, x: 76, y: 48 },   // Curva derecha
      ],
      edges: [
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
        [5, 6],
        [6, 1],
      ],
    }, */
    {
        name: 'Corona',
        nodes: [
            { id: 1, x: 20, y: 72 },   // Base izquierda
            { id: 2, x: 14, y: 34 },   // Pico izquierdo
            { id: 3, x: 36, y: 52 },   // Valle izquierdo
            { id: 4, x: 50, y: 20 },   // Pico central
            { id: 5, x: 64, y: 52 },   // Valle derecho
            { id: 6, x: 86, y: 34 },   // Pico derecho
            { id: 7, x: 80, y: 72 },   // Base derecha
        ],
        edges: [
            [1, 2],
            [2, 3],
            [3, 4],
            [4, 5],
            [5, 6],
            [6, 7],
            [7, 1],
        ],
    },
    {
        name: 'Estrella',
        nodes: [
            { id: 1, x: 50, y: 14 },   // Punta arriba
            { id: 2, x: 60, y: 38 },
            { id: 3, x: 86, y: 40 },   // Punta derecha
            { id: 4, x: 66, y: 56 },
            { id: 5, x: 72, y: 82 },   // Punta abajo derecha
            { id: 6, x: 50, y: 67 },
            { id: 7, x: 28, y: 82 },   // Punta abajo izquierda
            { id: 8, x: 34, y: 56 },
            { id: 9, x: 14, y: 40 },   // Punta izquierda
            { id: 10, x: 40, y: 38 },
        ],
        edges: [
            [1, 2],
            [2, 3],
            [3, 4],
            [4, 5],
            [5, 6],
            [6, 7],
            [7, 8],
            [8, 9],
            [9, 10],
            [10, 1],
        ],
    },
];

export const SkyBackground: React.FC<SkyBackgroundProps> = ({
    showConstellation = false,
    constellationRun = 0,
}) => {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            const { innerWidth, innerHeight } = window;
            const x = (e.clientX / innerWidth - 0.5) * 30;
            const y = (e.clientY / innerHeight - 0.5) * 20;
            setMousePos({ x, y });
        };

        window.addEventListener('mousemove', handleMouseMove);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
        };
    }, []);

    // Cuando constellationRun es 1, toma el índice 0 (Corazón); en 2, Corona; en 3, Estrella, etc.
    const shapeIndex =
        constellationRun > 0
            ? (constellationRun - 1) % CONSTELLATION_SHAPES.length
            : 0;
    const activeShape = CONSTELLATION_SHAPES[shapeIndex];

    return (
        <div
            style={{ transform: `translate3d(${mousePos.x}px, ${mousePos.y}px, 0px)` }}
            className="fixed inset-0 overflow-hidden pointer-events-none z-0 bg-linear-to-b from-[#05030a] via-[#0b0618] to-[#120a24] transition-transform duration-300 ease-out"
        >

            {/* CONSTELACIÓN */}
            <div className="absolute top-6 md:top-8 left-1/2 -translate-x-1/2 w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 aspect-square pointer-events-none">
                <svg
                    viewBox="0 0 100 100"
                    className="w-full h-full pointer-events-none"
                >
                    {activeShape.edges.map(([fromId, toId], idx) => {
                        const start = activeShape.nodes.find((n) => n.id === fromId);
                        const end = activeShape.nodes.find((n) => n.id === toId);
                        if (!start || !end) return null;

                        return (
                            <motion.line
                                key={`${constellationRun}-edge-${idx}`}
                                x1={start.x}
                                y1={start.y}
                                x2={end.x}
                                y2={end.y}
                                stroke="rgba(135, 206, 255)"
                                strokeWidth="0.5"
                                strokeDasharray="1.5 1"
                                initial={{ pathLength: 0, opacity: 0 }}
                                animate={{
                                    pathLength: showConstellation ? 1 : 0,
                                    opacity: showConstellation ? 1 : 0,
                                }}
                                transition={{
                                    duration: showConstellation ? 0.55 : 0.35,
                                    delay: showConstellation ? idx * 0.1 : 0,
                                    ease: 'easeInOut',
                                }}
                            />
                        );
                    })}
                </svg>

                {activeShape.nodes.map((node, idx) => (
                    <div
                        key={`${constellationRun}-node-${node.id}`}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                        className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                    >
                        <motion.div
                            initial={{ scale: 0.7, opacity: 0.25, rotate: 0 }}
                            animate={{
                                scale: showConstellation ? [0.9, 1.35, 1.1] : 0.7,
                                opacity: showConstellation ? 1 : 0.25,
                                rotate: showConstellation ? [0, 15, 0] : 0,
                            }}
                            transition={{
                                duration: showConstellation ? 0.65 : 0.35,
                                delay: showConstellation ? idx * 0.08 : 0,
                                ease: 'easeOut',
                            }}
                            className="relative flex items-center justify-center"
                        >
                            {/* Halo de luz suave detrás de la estrella */}
                            {showConstellation && (
                                <span className="absolute w-7 h-7 rounded-full bg-amber-200/25 blur-sm animate-pulse" />
                            )}

                            {/* Estrella con rayitos */}
                            <FourPointStar
                                className={`transition-all duration-300 ${showConstellation
                                    ? 'w-5 h-5 text-amber-100 drop-shadow-[0_0_10px_rgba(253,224,71,0.95)]'
                                    : 'w-2.5 h-2.5 text-pink-200/45'
                                    }`}
                            />

                            {/* Destello secundario diagonal sutil cuando está activa */}
                            {showConstellation && (
                                <FourPointStar className="absolute w-3.5 h-3.5 text-magia-pink-200/80 rotate-45 drop-shadow-[0_0_6px_rgba(244,114,182,0.85)]" />
                            )}
                        </motion.div>
                    </div>
                ))}
            </div>

            {activeShape.nodes.map((node, idx) => (
                <div
                    key={`${constellationRun}-node-${node.id}`}
                    style={{ left: `${node.x}%`, top: `${node.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                >
                    <motion.div
                        initial={{ scale: 0.7, opacity: 0.25, rotate: 0 }}
                        animate={{
                            scale: showConstellation ? [0.9, 1.35, 1.1] : 0.7,
                            opacity: showConstellation ? 1 : 0.25,
                            rotate: showConstellation ? [0, 15, 0] : 0,
                        }}
                        transition={{
                            duration: showConstellation ? 0.65 : 0.35,
                            delay: showConstellation ? idx * 0.08 : 0,
                            ease: 'easeOut',
                        }}
                        className="relative flex items-center justify-center"
                    >
                        {/* Halo de luz suave detrás de la estrella */}
                        {showConstellation && (
                            <span className="absolute w-7 h-7 rounded-full bg-sky-200/25 blur-sm animate-pulse" />
                        )}

                        {/* Estrella con rayitos */}
                        <FourPointStar
                            className={`transition-all duration-300 ${showConstellation
                                    ? 'w-5 h-5 text-sky-100 drop-shadow-[0_0_10px_rgba(135, 206, 255,0.95)]'
                                    : 'w-2.5 h-2.5 text-sky-200/45'
                                }`}
                        />

                        {/* Destello secundario diagonal sutil cuando está activa */}
                        {showConstellation && (
                            <FourPointStar className="absolute w-3.5 h-3.5 text-magia-sky-200/80 rotate-45 drop-shadow-[0_0_6px_rgba(135, 206, 255,0.85)]" />
                        )}
                    </motion.div>
                </div>
            ))}

            {/* ESTRELLAS */}
            <motion.div animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }} transition={{ repeat: Infinity, duration: 3 }} className="absolute top-12 left-1/6">
                <FourPointStar className="w-5 h-5 text-amber-100/90 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
            </motion.div>
            <motion.div animate={{ opacity: [0.4, 0.9, 0.4], scale: [1, 1.3, 1] }} transition={{ repeat: Infinity, duration: 4.5, delay: 1 }} className="absolute top-28 left-1/3">
                <FourPointStar className="w-7 h-7 text-magia-pink-200 drop-shadow-[0_0_12px_rgba(244,114,182,0.8)]" />
            </motion.div>
            <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 2.5, delay: 0.5 }} className="absolute top-44 left-10">
                <FourPointStar className="w-4 h-4 text-sky-200" />
            </motion.div>
            <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ repeat: Infinity, duration: 2.5, delay: 0.5 }} className="absolute top-80 left-40">
                <FourPointStar className="w-4 h-4 text-sky-200" />
            </motion.div>
            <motion.div animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1.1, 0.9] }} transition={{ repeat: Infinity, duration: 3.8, delay: 2 }} className="absolute top-20 right-1/3">
                <FourPointStar className="w-6 h-6 text-amber-200 drop-shadow-[0_0_10px_rgba(251,191,36,0.7)]" />
            </motion.div>
            <motion.div animate={{ opacity: [0.3, 0.8, 0.3] }} transition={{ repeat: Infinity, duration: 4, delay: 1.5 }} className="absolute top-60 right-1/4">
                <FourPointStar className="w-5 h-5 text-magia-sky-100" />
            </motion.div>

            {/* ESTRELLA FUGAZ*/}
            <motion.div
                animate={{ x: [-100, 500], y: [0, 250], opacity: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 3.5, repeatDelay: 6, ease: 'easeInOut' }}
                className="absolute top-40 left-1/3 w-48 h-0.5 bg-linear-to-r from-transparent via-white to-transparent rotate-45 z-20 pointer-events-none"
            />

            <motion.div
                animate={{ x: [-100, 500], y: [0, 250], opacity: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 3.5, repeatDelay: 5, ease: 'easeInOut' }}
                className="absolute top-40 right-40 w-48 h-0.5 bg-linear-to-r from-transparent via-white to-transparent rotate-45 z-20 pointer-events-none"
            />

            {/* MAR Y TULIPANES */}
            <div className="absolute bottom-0 inset-x-0 h-48 md:h-64 flex flex-col justify-end overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-t from-[#040814] via-[#091326]/90 to-transparent">
                    <motion.div
                        animate={{ opacity: [0.4, 0.7, 0.4], scaleX: [0.95, 1.05, 0.95] }}
                        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                        className="absolute right-8 md:right-20 top-0 bottom-0 w-40 md:w-64 bg-linear-to-b from-amber-100/25 via-sky-300/15 to-transparent blur-md transform -skew-x-12"
                    />
                    <div className="absolute inset-x-0 bottom-12 h-16 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-200/20 via-sky-400/10 to-transparent animate-pulse" />
                </div>

                <div className="relative z-10 w-full max-w-6xl mx-auto px-4 flex justify-around items-end pb-1">
                    <RealisticTulip colorClass="bg-gradient-to-t from-red-700 via-red-500 to-red-400" glowColor="shadow-red-600/40" height="h-14" />
                    <RealisticTulip colorClass="bg-gradient-to-t from-amber-600 via-amber-400 to-yellow-300" glowColor="shadow-amber-400/50" height="h-20" />
                    <RealisticTulip colorClass="bg-gradient-to-t from-blue-700 via-blue-500 to-sky-400" glowColor="shadow-blue-500/40" height="h-16" />
                    <RealisticTulip colorClass="bg-gradient-to-t from-red-700 via-red-500 to-rose-400" glowColor="shadow-red-500/40" height="h-22" />
                    <RealisticTulip colorClass="bg-gradient-to-t from-amber-600 via-amber-400 to-yellow-200" glowColor="shadow-amber-300/50" height="h-16" />
                    <RealisticTulip colorClass="bg-gradient-to-t from-blue-800 via-blue-600 to-indigo-400" glowColor="shadow-blue-600/40" height="h-18" />
                    <RealisticTulip colorClass="bg-gradient-to-t from-red-700 via-red-500 to-pink-400" glowColor="shadow-red-500/40" height="h-24" />
                    <RealisticTulip colorClass="bg-gradient-to-t from-amber-600 via-yellow-400 to-amber-200" glowColor="shadow-amber-400/50" height="h-14" />
                    <RealisticTulip colorClass="bg-gradient-to-t from-blue-700 via-sky-500 to-cyan-300" glowColor="shadow-sky-400/40" height="h-20" />
                </div>
            </div>
        </div>
    );
};