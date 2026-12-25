import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Story from "../../components/story.component";
import styles from "../App2026.module.css";
import terminalStyles from "./admin-terminal.module.css";
import AdminTerminal from "./admin-terminal.component";
import {
  buildJourney2026Steps,
  NAUGHTY_LIST_ENTRIES,
  NICE_LIST_ENTRIES,
} from "./utils/2026-riddle-utils";

const ADMIN_TERMINAL_STEP_INDEX = 6;
const NAUGHTY_NAME_STORY_INDEX = 7;

export interface Journey2026Props {
  handleEnd?: () => void;
  step?: string;
}

export const Journey2026 = ({
  handleEnd,
  step: propStep,
}: Journey2026Props) => {
  const { step: routeStep } = useParams<{ step: string }>();
  const navigate = useNavigate();
  const step = routeStep || propStep;
  const parsedIndex = step !== undefined ? Number.parseInt(step, 10) : 0;
  const index = Math.max(0, Number.isNaN(parsedIndex) ? 0 : parsedIndex);
  const [hasMountedAdminTerminal, setHasMountedAdminTerminal] = useState(false);
  const [adminTerminalOpen, setAdminTerminalOpen] = useState(false);
  const [theListOpen, setTheListOpen] = useState(false);
  const theListLauncherRef = useRef<HTMLButtonElement>(null);
  const theListWindowRef = useRef<HTMLElement>(null);
  const [accountLists, setAccountLists] = useState({
    naughty: NAUGHTY_LIST_ENTRIES,
    nice: NICE_LIST_ENTRIES,
  });
  const [redeemedAccounts, setRedeemedAccounts] = useState<string[]>([]);
  const [naughtyNameSaveAttemptedBy, setNaughtyNameSaveAttemptedBy] = useState<
    string | null
  >(null);

  const goNext = () => navigate(`/2026/${index + 1}`);
  const storyArray = buildJourney2026Steps({
    onChoiceComplete: goNext,
    naughtyNameSaveAttemptedBy,
    redeemedAccounts,
  });
  const isInitialAdminStep = index === ADMIN_TERMINAL_STEP_INDEX;
  const shouldShowAdminTerminal = isInitialAdminStep || hasMountedAdminTerminal;
  const isAdminTerminalVisible = isInitialAdminStep || adminTerminalOpen;
  const terminalInvitationStepIndex = storyArray.length - 2;
  const isTerminalInvitationStep = index === terminalInvitationStepIndex;
  const naughtyAccessUnlocked = index >= terminalInvitationStepIndex;

  useEffect(() => {
    if (!theListOpen) {
      return;
    }

    const handleOutsidePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      if (
        theListLauncherRef.current?.contains(target) ||
        theListWindowRef.current?.contains(target)
      ) {
        return;
      }

      setTheListOpen(false);
    };

    document.addEventListener("pointerdown", handleOutsidePointerDown);
    return () => {
      document.removeEventListener("pointerdown", handleOutsidePointerDown);
    };
  }, [theListOpen]);

  const moveAccountToList = (
    accountName: string,
    destination: "naughty" | "nice",
  ) => {
    setAccountLists((currentLists) => {
      const source = destination === "naughty" ? "nice" : "naughty";
      const targetEntries = currentLists[destination];
      const updatedTarget =
        targetEntries.indexOf(accountName) >= 0
          ? targetEntries
          : targetEntries.concat(accountName);
      const updatedSource = currentLists[source].filter(
        (entry) => entry !== accountName,
      );

      return destination === "naughty"
        ? { naughty: updatedTarget, nice: updatedSource }
        : { nice: updatedTarget, naughty: updatedSource };
    });
  };

  const closeAdminTerminal = () => {
    if (isInitialAdminStep) {
      setHasMountedAdminTerminal(true);
      setAdminTerminalOpen(false);
      navigate(`/2026/${index + 2}`);
      return;
    }

    setAdminTerminalOpen(false);
    if (isTerminalInvitationStep) {
      navigate(`/2026/${index + 1}`);
    }
  };

  const handleNaughtyNameSave = (accountName: string) => {
    setHasMountedAdminTerminal(true);
    setAdminTerminalOpen(false);
    setNaughtyNameSaveAttemptedBy(accountName);
    moveAccountToList(accountName, "naughty");
    if (index !== NAUGHTY_NAME_STORY_INDEX) {
      navigate(`/2026/${NAUGHTY_NAME_STORY_INDEX}`);
    }
  };

  const handleNaughtyRedemptionComplete = (accountName: string) => {
    const updatedRedeemed = [...redeemedAccounts, accountName];
    setRedeemedAccounts(updatedRedeemed);
    moveAccountToList(accountName, "nice");
    
    const allNaughtyRedeemed = updatedRedeemed.length === NAUGHTY_LIST_ENTRIES.length;
    
    if (allNaughtyRedeemed) {
      setHasMountedAdminTerminal(true);
      setAdminTerminalOpen(false);
      navigate(`/2026/${index + 1}`);
    }
  };

  const increment = () => {
    if (handleEnd && index === storyArray.length - 1) {
      handleEnd();
    }
    goNext();
  };

  const isFallbackStory = index >= storyArray.length;
  const currentStep = isFallbackStory ? (
    <Story story="More 2026 story coming soon." hideButton />
  ) : (
    storyArray[index]
  );
  const handleStoryClick = () => {
    if (isFallbackStory) {
      return;
    }

    if (isTerminalInvitationStep) {
      setHasMountedAdminTerminal(true);
      setAdminTerminalOpen(true);
      return;
    }

    increment();
  };

  return (
    <div className={styles.journey2026}>
      <div className="story" onClick={handleStoryClick}>
        {isAdminTerminalVisible ? null : currentStep}
      </div>
      {shouldShowAdminTerminal && (
        <div
          className={`${terminalStyles.terminalOverlay} ${
            isAdminTerminalVisible ? "" : terminalStyles.terminalOverlayHidden
          }`}
          aria-hidden={!isAdminTerminalVisible}
          onClick={(event) => event.stopPropagation()}
        >
          <AdminTerminal
            onMinimize={
              isInitialAdminStep || isTerminalInvitationStep
                ? undefined
                : closeAdminTerminal
            }
            naughtyAccountNames={accountLists.naughty}
            niceAccountNames={accountLists.nice}
            naughtyAccessUnlocked={naughtyAccessUnlocked}
            showGoodwillNaughtyListDevOption={
              isInitialAdminStep && process.env.NODE_ENV === "development"
            }
            onNaughtyRedemptionComplete={handleNaughtyRedemptionComplete}
            onNaughtyNameSave={handleNaughtyNameSave}
            onDevNaughty={(accountName) =>
              moveAccountToList(accountName, "naughty")
            }
          />
        </div>
      )}
      {index >= NAUGHTY_NAME_STORY_INDEX && !isAdminTerminalVisible && (
        <button
          className={terminalStyles.terminalLauncher}
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            setHasMountedAdminTerminal(true);
            setAdminTerminalOpen(true);
          }}
        >
          Open Admin Terminal
        </button>
      )}
      {index >= NAUGHTY_NAME_STORY_INDEX && (
        <button
          ref={theListLauncherRef}
          className={`${terminalStyles.terminalLauncher} ${terminalStyles.listLauncher}`}
          type="button"
          aria-expanded={theListOpen}
          aria-controls="north-pole-list-window"
          onClick={(event) => {
            event.stopPropagation();
            setTheListOpen((isOpen) => !isOpen);
          }}
        >
          The List
        </button>
      )}
      {index >= NAUGHTY_NAME_STORY_INDEX && theListOpen && (
        <section
          ref={theListWindowRef}
          id="north-pole-list-window"
          className={`${terminalStyles.fileWindow} ${terminalStyles.theListWindow}`}
          aria-label="The List"
          onClick={(event) => event.stopPropagation()}
        >
          <div className={terminalStyles.theListContent}>
            <section>
              <h2 className={terminalStyles.theListHeading}>NAUGHTY</h2>
              <ul className={terminalStyles.theListEntries}>
                {accountLists.naughty.map((accountName) => (
                  <li key={accountName}>{accountName}</li>
                ))}
              </ul>
            </section>
            <section>
              <h2 className={terminalStyles.theListHeading}>NICE</h2>
              <ul className={terminalStyles.theListEntries}>
                {accountLists.nice.map((accountName) => (
                  <li key={accountName}>{accountName}</li>
                ))}
              </ul>
            </section>
          </div>
        </section>
      )}
    </div>
  );
};
