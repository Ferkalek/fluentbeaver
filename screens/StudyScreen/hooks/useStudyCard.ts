import { useState } from 'react';

export function useStudyCard() {
  const [revealed, setRevealed] = useState(false);

  function revealAnswer() {
    setRevealed(true);
  }

  function toggleAnswer() {
    setRevealed((current) => !current);
  }

  function resetCard() {
    setRevealed(false);
  }

  return {
    revealed,
    revealAnswer,
    toggleAnswer,
    resetCard,
  };
}
