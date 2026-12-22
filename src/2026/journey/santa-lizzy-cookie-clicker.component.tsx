import { useEffect, useRef, useState } from "react";
import cookieImage from "../../assets/img/cookie.png";
import styles from "./santa-lizzy-cookie-clicker.module.css";

interface SantaLizzyCookieClickerProps {
  onComplete: () => void;
}

const COOKIE_COUNT = 25;

interface CookieTile {
  id: number;
  isTarget: boolean;
}

const createShuffledCookies = (
  previousTargetIndex?: number,
  excludedTargetIndex?: number,
): CookieTile[] => {
  const targetId = Math.floor(Math.random() * COOKIE_COUNT);
  const cookies = Array.from({ length: COOKIE_COUNT }, (_, id) => ({
    id,
    isTarget: id === targetId,
  }));

  for (let index = cookies.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [cookies[index], cookies[swapIndex]] = [cookies[swapIndex], cookies[index]];
  }

  const targetIndex = cookies.findIndex((cookie) => cookie.isTarget);
  const excludedIndexes = [previousTargetIndex, excludedTargetIndex].filter(
    (index): index is number => index !== undefined,
  );
  if (excludedIndexes.includes(targetIndex)) {
    const availableIndexes = cookies
      .map((_, index) => index)
      .filter(
        (index) =>
          index !== targetIndex && !excludedIndexes.includes(index),
      );
    const swapIndex =
      availableIndexes[Math.floor(Math.random() * availableIndexes.length)];
    [cookies[targetIndex], cookies[swapIndex]] = [
      cookies[swapIndex],
      cookies[targetIndex],
    ];
  }

  return cookies;
};

const SantaLizzyCookieClicker = ({
  onComplete,
}: SantaLizzyCookieClickerProps) => {
  const [cookies, setCookies] = useState(createShuffledCookies);
  const [round, setRound] = useState<1 | 2>(1);
  const [isShuffling, setIsShuffling] = useState(false);
  const shuffleTimeoutRef = useRef<number | null>(null);
  const boardStageRef = useRef<HTMLDivElement | null>(null);

  useEffect(
    () => () => {
      if (shuffleTimeoutRef.current !== null) {
        window.clearTimeout(shuffleTimeoutRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    const stage = boardStageRef.current;
    if (round !== 2 || isShuffling || !stage) {
      return;
    }

    const animations: Animation[] = [];
    const animateCookies = () => {
      animations.forEach((animation) => animation.cancel());
      animations.length = 0;

      const maxLeft = Math.max(
        0,
        stage.clientWidth -
          (stage.querySelector<HTMLButtonElement>("[data-cookie-id]")
            ?.offsetWidth ?? 0),
      );
      const maxTop = Math.max(
        0,
        stage.clientHeight -
          (stage.querySelector<HTMLButtonElement>("[data-cookie-id]")
            ?.offsetHeight ?? 0),
      );

      stage
        .querySelectorAll<HTMLButtonElement>("[data-cookie-id]")
        .forEach((cookie) => {
          const positions = Array.from({ length: 8 }, () => ({
            left: `${Math.random() * maxLeft}px`,
            top: `${Math.random() * maxTop}px`,
          }));
          const animation = cookie.animate(positions, {
            duration: 10000 + Math.random() * 6000,
            iterations: Infinity,
            easing: "linear",
          });
          animations.push(animation);
        });
    };

    animateCookies();
    const resizeObserver = new ResizeObserver(animateCookies);
    resizeObserver.observe(stage);

    return () => {
      resizeObserver.disconnect();
      animations.forEach((animation) => animation.cancel());
    };
  }, [cookies, isShuffling, round]);

  const chooseCookie = (cookieIndex: number) => {
    if (cookies[cookieIndex].isTarget) {
      if (round === 1) {
        setCookies((currentCookies) => {
          const previousTargetIndex = currentCookies.findIndex(
            (cookie) => cookie.isTarget,
          );
          return createShuffledCookies(previousTargetIndex, cookieIndex);
        });
        setRound(2);
        return;
      }

      onComplete();
      return;
    }

    setIsShuffling(true);
    setCookies((currentCookies) => {
      const previousTargetIndex = currentCookies.findIndex(
        (cookie) => cookie.isTarget,
      );
      return createShuffledCookies(previousTargetIndex, cookieIndex);
    });
    shuffleTimeoutRef.current = window.setTimeout(() => {
      setIsShuffling(false);
      shuffleTimeoutRef.current = null;
    }, 650);
  };

  return (
    <div className={styles.challenge}>
      <div
        ref={boardStageRef}
        className={`${styles.boardStage} ${
          round === 2 ? styles.frenzyStage : ""
        }`}
      >
        {isShuffling ? (
          <div className={styles.shuffleMessage} role="status" aria-live="polite">
            NOPE
          </div>
        ) : (
          <div
            className={`${styles.cookieGrid} ${
              round === 2 ? styles.frenzyGrid : ""
            }`}
            role="group"
            aria-label="Grid of 25 chocolate chip cookies"
          >
            {cookies.map((cookie, cookieIndex) => (
              <button
                key={cookie.id}
                className={`${styles.cookieButton} ${
                  round === 2 ? styles.flyingCookie : ""
                }`}
                type="button"
                aria-label={`Cookie ${cookieIndex + 1}`}
                data-cookie-id={round === 2 ? cookie.id : undefined}
                onClick={() => chooseCookie(cookieIndex)}
              >
                <img className={styles.cookieImage} src={cookieImage} alt="" />
                {cookie.isTarget && (
                  <span
                    className={styles.extraChocolateChip}
                    aria-hidden="true"
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SantaLizzyCookieClicker;
