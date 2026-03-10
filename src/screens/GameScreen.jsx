import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { useCards } from '../hooks/useCards';
import Dial from '../components/Dial';
import {
    Eye, EyeOff, Check, ChevronRight, Home, SkipForward
} from 'lucide-react';

function ScoreBadge({ score }) {
    const config = {
        4: { label: '¡BULLSEYE!', textColor: 'text-accent-green', bgColor: 'bg-accent-green' },
        3: { label: '¡Muy cerca!', textColor: 'text-accent-yellow', bgColor: 'bg-accent-yellow' },
        2: { label: 'Casi...', textColor: 'text-accent-warm', bgColor: 'bg-accent-warm' },
        0: { label: 'Nope 💀', textColor: 'text-gray-400', bgColor: 'bg-gray-500' },
    };
    const c = config[score] || config[0];

    return (
        <motion.div
            className="flex flex-col items-center gap-1"
            initial={{ scale: 0, rotate: -10 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
        >
            <div className={`text-3xl font-black ${c.textColor}`}>+{score}</div>
            <div className={`px-4 py-1 rounded-full ${c.bgColor} text-white text-sm font-bold`}>
                {c.label}
            </div>
        </motion.div>
    );
}

export default function GameScreen() {
    const {
        currentCard, currentRound, totalRounds,
        isTargetHidden, hasGuessed, roundScore,
        gameMode, coopScore, teamAScore, teamBScore,
        currentTeam, teamAName, teamBName,
        toggleTarget, submitGuess, nextRound, skipCard, resetGame, theme,
    } = useGameStore();

    const { getRandomCard } = useCards();
    const isDark = theme === 'dark';
    const currentTeamName = currentTeam === 'A' ? teamAName : teamBName;

    return (
        <motion.div
            className="fixed inset-0 flex flex-col h-[100dvh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
        >
            {/* Header - compact */}
            <div className="flex items-center justify-between px-3 pt-2 pb-1 shrink-0">
                <button
                    onClick={() => resetGame()}
                    className="w-8 h-8 rounded-full theme-btn-secondary flex items-center justify-center"
                >
                    <Home className="w-4 h-4 theme-text-secondary" />
                </button>

                <div className="text-xs theme-text-secondary font-medium">
                    Ronda <span className="theme-text-primary font-bold">{currentRound}</span>
                    <span className="theme-text-muted">/{totalRounds}</span>
                </div>

                <div className="flex items-center gap-1.5">
                    {gameMode === 'coop' ? (
                        <div className="theme-card rounded-full px-2.5 py-0.5 text-sm font-bold text-accent">
                            {coopScore} pts
                        </div>
                    ) : (
                        <div className="flex gap-1.5">
                            <div className={`rounded-full px-2 py-0.5 text-xs font-bold transition-all duration-300 ${currentTeam === 'A'
                                    ? 'bg-accent/15 text-accent ring-1 ring-accent/30'
                                    : 'theme-btn-secondary theme-text-muted'
                                }`}>
                                A: {teamAScore}
                            </div>
                            <div className={`rounded-full px-2 py-0.5 text-xs font-bold transition-all duration-300 ${currentTeam === 'B'
                                    ? 'bg-accent-warm/15 text-accent-warm ring-1 ring-accent-warm/30'
                                    : 'theme-btn-secondary theme-text-muted'
                                }`}>
                                B: {teamBScore}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Team indicator */}
            {gameMode === 'teams' && (
                <motion.div key={currentTeam} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center shrink-0">
                    <span className={`text-[11px] font-bold tracking-wider uppercase ${currentTeam === 'A' ? 'text-accent' : 'text-accent-warm'
                        }`}>
                        Turno de {currentTeamName}
                    </span>
                </motion.div>
            )}

            {/* Card - compact */}
            <div className="px-3 py-1.5 shrink-0">
                <motion.div
                    key={`${currentRound}-${currentCard?.left_extreme}`}
                    initial={{ y: 10, opacity: 0, scale: 0.97 }}
                    animate={{ y: 0, opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                    className="theme-card rounded-xl p-3 glass"
                >
                    <div className="flex items-stretch gap-2">
                        <div className="flex-1 text-center">
                            <div className="text-[9px] font-bold text-accent-warm/60 uppercase tracking-wider mb-1">←</div>
                            <p className="text-[11px] font-medium theme-text-primary leading-snug">
                                {currentCard?.left_extreme}
                            </p>
                        </div>
                        <div className="w-px theme-divider self-stretch" />
                        <div className="flex-1 text-center">
                            <div className="text-[9px] font-bold text-accent/60 uppercase tracking-wider mb-1">→</div>
                            <p className="text-[11px] font-medium theme-text-primary leading-snug">
                                {currentCard?.right_extreme}
                            </p>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Dial area - fills remaining space but doesn't overflow */}
            <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-3">
                <Dial />

                <AnimatePresence>
                    {hasGuessed && (
                        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2">
                            <ScoreBadge score={roundScore} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* Bottom actions - always visible */}
            <div className="px-3 pb-4 pt-1.5 shrink-0">
                {!hasGuessed ? (
                    <div className="flex gap-2">
                        <button
                            onClick={toggleTarget}
                            className="theme-card glass rounded-xl px-3 py-2.5 flex items-center gap-1.5 active:scale-95 transition-transform"
                        >
                            {isTargetHidden ? (
                                <Eye className="w-4 h-4 theme-text-secondary" />
                            ) : (
                                <EyeOff className="w-4 h-4 theme-text-secondary" />
                            )}
                            <span className="text-xs font-medium theme-text-secondary">
                                {isTargetHidden ? 'Ver' : 'Ocultar'}
                            </span>
                        </button>
                        <button
                            onClick={() => skipCard(getRandomCard)}
                            className="theme-card glass rounded-xl px-3 py-2.5 flex items-center gap-1.5 active:scale-95 transition-transform"
                        >
                            <SkipForward className="w-4 h-4 theme-text-secondary" />
                            <span className="text-xs font-medium theme-text-secondary">Skip</span>
                        </button>
                        <button
                            onClick={submitGuess}
                            className="flex-1 bg-accent rounded-xl py-2.5 px-4 
                flex items-center justify-center gap-1.5 font-bold text-white
                active:scale-[0.97] transition-transform"
                        >
                            <Check className="w-4 h-4" />
                            <span className="text-sm">Confirmar</span>
                        </button>
                    </div>
                ) : (
                    <motion.button
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => nextRound(getRandomCard)}
                        className="w-full bg-accent rounded-xl py-3 px-6 
              flex items-center justify-center gap-2 font-bold text-white
              active:scale-[0.97] transition-transform"
                    >
                        {currentRound >= totalRounds ? (
                            <>Ver Resultados <ChevronRight className="w-5 h-5" /></>
                        ) : (
                            <>Siguiente Ronda <ChevronRight className="w-5 h-5" /></>
                        )}
                    </motion.button>
                )}
            </div>
        </motion.div>
    );
}
