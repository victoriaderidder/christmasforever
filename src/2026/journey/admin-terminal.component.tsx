import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./admin-terminal.module.css";
import {
  NAUGHTY_LIST_ENTRIES,
  NICE_LIST_ENTRIES,
} from "./utils/2026-riddle-utils";
import ElfwardSleighRepairPuzzle from "./elfward-sleigh-repair-puzzle.component";
import LaBefellenaWordle from "./la-befellena-wordle.component";
import SantaLizzyCookieClicker from "./santa-lizzy-cookie-clicker.component";
import OperationClauseAudit from "./operation-clause-audit.component";

interface AdminTerminalProps {
  isOpen: boolean;
  onMinimize?: () => void;
  naughtyAccountNames: string[];
  niceAccountNames: string[];
  naughtyAccessUnlocked: boolean;
  showGoodwillNaughtyListDevOption: boolean;
  onNaughtyRedemptionComplete: (accountName: string) => void;
  onNaughtyNameSave: (accountName: string) => void;
  onDevNaughty: (accountName: string) => void;
  remainingUnplayedAccounts?: string[];
  autoLaunchAccount?: string;
}

type Account =
  | { name: string; access: "naughty" }
  | { name: string; access: "nice"; accessCode: string; hint: string };

interface AccountLoginState {
  attemptsRemaining: number;
  hasFailedLogin: boolean;
  hintVisible: boolean;
}

type AccountLoginStates = Record<string, AccountLoginState>;

const accounts: Account[] = [
  { name: "Santa Lizzy", access: "naughty" },
  { name: "Elfward", access: "naughty" },
  {
    name: "GoodWill Toward Men",
    access: "nice",
    accessCode: "iceberg",
    hint: "the bane of the mariner. a tooth in the sea. more of me is hidden than seen.",
  },
  { name: "La Befellena", access: "naughty" },
  {
    name: "Mysterious Teddy Bear",
    access: "nice",
    accessCode: "four",
    hint: "how many letters are in the answer to this question?",
  },
];

const MAX_ACCESS_CODE_ATTEMPTS = 3;
const ACCESS_CODE_FEEDBACK_DURATION_MS = 5000;

interface DesktopFile {
  name: string;
  content: string;
}

const desktopFiles: DesktopFile[] = [
  {
    name: "access.log",
    content: "CLAUSE ADMIN ACCESS LOG\nNo previous access events recorded.",
  },
  {
    name: "naughty-list.db",
    content: `NAUGHTY\n${NAUGHTY_LIST_ENTRIES.join("\n")}`,
  },
  {
    name: "nice-list.db",
    content: `NICE\n${NICE_LIST_ENTRIES.join("\n")}`,
  },
];

const createDefaultFileContents = (): Record<string, string> =>
  desktopFiles.reduce<Record<string, string>>((contents, file) => {
    contents[file.name] = file.content;
    return contents;
  }, {});

const createAccountLoginStates = (): AccountLoginStates =>
  accounts.reduce<AccountLoginStates>((states, account) => {
    if (account.access === "nice") {
      states[account.name] = {
        attemptsRemaining: MAX_ACCESS_CODE_ATTEMPTS,
        hasFailedLogin: false,
        hintVisible: false,
      };
    }

    return states;
  }, {});

const getCommandOutput = (command: string, accountName: string): string[] => {
  switch (command.toLowerCase()) {
    case "help":
      return [
        "help     Show available commands",
        "whoami   Show the current user",
        "status   Show system status",
        "ls       List available files",
        "open <filename>  Open a file in a desktop window",
        "clear    Clear the terminal",
        "exit     Close the admin session",
      ];
    case "whoami":
      return [accountName];
    case "status":
      return [
        "CLAUSE systems operational.",
        "Christmas delivery: on schedule.",
      ];
    case "ls":
      return desktopFiles.map(({ name }) => name);
    default:
      return [
        `Command not found: ${command}`,
        'Type "help" for available commands.',
      ];
  }
};

