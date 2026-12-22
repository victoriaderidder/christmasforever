import { useCallback, useEffect, useState } from "react";
import validWords from "./la-befellena-wordle-dictionary.json";
import styles from "./la-befellena-wordle.module.css";

interface LaBefellenaWordleProps {
  onComplete: () => void;
}

type TileStatus = "correct" | "present" | "absent";

interface GuessAttempt {
  letters: string[];
  statuses: TileStatus[];
}

const ANSWER = "ANGEL";
const WORD_LENGTH = ANSWER.length;
const MAX_GUESSES = 6;
const VALID_WORDS = new Set(validWords);

const statusClassNames: Record<TileStatus, string> = {
  correct: styles.tileCorrect,
  present: styles.tilePresent,
  absent: styles.tileAbsent,
};

const evaluateGuess = (guess: string[]): TileStatus[] => {
  const answerLetters = Array.from(ANSWER);
  const statuses = Array<TileStatus>(WORD_LENGTH).fill("absent");
  const remainingLetters = new Map<string, number>();

  guess.forEach((letter, index) => {
    if (letter === answerLetters[index]) {
      statuses[index] = "correct";
      return;
    }

    const answerLetter = answerLetters[index];
    remainingLetters.set(
      answerLetter,
      (remainingLetters.get(answerLetter) ?? 0) + 1,
    );
  });

  guess.forEach((letter, index) => {
    if (statuses[index] === "correct") {
      return;
    }

    const remainingCount = remainingLetters.get(letter) ?? 0;
    if (remainingCount > 0) {
      statuses[index] = "present";
      remainingLetters.set(letter, remainingCount - 1);
    }
  });

  return statuses;
};

const LaBefellenaWordle = ({
  onComplete,
}: LaBefellenaWordleProps) => {
  const [currentGuess, setCurrentGuess] = useState<string[]>([]);
  const [guesses, setGuesses] = useState<GuessAttempt[]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [guessFeedback, setGuessFeedback] = useState("");
  const [isWinning, setIsWinning] = useState(false);

  const handleLetter = useCallback((letter: string) => {
    if (gameOver || isWinning || currentGuess.length >= WORD_LENGTH) {
      return;
    }

    setCurrentGuess((currentLetters) => [...currentLetters, letter]);
    setGuessFeedback("");
  }, [currentGuess.length, gameOver, isWinning]);

  const deleteLetter = useCallback(() => {
    if (!gameOver && !isWinning) {
      setCurrentGuess((currentLetters) => currentLetters.slice(0, -1));
      setGuessFeedback("");
    }
  }, [gameOver, isWinning]);

  const submitGuess = useCallback(() => {
    if (gameOver || isWinning || currentGuess.length !== WORD_LENGTH) {
      return;
    }

    const word = currentGuess.join("");
    if (!VALID_WORDS.has(word.toLowerCase())) {
      setGuessFeedback("NOT IN WORD LIST");
      return;
    }

    setGuessFeedback("");
    const attempt = {
      letters: currentGuess,
      statuses: evaluateGuess(currentGuess),
    };
    const nextGuesses = [...guesses, attempt];
    setGuesses(nextGuesses);
    setCurrentGuess([]);

    if (word === ANSWER) {
      setIsWinning(true);
    } else if (nextGuesses.length === MAX_GUESSES) {
      setGameOver(true);
    }
  }, [currentGuess, gameOver, guesses, isWinning]);

  useEffect(() => {
    if (!isWinning) {
      return;
    }

    const completionTimeout = window.setTimeout(onComplete, 3000);
    return () => window.clearTimeout(completionTimeout);
  }, [isWinning, onComplete]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        gameOver ||
        isWinning ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey
      ) {
        return;
      }

      if (event.key === "Enter") {
        if (currentGuess.length === WORD_LENGTH) {
          event.preventDefault();
          submitGuess();
        }
      } else if (event.key === "Backspace") {
        if (currentGuess.length > 0) {
          event.preventDefault();
          deleteLetter();
        }
      } else if (/^[a-z]$/i.test(event.key)) {
        if (currentGuess.length < WORD_LENGTH) {
          event.preventDefault();
          handleLetter(event.key.toUpperCase());
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    currentGuess.length,
    deleteLetter,
    gameOver,
    handleLetter,
    isWinning,
    submitGuess,
  ]);

  const restartGame = () => {
    setCurrentGuess([]);
    setGuesses([]);
    setGameOver(false);
    setGuessFeedback("");
    setIsWinning(false);
  };

  return (
    <div className={styles.puzzle}>
      <div
        className={styles.guessBoard}
        role="grid"
        aria-label="Word guesses"
      >
        {Array.from({ length: MAX_GUESSES }, (_, rowIndex) => {
          const attempt = guesses[rowIndex];
          const isCurrentRow =
            rowIndex === guesses.length && !gameOver && !isWinning;
          const isWinningRow = isWinning && rowIndex === guesses.length - 1;

          return (
            <div
              className={`${styles.guessRow} ${
                isWinningRow ? styles.winningRow : ""
              }`}
              key={rowIndex}
              role="row"
            >
              {Array.from({ length: WORD_LENGTH }, (_, columnIndex) => {
                const letter =
                  attempt?.letters[columnIndex] ??
                  (isCurrentRow ? currentGuess[columnIndex] : "");
                const status = attempt?.statuses[columnIndex];
                const isActiveTile =
                  isCurrentRow && columnIndex === currentGuess.length;
                const tileClass = [
                  status ? statusClassNames[status] : "",
                  !attempt && letter ? styles.tileFilled : "",
                  isActiveTile ? styles.tileActive : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <div
                    className={`${styles.tile} ${tileClass}`}
                    key={columnIndex}
                    role="gridcell"
                    aria-label={
                      attempt
                        ? `${letter}, ${attempt.statuses[columnIndex]}`
                        : `${letter || "Empty"}${isActiveTile ? ", active" : ""}`
                    }
                  >
                    {status === "correct" || status === "present" ? (
                      <span
                        className={`${styles.statusBell} ${
                          status === "correct"
                            ? styles.bellCorrect
                            : styles.bellPresent
                        }`}
                      >
                        {letter}
                      </span>
                    ) : (
                      letter
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      {guessFeedback && (
        <div className={styles.guessFeedback} role="status">
          {guessFeedback}
        </div>
      )}
      {gameOver && (
        <div className={styles.gameOver} role="status">
          <span>NO MORE GUESSES</span>
          <button type="button" onClick={restartGame}>
            PLAY AGAIN
          </button>
        </div>
      )}
    </div>
  );
};

export default LaBefellenaWordle;
