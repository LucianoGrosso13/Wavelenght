import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { useCards } from '../hooks/useCards';
import {
    Users, Swords, ChevronRight, Radio, Minus, Plus, Sun, Moon
} from 'lucide-react';

export default function HomeScreen() {
    const { startGame, totalRounds, setTotalRounds, theme, toggleTheme } = useGameStore();
    const { getRandomCard, resetCards } = useCards();

    const handleStart = (mode) => {
        resetCards();
        startGame(mode, getRandomCard);
    };

    const isDark = theme === 'dark';

    return (
        <motion.div
            className="fixed inset-0 flex flex-col items-center justify-center px-6 overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
        >
            {/* Background effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full"
                    style={{
                        background: isDark
                            ? 'radial-gradient(circle, rgba(108,155,207,0.06) 0%, transparent 70%)'
                            : 'radial-gradient(circle, rgba(108,155,207,0.08) 0%, transparent 70%)'
                    }} />
            </div>

            {/* Theme toggle */}
            <button
                onClick={toggleTheme}
                className="absolute top-5 right-5 w-10 h-10 rounded-full theme-btn-secondary flex items-center justify-center transition-colors"
            >
                {isDark ? (
                    <Sun className="w-5 h-5 text-accent-yellow" />
                ) : (
                    <Moon className="w-5 h-5 text-accent-purple" />
                )}
            </button>

            {/* Logo */}
            <motion.div
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1, duration: 0.6, type: 'spring' }}
                className="mb-2 flex flex-col items-center"
            >
                <Radio className="w-10 h-10 text-accent mb-3" />
                <h1 className="text-5xl font-black tracking-tight text-shimmer">
                    WAVELENGTH
                </h1>
                <p className="text-sm theme-text-muted mt-1 font-light tracking-widest uppercase">
                    Sintonizá con tus amigos
                </p>
            </motion.div>

            {/* Rounds selector */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="theme-card glass rounded-2xl px-5 py-3 mt-6 mb-4 flex items-center gap-4"
            >
                <span className="theme-text-secondary text-sm font-medium">Rondas</span>
                <button
                    onClick={() => setTotalRounds(Math.max(3, totalRounds - 1))}
                    className="w-8 h-8 rounded-full theme-btn-secondary flex items-center justify-center transition-colors"
                >
                    <Minus className="w-4 h-4" />
                </button>
                <span className="text-2xl font-bold text-accent w-8 text-center">{totalRounds}</span>
                <button
                    onClick={() => setTotalRounds(Math.min(20, totalRounds + 1))}
                    className="w-8 h-8 rounded-full theme-btn-secondary flex items-center justify-center transition-colors"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </motion.div>

            {/* Mode buttons */}
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4, duration: 0.5 }}
                className="w-full max-w-xs space-y-3 mt-2"
            >
                <button
                    onClick={() => handleStart('coop')}
                    className="w-full theme-card glass-strong rounded-2xl p-4 flex items-center gap-4
            active:scale-[0.97] transition-all duration-150 group"
                >
                    <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center border border-accent/20">
                        <Users className="w-6 h-6 text-accent" />
                    </div>
                    <div className="text-left flex-1">
                        <div className="font-bold text-lg theme-text-primary">Co-op</div>
                        <div className="theme-text-secondary text-xs">Jueguen juntos por el puntaje máximo</div>
                    </div>
                    <ChevronRight className="w-5 h-5 theme-text-muted group-active:translate-x-1 transition-transform" />
                </button>

                <button
                    onClick={() => handleStart('teams')}
                    className="w-full theme-card glass-strong rounded-2xl p-4 flex items-center gap-4
            active:scale-[0.97] transition-all duration-150 group"
                >
                    <div className="w-12 h-12 rounded-xl bg-accent-warm/10 flex items-center justify-center border border-accent-warm/20">
                        <Swords className="w-6 h-6 text-accent-warm" />
                    </div>
                    <div className="text-left flex-1">
                        <div className="font-bold text-lg theme-text-primary">Equipos</div>
                        <div className="theme-text-secondary text-xs">Equipo A vs Equipo B</div>
                    </div>
                    <ChevronRight className="w-5 h-5 theme-text-muted group-active:translate-x-1 transition-transform" />
                </button>
            </motion.div>

            {/* Footer */}
            <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="absolute bottom-8 theme-text-muted text-xs tracking-wide"
            >
                Inspirado en el juego de mesa Wavelength
            </motion.p>
        </motion.div>
    );
}
