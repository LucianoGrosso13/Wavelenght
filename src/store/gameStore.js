import { create } from 'zustand';

const TOTAL_ROUNDS = 10;

const getInitialTheme = () => {
    if (typeof window !== 'undefined') {
        const saved = localStorage.getItem('wavelength-theme');
        if (saved) return saved;
    }
    return 'dark';
};

const initialState = {
    screen: 'home',
    gameMode: null,
    totalRounds: TOTAL_ROUNDS,
    currentRound: 0,
    currentCard: null,
    targetAngle: 0,
    needleAngle: 90,
    isTargetHidden: true,
    hasGuessed: false,
    roundScore: 0,

    // Co-op
    coopScore: 0,

    // Teams
    teamAScore: 0,
    teamBScore: 0,
    teamAName: 'Equipo A',
    teamBName: 'Equipo B',
    currentTeam: 'A',

    // Theme
    theme: getInitialTheme(),
};

export const useGameStore = create((set, get) => ({
    ...initialState,

    setScreen: (screen) => set({ screen }),
    setGameMode: (gameMode) => set({ gameMode }),
    setTeamNames: (teamAName, teamBName) => set({ teamAName, teamBName }),
    setTotalRounds: (totalRounds) => set({ totalRounds }),

    toggleTheme: () => {
        const newTheme = get().theme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('wavelength-theme', newTheme);
        set({ theme: newTheme });
    },

    startGame: (mode, getRandomCard) => {
        const card = getRandomCard();
        const targetAngle = Math.random() * 140 + 20;
        set({
            screen: 'game',
            gameMode: mode,
            currentRound: 1,
            currentCard: card,
            targetAngle,
            needleAngle: 90,
            isTargetHidden: true,
            hasGuessed: false,
            roundScore: 0,
            coopScore: 0,
            teamAScore: 0,
            teamBScore: 0,
            currentTeam: 'A',
        });
    },

    setNeedleAngle: (angle) => set({ needleAngle: angle }),

    toggleTarget: () => set((s) => ({ isTargetHidden: !s.isTargetHidden })),
    showTarget: () => set({ isTargetHidden: false }),
    hideTarget: () => set({ isTargetHidden: true }),

    calculateScore: () => {
        const { needleAngle, targetAngle } = get();
        const diff = Math.abs(needleAngle - targetAngle);

        let score = 0;
        if (diff <= 4) score = 4;
        else if (diff <= 10) score = 3;
        else if (diff <= 18) score = 2;
        else score = 0;

        return score;
    },

    submitGuess: () => {
        const state = get();
        const score = state.calculateScore();

        const updates = {
            hasGuessed: true,
            isTargetHidden: false,
            roundScore: score,
        };

        if (state.gameMode === 'coop') {
            updates.coopScore = state.coopScore + score;
        } else {
            if (state.currentTeam === 'A') {
                updates.teamAScore = state.teamAScore + score;
            } else {
                updates.teamBScore = state.teamBScore + score;
            }
        }

        set(updates);
    },

    // Skip card: draws a new card + target without advancing round
    skipCard: (getRandomCard) => {
        const card = getRandomCard();
        const targetAngle = Math.random() * 140 + 20;
        set({
            currentCard: card,
            targetAngle,
            needleAngle: 90,
            isTargetHidden: true,
            hasGuessed: false,
            roundScore: 0,
        });
    },

    nextRound: (getRandomCard) => {
        const state = get();

        if (state.currentRound >= state.totalRounds) {
            set({ screen: 'results' });
            return;
        }

        const card = getRandomCard();
        const targetAngle = Math.random() * 140 + 20;

        set({
            currentRound: state.currentRound + 1,
            currentCard: card,
            targetAngle,
            needleAngle: 90,
            isTargetHidden: true,
            hasGuessed: false,
            roundScore: 0,
            currentTeam: state.gameMode === 'teams'
                ? (state.currentTeam === 'A' ? 'B' : 'A')
                : 'A',
        });
    },

    resetGame: () => {
        const theme = get().theme;
        set({ ...initialState, theme });
    },
}));
