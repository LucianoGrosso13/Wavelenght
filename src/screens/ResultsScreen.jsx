import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { Trophy, RotateCcw, Crown } from 'lucide-react';

export default function ResultsScreen() {
    const {
        gameMode, coopScore, teamAScore, teamBScore,
        teamAName, teamBName, totalRounds, resetGame, theme,
    } = useGameStore();

    const isDark = theme === 'dark';
    const maxPossible = totalRounds * 4;

    const getCoopRating = () => {
        const pct = coopScore / maxPossible;
        if (pct >= 0.85) return { emoji: '🔥', label: '¡LEYENDAS!', color: 'text-accent' };
        if (pct >= 0.65) return { emoji: '🎯', label: '¡Increíble!', color: 'text-accent-green' };
        if (pct >= 0.45) return { emoji: '👍', label: 'Bien jugado', color: 'text-accent-yellow' };
        if (pct >= 0.25) return { emoji: '😅', label: 'Pueden mejorar', color: 'text-accent-warm' };
        return { emoji: '💀', label: 'F en el chat', color: 'text-accent-red' };
    };

    const winner = teamAScore > teamBScore ? 'A' : teamBScore > teamAScore ? 'B' : 'tie';
    const winnerName = winner === 'A' ? teamAName : winner === 'B' ? teamBName : null;

    return (
        <motion.div
            className="fixed inset-0 flex flex-col items-center justify-center px-6 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
        >
            {/* Background */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full"
                    style={{
                        background: isDark
                            ? 'radial-gradient(circle, rgba(155,126,200,0.08) 0%, transparent 70%)'
                            : 'radial-gradient(circle, rgba(155,126,200,0.06) 0%, transparent 70%)'
                    }} />
            </div>

            {/* Trophy */}
            <motion.div
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 }}
                className="mb-4"
            >
                <div className="w-20 h-20 rounded-full bg-accent-yellow/10 flex items-center justify-center border border-accent-yellow/25">
                    <Trophy className="w-10 h-10 text-accent-yellow" />
                </div>
            </motion.div>

            <motion.h2
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.3 }}
                className="text-3xl font-black mb-1 theme-text-primary"
            >
                ¡Fin del Juego!
            </motion.h2>
            <motion.p
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}
                className="theme-text-secondary text-sm mb-8"
            >
                {totalRounds} rondas completadas
            </motion.p>

            {gameMode === 'coop' ? (
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5, type: 'spring' }}
                    className="theme-card glass-strong rounded-3xl p-8 w-full max-w-xs text-center mb-6"
                >
                    <div className="text-6xl mb-2">{getCoopRating().emoji}</div>
                    <div className={`text-2xl font-black ${getCoopRating().color} mb-1`}>
                        {getCoopRating().label}
                    </div>
                    <div className="text-5xl font-black theme-text-primary mt-3">
                        {coopScore}
                        <span className="text-lg theme-text-muted font-medium"> / {maxPossible}</span>
                    </div>
                    <div className={`w-full rounded-full h-2 mt-4 overflow-hidden ${isDark ? 'bg-white/10' : 'bg-black/10'}`}>
                        <motion.div
                            className="h-full bg-accent rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${(coopScore / maxPossible) * 100}%` }}
                            transition={{ delay: 0.8, duration: 1, ease: 'easeOut' }}
                        />
                    </div>
                </motion.div>
            ) : (
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: 0.5, type: 'spring' }}
                    className="w-full max-w-xs space-y-4 mb-6"
                >
                    {winner !== 'tie' && (
                        <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }} className="text-center mb-2">
                            <div className="flex items-center justify-center gap-2">
                                <Crown className="w-6 h-6 text-accent-yellow" />
                                <span className="text-xl font-black text-accent-yellow">¡{winnerName} gana!</span>
                            </div>
                        </motion.div>
                    )}

                    {winner === 'tie' && (
                        <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.6 }}
                            className="text-center text-xl font-bold theme-text-secondary mb-2"
                        >
                            ¡Empate! 🤝
                        </motion.div>
                    )}

                    <div className={`theme-card glass-strong rounded-2xl p-5 flex items-center justify-between ${winner === 'A' ? 'ring-1 ring-accent/30' : ''
                        }`}>
                        <div>
                            <div className="text-sm theme-text-secondary font-medium">{teamAName}</div>
                            <div className="text-3xl font-black text-accent">{teamAScore}</div>
                        </div>
                        {winner === 'A' && <Crown className="w-8 h-8 text-accent-yellow" />}
                    </div>

                    <div className={`theme-card glass-strong rounded-2xl p-5 flex items-center justify-between ${winner === 'B' ? 'ring-1 ring-accent-warm/30' : ''
                        }`}>
                        <div>
                            <div className="text-sm theme-text-secondary font-medium">{teamBName}</div>
                            <div className="text-3xl font-black text-accent-warm">{teamBScore}</div>
                        </div>
                        {winner === 'B' && <Crown className="w-8 h-8 text-accent-yellow" />}
                    </div>
                </motion.div>
            )}

            <motion.div
                initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.7 }}
                className="w-full max-w-xs"
            >
                <button
                    onClick={() => resetGame()}
                    className="w-full bg-accent rounded-xl py-3.5 flex items-center justify-center gap-2 font-bold text-white
            active:scale-[0.97] transition-transform"
                >
                    <RotateCcw className="w-5 h-5" />
                    Jugar de Nuevo
                </button>
            </motion.div>
        </motion.div>
    );
}