const AdminTerminal = ({
  isOpen,
  onMinimize,
  naughtyAccountNames,
  niceAccountNames,
  naughtyAccessUnlocked,
  showGoodwillNaughtyListDevOption,
  onNaughtyRedemptionComplete,
  onNaughtyNameSave,
  onDevNaughty,
  remainingUnplayedAccounts = [],
  autoLaunchAccount,
}: AdminTerminalProps) => {
  const [screen, setScreen] = useState<
    | "accounts"
    | "access-code"
    | "terminal"
    | "sleigh-repair"
    | "wordle"
    | "cookie-grid"
    | "operation-clause-audit"
  >("accounts");
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [message, setMessage] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [accessCodeFeedback, setAccessCodeFeedback] = useState("");
  const [accountLoginStates, setAccountLoginStates] = useState(
    createAccountLoginStates,
  );
  const [command, setCommand] = useState("");
  const [lines, setLines] = useState<string[]>([]);
  const [redemptionExitRequired, setRedemptionExitRequired] = useState(false);
  const [solvingRiddle, setSolvingRiddle] = useState(false);
  const [isFinalUnplayedAccountGame, setIsFinalUnplayedAccountGame] = useState(false);
  const [fileContents, setFileContents] = useState(createDefaultFileContents);
  const [fileDraft, setFileDraft] = useState("");
  const [fileSaveStatus, setFileSaveStatus] = useState("");
  const [listFilesLocked, setListFilesLocked] = useState(false);
  const [openedFile, setOpenedFile] = useState<DesktopFile | null>(null);
  const accessCodeInputRef = useRef<HTMLInputElement>(null);
  const terminalScreenRef = useRef<HTMLDivElement>(null);
  const prevIsOpenRef = useRef<boolean>(false);
  const selectedLoginState =
    selectedAccount?.access === "nice"
      ? accountLoginStates[selectedAccount.name]
      : undefined;
  const selectedAccountIsNaughty =
    selectedAccount !== null &&
    naughtyAccountNames.some(
      (name) => name.toLowerCase() === selectedAccount.name.toLowerCase(),
    );

  useEffect(() => {
    if (screen === "terminal" && terminalScreenRef.current) {
      terminalScreenRef.current.scrollTop =
        terminalScreenRef.current.scrollHeight;
    }
  }, [screen, lines, openedFile]);

  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setSelectedAccount(null);
      setScreen("accounts");
      setIsFinalUnplayedAccountGame(false);
      
      // Auto-select the only remaining unplayed account if at final redemption step
      if (remainingUnplayedAccounts.length === 1) {
        const finalAccountName = remainingUnplayedAccounts[0];
        const finalAccount = accounts.find((acc) => acc.name === finalAccountName);
        if (finalAccount) {
          setSelectedAccount(finalAccount);
          setScreen("terminal");
        }
      }
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, remainingUnplayedAccounts]);

  useEffect(() => {
    if (!accessCodeFeedback) {
      return;
    }

    const feedbackTimeout = window.setTimeout(() => {
      setAccessCodeFeedback("");
      accessCodeInputRef.current?.focus();
    }, ACCESS_CODE_FEEDBACK_DURATION_MS);

    return () => window.clearTimeout(feedbackTimeout);
  }, [accessCodeFeedback]);

  useEffect(() => {
    if (!autoLaunchAccount) {
      return;
    }

    const accountToLaunch = accounts.find(
      (acc) => acc.name === autoLaunchAccount,
    );
    if (accountToLaunch && accountToLaunch.access === "naughty") {
      setSelectedAccount(accountToLaunch);
      setScreen("terminal");
    }
  }, [autoLaunchAccount]);

  useEffect(() => {
    if (!selectedAccount || selectedAccount.access !== "naughty" || !autoLaunchAccount) {
      return;
    }

    launchGameForAccount(selectedAccount);
  }, [selectedAccount, autoLaunchAccount]);

  const updateAccountLoginState = (
    accountName: string,
    updates: Partial<AccountLoginState>,
  ) => {
    setAccountLoginStates((currentStates) => ({
      ...currentStates,
      [accountName]: {
        ...currentStates[accountName],
        ...updates,
      },
    }));
  };

  const returnToAccountSelection = () => {
    setScreen("accounts");
    setSelectedAccount(null);
    setAccessCode("");
    setAccessCodeFeedback("");
    setMessage("");
    setCommand("");
    setLines([]);
    setRedemptionExitRequired(false);
    setOpenedFile(null);
    setFileDraft("");
    setFileSaveStatus("");
  };

  const launchGameForAccount = (account: Account) => {
    if (account.name === "Mysterious Teddy Bear") {
      setScreen("operation-clause-audit");
    } else if (account.name === "Santa Lizzy") {
      setScreen("cookie-grid");
    } else if (account.name === "La Befellena") {
      setSolvingRiddle(true);
      setLines((prev) => [
        ...prev,
        "",
        "RIDDLE:",
        "D, D, P, V, C, C, D, ?, R",
        "",
        "What is the missing letter?",
      ]);
    } else if (account.name === "Elfward") {
      setScreen("sleigh-repair");
    } else if (account.name === "GoodWill Toward Men") {
      setScreen("wordle");
    }
  };

  const completeRedemption = () => {
    if (!selectedAccount) {
      throw new Error("Cannot complete redemption without a selected account.");
    }

    const accountName = selectedAccount.name;
    setCommand("");
    
    if (isFinalUnplayedAccountGame) {
      onNaughtyRedemptionComplete(accountName);
      return;
    }
    
    setLines((currentLines) => [
      ...currentLines,
      "You are now on the NICE LIST! Congratulations!",
      'Type "exit" to return to the main terminal.',
    ]);
    setRedemptionExitRequired(true);
    setOpenedFile(null);
    setFileDraft("");
    setFileSaveStatus("");
    setScreen("terminal");
    onNaughtyRedemptionComplete(accountName);
  };

  const selectAccount = (account: Account) => {
    setAccessCodeFeedback("");
    const isNaughtyAccount = naughtyAccountNames.some(
      (name) => name.toLowerCase() === account.name.toLowerCase(),
    );

    if (isNaughtyAccount && !naughtyAccessUnlocked) {
      setSelectedAccount(null);
      setAccessCode("");
      setScreen("accounts");
      setMessage("ACCESS DENIED. USER IS ON THE NAUGHTY LIST.");
      return;
    }

    setSelectedAccount(account);
    setAccessCode("");
    setMessage("");

    if (isNaughtyAccount) {
      setLines([
        `LIMITED ACCESS: ${account.name}`,
        `Welcome, ${account.name}.`,
        'Type "help" to list available commands.',
      ]);
      setScreen("terminal");
      return;
    }

    if (account.access === "nice") {
      const isFinalUnplayedAccount =
        remainingUnplayedAccounts.length === 1 &&
        remainingUnplayedAccounts.includes(account.name);

      if (isFinalUnplayedAccount) {
        setLines([
          "You are the purest soul at the North Pole.",
          "Only you can help me save Christmas!",
        ]);
        setCommand("continue");
        setScreen("terminal");
        return;
      }

      setScreen("access-code");
      return;
    }

    setLines([
      `ACCESS RESTORED: ${account.name}`,
      "Welcome back to the NICE LIST.",
      'Type "help" to list available commands.',
    ]);
    setScreen("terminal");
  };

  const submitAccessCode = () => {
    if (
      !selectedAccount ||
      selectedAccount.access !== "nice" ||
      !selectedLoginState ||
      selectedLoginState.attemptsRemaining === 0 ||
      accessCodeFeedback
    ) {
      return;
    }

    if (accessCode !== selectedAccount.accessCode) {
      setAccessCode("");
      const remainingAttempts = selectedLoginState.attemptsRemaining - 1;
      updateAccountLoginState(selectedAccount.name, {
        attemptsRemaining: remainingAttempts,
        hasFailedLogin: true,
      });
      setAccessCodeFeedback(
        `INCORRECT PASSWORD. ${remainingAttempts} ATTEMPTS REMAINING.`,
      );
      return;
    }

    setMessage("");
    setAccessCodeFeedback("");
    setLines([
      `ACCESS GRANTED: ${selectedAccount.name}`,
      `Welcome, ${selectedAccount.name}.`,
      'Type "help" to list available commands.',
    ]);
    setScreen("terminal");
  };

  const submitCommand = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const submittedCommand = command.trim();
    if (!submittedCommand) {
      return;
    }

    setCommand("");
    if (!selectedAccount) {
      return;
    }

    if (redemptionExitRequired) {
      if (submittedCommand.toLowerCase() === "exit") {
        returnToAccountSelection();
      } else {
        setLines((currentLines) => [
          ...currentLines,
          `$ ${submittedCommand}`,
          'Type "exit" to return to the main terminal.',
        ]);
      }
      return;
    }

    if (solvingRiddle) {
      const answer = submittedCommand.toLowerCase().trim();
      if (answer === "blitzen") {
        setLines((currentLines) => [
          ...currentLines,
          `$ ${submittedCommand}`,
          "Correct! Blitzen was the missing reindeer.",
        ]);
        setSolvingRiddle(false);
        completeRedemption();
      } else {
        setLines((currentLines) => [
          ...currentLines,
          `$ ${submittedCommand}`,
          "Incorrect. Try again.",
        ]);
      }
      return;
    }

    if (
      process.env.NODE_ENV === "development" &&
      submittedCommand.toLowerCase() === "dev nice"
    ) {
      setLines((currentLines) => [...currentLines, `$ ${submittedCommand}`]);
      completeRedemption();
      return;
    }

    if (
      process.env.NODE_ENV === "development" &&
      submittedCommand.toLowerCase() === "dev naughty"
    ) {
      setLines((currentLines) => [
        ...currentLines,
        `$ ${submittedCommand}`,
        "You are now on the NAUGHTY LIST.",
        'Type "help" to list available commands.',
      ]);
      setOpenedFile(null);
      setFileDraft("");
      setFileSaveStatus("");
      onDevNaughty(selectedAccount.name);
      return;
    }

    if (
      process.env.NODE_ENV === "development" &&
      showGoodwillNaughtyListDevOption &&
      submittedCommand.toLowerCase() === "dev save goodwill"
    ) {
      setLines((currentLines) => [...currentLines, `$ ${submittedCommand}`]);
      handleListSaveAttempt("GoodWill Toward Men");
      return;
    }

    if (
      process.env.NODE_ENV === "development" &&
      submittedCommand.toLowerCase() === "dev save teddy"
    ) {
      setLines((currentLines) => [...currentLines, `$ ${submittedCommand}`]);
      handleListSaveAttempt("Mysterious Teddy Bear");
      return;
    }

    if (selectedAccountIsNaughty) {
      const naughtyCommand = submittedCommand.toLowerCase();
      if (naughtyCommand === "help") {
        setLines((currentLines) => [
          ...currentLines,
          `$ ${submittedCommand}`,
          "redemption: Redeem yourself.",
        ]);
        return;
      }

      if (naughtyCommand === "redemption") {
        const isSantaLizzy = selectedAccount.name === "Santa Lizzy";
        const isLaBefellena = selectedAccount.name === "La Befellena";
        const isTeddyBear = selectedAccount.name === "Mysterious Teddy Bear";
        
        if (isLaBefellena) {
          setSolvingRiddle(true);
          setLines((currentLines) => [
            ...currentLines,
            `$ ${submittedCommand}`,
            "",
            "RIDDLE:",
            "D, D, P, V, C, C, D, ?, R",
            "",
            "What is the missing letter?",
          ]);
          return;
        }
        
        const redemptionGame = isTeddyBear
          ? "operation-clause-audit"
          : isSantaLizzy
            ? "cookie-grid"
            : "sleigh-repair";
        setLines((currentLines) => [
          ...currentLines,
          `$ ${submittedCommand}`,
          isTeddyBear
            ? "Initiating Operation Clause Audit..."
            : isSantaLizzy
              ? "Starting cookie identification sequence..."
              : "Starting sleigh repair sequence...",
        ]);
        setScreen(redemptionGame);
        return;
      }

      const response = [
        `Command not found: ${submittedCommand}`,
        'Type "help" for available commands.',
      ];
      setLines((currentLines) => [
        ...currentLines,
        `$ ${submittedCommand}`,
        ...response,
      ]);
      return;
    }

    if (selectedAccount && selectedAccount.access === "nice") {
      const niceCommand = submittedCommand.toLowerCase();

      if (niceCommand === "continue") {
        const isFinalUnplayedAccount =
          remainingUnplayedAccounts.length === 1 &&
          remainingUnplayedAccounts.includes(selectedAccount.name);

        if (isFinalUnplayedAccount) {
          setCommand("");
          setLines((currentLines) => [...currentLines, `$ ${submittedCommand}`]);
          setIsFinalUnplayedAccountGame(true);
          
          if (selectedAccount.name === "Mysterious Teddy Bear") {
            setScreen("operation-clause-audit");
          } else if (selectedAccount.name === "GoodWill Toward Men") {
            setScreen("wordle");
          }
          return;
        }
      }

      if (niceCommand === "help") {
        const helpLines = naughtyAccessUnlocked
          ? ["redemption: Complete a challenge."]
          : ["ls: List files.", "open <filename>: Open a file.", "clear: Clear the screen.", "exit: Exit."];
        setLines((currentLines) => [
          ...currentLines,
          `$ ${submittedCommand}`,
          ...helpLines,
        ]);
        return;
      }

      if (niceCommand === "redemption") {
        if (!naughtyAccessUnlocked) {
          setLines((currentLines) => [
            ...currentLines,
            `$ ${submittedCommand}`,
            `Command not found: ${submittedCommand}`,
            'Type "help" for available commands.',
          ]);
          return;
        }

        const isGoodwill = selectedAccount.name === "GoodWill Toward Men";
        const redemptionGame = isGoodwill ? "wordle" : "terminal";
        setLines((currentLines) => [
          ...currentLines,
          `$ ${submittedCommand}`,
          isGoodwill
            ? "Starting Wordle..."
            : "No challenge available for this account.",
        ]);
        if (isGoodwill) {
          setScreen(redemptionGame);
        }
        return;
      }
    }

    if (submittedCommand.toLowerCase() === "clear") {
      setLines([]);
      return;
    }
    if (submittedCommand.toLowerCase() === "exit") {
      returnToAccountSelection();
      return;
    }
    const [commandName, ...argumentsList] = submittedCommand.split(/\s+/);
    if (commandName.toLowerCase() === "open") {
      const requestedFile = argumentsList.join(" ");
      const file = desktopFiles.find(
        ({ name }) => name.toLowerCase() === requestedFile.toLowerCase(),
      );
      const accessDenied =
        listFilesLocked &&
        (file?.name === "nice-list.db" || file?.name === "naughty-list.db");
      const fileResponse: string[] = [];
      if (accessDenied) {
        fileResponse.push("ACCESS DENIED.");
      } else if (!file) {
        fileResponse.push(
          requestedFile
            ? `File not found: ${requestedFile}`
            : "Usage: open <filename>",
        );
      }
      setLines((currentLines) => [
        ...currentLines,
        `$ ${submittedCommand}`,
        ...fileResponse,
      ]);
      if (accessDenied) {
        setOpenedFile(null);
        setFileDraft("");
        setFileSaveStatus("");
        return;
      }

      setOpenedFile(file ?? null);
      const currentListContents: Record<string, string> = {
        "naughty-list.db": `NAUGHTY\n${naughtyAccountNames.join("\n")}`,
        "nice-list.db": `NICE\n${niceAccountNames.join("\n")}`,
      };
      setFileDraft(
        file ? (currentListContents[file.name] ?? fileContents[file.name]) : "",
      );
      setFileSaveStatus("");
      return;
    }

    setLines((currentLines) => [
      ...currentLines,
      `$ ${submittedCommand}`,
      ...getCommandOutput(submittedCommand, selectedAccount.name),
    ]);
  };

  const handleListSaveAttempt = (accountName: string) => {
    setOpenedFile(null);
    setListFilesLocked(true);
    setSelectedAccount(null);
    setAccessCode("");
    setAccessCodeFeedback("");
    setMessage("");
    setCommand("");
    setLines([]);
    setFileDraft("");
    setFileSaveStatus("");
    setScreen("accounts");
    onNaughtyNameSave(accountName);
  };

  const saveOpenedFile = () => {
    if (!openedFile) {
      return;
    }

    const attemptedListSave =
      openedFile.name === "nice-list.db" ||
      openedFile.name === "naughty-list.db";

    if (attemptedListSave) {
      if (!selectedAccount) {
        throw new Error("Cannot save a list file without a selected account.");
      }

      handleListSaveAttempt(selectedAccount.name);
      return;
    }

    const contents = {
      ...fileContents,
      [openedFile.name]: fileDraft,
    };
    setFileContents(contents);
    setFileSaveStatus("Saved.");
  };

  return (
    <>
      <section
        className={styles.terminal}
        aria-label={
          screen === "sleigh-repair"
            ? "Elfward sleigh repair puzzle"
            : screen === "wordle"
              ? "La Befellena Wordle"
              : screen === "cookie-grid"
                ? "Santa Lizzy cookie challenge"
                : screen === "terminal"
                  ? "North Pole admin terminal"
                  : "North Pole admin sign-on"
        }
        onClick={(event) => event.stopPropagation()}
      >
        <header className={styles.header}>
          <span className={styles.indicator} />
          <span>
            CLAUSE /{" "}
            {screen === "sleigh-repair"
              ? "SLEIGH REPAIR"
              : screen === "wordle"
                ? "WORDLE"
                : screen === "cookie-grid"
                  ? "COOKIE IDENTIFICATION"
                  : screen === "operation-clause-audit"
                    ? "FORENSIC AUDIT"
                    : screen === "terminal"
                    ? selectedAccountIsNaughty
                      ? "LIMITED ACCESS"
                      : "ADMIN ACCESS"
                    : "ADMIN SIGN-ON"}
          </span>
          {screen !== "accounts" && !redemptionExitRequired && (
            <button
              className={styles.backButton}
              type="button"
              onClick={returnToAccountSelection}
            >
              Back
            </button>
          )}
        </header>
        {screen === "sleigh-repair" && selectedAccount ? (
          <div className={styles.screen}>
            <ElfwardSleighRepairPuzzle
              accountName={selectedAccount.name}
              onComplete={completeRedemption}
            />
          </div>
        ) : screen === "wordle" && selectedAccount ? (
          <div className={styles.screen}>
            <LaBefellenaWordle onComplete={completeRedemption} />
          </div>
        ) : screen === "cookie-grid" && selectedAccount ? (
          <div className={styles.screen}>
            <SantaLizzyCookieClicker onComplete={completeRedemption} />
          </div>
        ) : screen === "operation-clause-audit" && selectedAccount ? (
          <div className={styles.screen}>
            <OperationClauseAudit
              accountName={selectedAccount.name}
              onComplete={completeRedemption}
            />
          </div>
        ) : screen === "terminal" && selectedAccount ? (
          <div className={styles.screen} ref={terminalScreenRef}>
            <div className={styles.output} role="log" aria-live="polite">
              {lines.map((line, index) => (
                <div
                  key={`${index}-${line}`}
                  className={
                    line === "ACCESS DENIED."
                      ? styles.message
                      : line ===
                          "You are now on the NICE LIST! Congratulations!"
                        ? styles.redemptionMessage
                        : undefined
                  }
                >
                  {line}
                </div>
              ))}
            </div>
            <form className={styles.commandLine} onSubmit={submitCommand}>
              <label className={styles.prompt} htmlFor="admin-terminal-command">
                $
              </label>
              <span className={styles.inputDisplay} aria-hidden="true">
                <span>{command}</span>
                <span className={styles.cursor} data-testid="terminal-cursor" />
              </span>
              <input
                id="admin-terminal-command"
                className={styles.commandInput}
                aria-label="Terminal command"
                autoComplete="off"
                autoFocus
                spellCheck={false}
                value={command}
                onChange={(event) => setCommand(event.target.value)}
              />
            </form>
          </div>
        ) : (
          <div className={`${styles.screen} ${styles.login}`}>
            <h2 className={styles.loginTitle}>SELECT YOUR ACCOUNT:</h2>
            <div
              className={styles.accountList}
              role="group"
              aria-label="Characters"
            >
              {accounts
                .filter((account) => {
                  if (remainingUnplayedAccounts.length > 0) {
                    return remainingUnplayedAccounts.includes(account.name);
                  }
                  return true;
                })
                .map((account) => (
                <button
                  key={account.name}
                  className={styles.accountButton}
                  type="button"
                  onClick={() => selectAccount(account)}
                >
                  &gt; {account.name}
                </button>
              ))}
            </div>
            {screen === "access-code" &&
              selectedAccount?.access === "nice" &&
              selectedLoginState && (
                <div className={styles.accessCodeLine}>
                  <span className={styles.accessCodePromptLine}>
                    <span className={styles.prompt}>password:</span>
                    <span
                      className={styles.inputDisplay}
                      aria-hidden={!accessCodeFeedback}
                    >
                      <span
                        className={
                          accessCodeFeedback
                            ? styles.accessCodeFeedback
                            : undefined
                        }
                        role={accessCodeFeedback ? "alert" : undefined}
                      >
                        {accessCodeFeedback || "•".repeat(accessCode.length)}
                      </span>
                      {!accessCodeFeedback &&
                        selectedLoginState.attemptsRemaining > 0 && (
                          <span className={styles.cursor} />
                        )}
                    </span>
                  </span>
                  <input
                    id="admin-access-code"
                    name="admin-access-code"
                    aria-label="Admin access code"
                    className={styles.accessCodeInput}
                    type="text"
                    autoComplete="off"
                    data-bwignore="1"
                    autoFocus
                    autoCapitalize="off"
                    disabled={selectedLoginState.attemptsRemaining === 0}
                    readOnly={Boolean(accessCodeFeedback)}
                    ref={accessCodeInputRef}
                    spellCheck={false}
                    value={accessCode}
                    onChange={(event) => setAccessCode(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        submitAccessCode();
                      }
                    }}
                  />
                  {selectedLoginState.hasFailedLogin && !accessCodeFeedback && (
                    <span className={styles.attemptStatus} role="status">
                      {selectedLoginState.attemptsRemaining} ATTEMPTS REMAINING
                    </span>
                  )}
                </div>
              )}
            {selectedAccount?.access === "nice" &&
              selectedLoginState?.hasFailedLogin &&
              selectedLoginState && (
                <div className={styles.hintBlock}>
                  <button
                    className={styles.hintButton}
                    type="button"
                    aria-expanded={selectedLoginState.hintVisible}
                    onClick={() =>
                      updateAccountLoginState(selectedAccount.name, {
                        hintVisible: !selectedLoginState.hintVisible,
                      })
                    }
                  >
                    forgot password?
                  </button>
                  {selectedLoginState.hintVisible && (
                    <p className={styles.hintText}>{selectedAccount.hint}</p>
                  )}
                </div>
              )}
            {message && (
              <p className={styles.message} role="alert">
                {message}
              </p>
            )}
          </div>
        )}
      </section>
      {screen === "terminal" && selectedAccount && openedFile && (
        <section
          className={styles.fileWindow}
          aria-label={`Desktop window: ${openedFile.name}`}
          onClick={(event) => event.stopPropagation()}
        >
          <header className={styles.fileWindowTitlebar}>
            <span>{openedFile.name}</span>
            <button
              className={styles.fileWindowClose}
              type="button"
              aria-label={`Close ${openedFile.name}`}
              onClick={() => setOpenedFile(null)}
            >
              x
            </button>
          </header>
          <div className={styles.fileWindowBody}>
            <textarea
              className={styles.fileEditor}
              aria-label={`${openedFile.name} contents`}
              spellCheck={false}
              value={fileDraft}
              onChange={(event) => {
                setFileDraft(event.target.value);
                setFileSaveStatus("Unsaved changes.");
              }}
            />
            <footer className={styles.fileWindowFooter}>
              <span role="status">{fileSaveStatus}</span>
              <button
                className={styles.fileSaveButton}
                type="button"
                onClick={saveOpenedFile}
              >
                Save
              </button>
            </footer>
          </div>
        </section>
      )}
    </>
  );
};

export default AdminTerminal;
