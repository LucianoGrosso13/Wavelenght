import { useCallback, useRef } from 'react';
import cardsData from '../data/cards.json';

export function useCards() {
    const usedIndices = useRef(new Set());

    const getRandomCard = useCallback(() => {
        if (usedIndices.current.size >= cardsData.length) {
            usedIndices.current.clear();
        }

        let index;
        do {
            index = Math.floor(Math.random() * cardsData.length);
        } while (usedIndices.current.has(index));

        usedIndices.current.add(index);
        return cardsData[index];
    }, []);

    const resetCards = useCallback(() => {
        usedIndices.current.clear();
    }, []);

    const remainingCards = cardsData.length - usedIndices.current.size;

    return { getRandomCard, resetCards, remainingCards, totalCards: cardsData.length };
}
