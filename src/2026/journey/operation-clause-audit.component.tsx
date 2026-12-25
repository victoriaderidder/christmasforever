import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./operation-clause-audit.module.css";
import terminalStyles from "./admin-terminal.module.css";

interface OperationClauseAuditProps {
  accountName: string;
  onComplete: () => void;
}

interface FileSystemEntry {
  name: string;
  type: "file" | "directory";
  readable: boolean;
  content: string;
  hidden: boolean;
}

interface TerminalLine {
  text: string;
  type: "input" | "output" | "success" | "error" | "hint";
}

interface OpenFileWindow {
  content: string;
  position: { x: number; y: number };
  zIndex: number;
}

const REINDEER_ORDER = [
  "Dasher",
  "Dancer",
  "Prancer",
  "Vixen",
  "Comet",
  "Cupid",
  "Donner",
  "Blitzen",
];

const BREACH_DATE = "2026-12-23";
const BREACH_TIME = "03:14";
const ADMIN_PASSWORD = "Christmas_2026_Rudolph_09_02";

const OperationClauseAudit = ({
  accountName,
  onComplete,
}: OperationClauseAuditProps) => {
  const [currentTier, setCurrentTier] = useState<1>(1);
  const [lines, setLines] = useState<TerminalLine[]>([
    {
      text: "CLAUSE FORENSIC AUDIT MODE",
      type: "output",
    },
    {
      text: "Anomaly detected on 2026-12-23 at 03:14 UTC.",
      type: "output",
    },
    {
      text: "System breach in progress. Begin investigation.",
      type: "output",
    },
  ]);
  const [command, setCommand] = useState("");
  const [discoveredCommands, setDiscoveredCommands] = useState<
    Set<string>
  >(new Set(["help", "clear", "exit", "ls", "open", "cat"]));
  const [fileSystem, setFileSystem] = useState<Record<string, FileSystemEntry>>(
    initializeFileSystem()
  );
  const [openedFiles, setOpenedFiles] = useState<Record<string, OpenFileWindow>>({});
  const [nextZIndex, setNextZIndex] = useState(3100);
  const [draggingFile, setDraggingFile] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const terminalScreenRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function initializeFileSystem(): Record<string, FileSystemEntry> {
    return {
      "access.log": {
        name: "access.log",
        type: "file",
        readable: true,
        hidden: false,
        content: `2026-12-23 03:12 | SYSTEM | Boot complete
2026-12-23 03:13 | admin  | Session start
2026-12-23 03:14 | root   | Unexpected authentication ⚠️  BREACH
2026-12-23 03:14 | error  | Unauthorized database modification ⚠️ 
2026-12-23 03:14 | admin  | Anomaly detected - containment initiated
2026-12-23 03:30 | admin  | Rogue connection severed

KEY FINDING: Breach occurred at exactly 2026-12-23 03:14
See: reindeer-schedule.log for activity at this timestamp`,
      },
      "reindeer-schedule.log": {
        name: "reindeer-schedule.log",
        type: "file",
        readable: true,
        hidden: false,
        content: `2026-12-23 03:12 | DASHER   | Route 001 | 8.3h
2026-12-23 03:13 | DANCER   | Route 002 | 8.3h
2026-12-23 03:13 | PRANCER  | Route 003 | 8.3h
2026-12-23 03:14 | RUDOLPH  | Route 999 | 0s [CLONE] ⚠️ ANOMALY
2026-12-23 03:14 | VIXEN    | Route 004 | 8.3h
2026-12-23 03:14 | COMET    | Route 005 | 8.3h
2026-12-23 03:14 | CUPID    | Route 006 | 8.3h
2026-12-23 03:15 | DONNER   | Route 007 | 8.3h
2026-12-23 03:15 | BLITZEN  | Route 008 | 8.3h

CRITICAL: Rudolph's entry at 03:14 uses invalid Route 999 and 0-second flight time
This matches the unauthorized access timestamp in access.log
Compare with chimney-routes.db to verify Route 999 validity`,
      },
      "chimney-routes.db": {
        name: "chimney-routes.db",
        type: "file",
        readable: true,
        hidden: false,
        content: `Route_ID | Coordinates      | Gift_ID     | Status
001      | 40.7128N 74.0060W | GIFT_00001  | OK
002      | 51.5074N 0.1278W  | GIFT_00002  | OK
003      | 48.8566N 2.3522E  | GIFT_00003  | OK
004      | 35.6762N 139.6503E| GIFT_00004  | OK
005      | 55.7558N 37.6173E | GIFT_00005  | OK
...
148      | 51.2300N 0.0000W  | ORPHANED    | ALERT
...
150 routes. 1 anomaly: orphaned coordinate (51.2300N 0.0000W) - no household.`,
      },
      "system-status.conf": {
        name: "system-status.conf",
        type: "file",
        readable: true,
        hidden: false,
        content: `[SECURITY]
Policy: [Holiday]_[Year]_[Reindeer]_[Num]
Options: Christmas, Hanukkah, Thanksgiving, NewYear
Reindeer: 9 official names
Num: Typically 1-2 digits
Example: Christmas_2024_Dasher_01

ALERT: If this policy was leaked, password could be guessed
Check git logs for accidental exposure of password components
Check system logs for how intruder obtained access

[OPERATIONS]
delivery_start: 2026-12-24 18:00
delivery_end: 2026-12-25 06:00
reindeer_rest: 8.3 hours

Status: Operational (but see .system-logs/ for details)`,
      },
      ".system-logs/event-timeline.log": {
        name: ".system-logs/event-timeline.log",
        type: "file",
        readable: true,
        hidden: true,
        content: `2026-12-23 00:00 | Normal operations
2026-12-23 02:30 | Security scan complete
2026-12-23 03:00 | Rogue_backup_node_7331 activated (EARLY - scheduled for 05:00) ⚠️ 
2026-12-23 03:12 | Admin login
2026-12-23 03:12 | Unknown entity from rogue_backup_node_7331 ⚠️ 
2026-12-23 03:14 | Unauthorized access
2026-12-23 03:14 | CRITICAL: Database and encryption keys targeted
2026-12-23 03:14 | Intrusion halted
2026-12-23 03:30 | Secure

CLUE: Node 7331 woke 2 hours early - how? Check .system-logs/backup-nodes.log
Entry point revealed: See .system-logs/suspicious-logins.log for password breach`,
      },
      ".git-logs/commits.log": {
        name: ".git-logs/commits.log",
        type: "file",
        readable: true,
        hidden: true,
        content: `Commit a3f2b1c | 2026-12-10 10:30 | admin
Message: Password policy shared. Format: [Holiday]_[Year]_[Reindeer]_[Num]

Commit f1d8c9b | 2026-12-10 11:00 | admin ⚠️ PASSWORD COMPONENT LEAKED
Message: Password changed. Using Rudolph (lead reindeer this year).

Commit 7x9k2e3 | 2026-12-14 15:00 | santa
Message: Delivery routes verified. All assignments confirmed.

CRITICAL: Commit f1d8c9b reveals password component: Reindeer = Rudolph
Combined with format from a3f2b1c:
  - Holiday: ?
  - Year: ?
  - Reindeer: Rudolph ✓
  - Num: ?

Check system-status.conf and reindeer-schedule.log for other components`,
      },
      ".encrypted/node-registry.enc": {
        name: ".encrypted/node-registry.enc",
        type: "file",
        readable: true,
        hidden: true,
        content: `Q2hyaXN0bWFzXzIwMjZfUnVkb2xwaF8wOV8wMg==
VGhpcyByZWdpc3RlciBjb250YWlucyBhY3RpdmF0aW9uIHRpbWVzdGFtcHMuCkJhY2t1cCBub2RlIDczMzEgc2NoZWR1bGVkIGZvciAyMDI2LTEyLTIzIDA1OjAwIFVUQy4KQWN0dWFsIGFjdGl2YXRpb246IDIwMjYtMTItMjMgMDM6MDAgVVRDIChFQVJMWSkuCkludGVycnVwdGVkIDItaG91ciBXaW5kb3cg`,
      },
      ".payloads/exfil-manifest.txt": {
        name: ".payloads/exfil-manifest.txt",
        type: "file",
        readable: true,
        hidden: true,
        content: `Exfiltration attempts (INCOMPLETE):
  [X] system-status.conf (password policy)
  [X] reindeer-schedule.log
  [X] .encryption-keys/admin.pem (partial)
  [ ] access.log (blocked)
  [ ] chimney-routes.db (blocked)

Destination: rogue_backup_node_7331

The intruder knew exactly where to look.
The password policy was leaked beforehand.`,
      },
      ".system-logs/suspicious-logins.log": {
        name: ".system-logs/suspicious-logins.log",
        type: "file",
        readable: true,
        hidden: true,
        content: `2026-12-01 14:23 | Failed password attempt from 192.168.1.1 | attempt 1/3
2026-12-02 09:14 | Failed password attempt from 192.168.1.1 | attempt 2/3
2026-12-04 22:08 | Failed password attempt from 192.168.1.1 | attempt 3/3 - LOCKED
2026-12-10 03:00 | Account unlocked by maintenance
2026-12-22 16:45 | Successful login from rogue_backup_node_7331 ⚠️ PASSWORD GUESSED
2026-12-23 03:14 | Secondary login attempt (breach) ⚠️ 

PATTERN: Password brute force failed Dec 1-4, then succeeded Dec 22
HOW DID THEY GET THE PASSWORD?
  - See .git-logs/commits.log for leaked password components
  - See system-status.conf for password policy
  - Holiday: Check what's being delivered (Christmas)
  - Year: Current year (2026)
  - Reindeer: Revealed in git commits (Rudolph)
  - Num: Deduced from context or position`,
      },
      ".breach-payload/notes.txt": {
        name: ".breach-payload/notes.txt",
        type: "file",
        readable: true,
        hidden: true,
        content: `Only 2 days left. Need speed.
Rudolph - special one this year. Used in the schedule.
Password must follow the standard. Have the format memo.

Went through backup node. Dormant but responsive.
Woke earlier than expected. Perfect timing.
Admin was fast. Interrupted the exfil.

Got some files. Partial success.

NOTE: "2 days left" references December 25th (Christmas Eve to Christmas Day countdown)`,
      },
    };
  }

  useEffect(() => {
    if (terminalScreenRef.current) {
      terminalScreenRef.current.scrollTop =
        terminalScreenRef.current.scrollHeight;
    }
  }, [lines]);

  const addLine = (text: string, type: TerminalLine["type"] = "output") => {
    setLines((prev) => [...prev, { text, type }]);
  };

  const addDiscoveredCommand = (commandName: string) => {
    setDiscoveredCommands((prev) => new Set([...prev, commandName]));
  };

  const executeCommand = (submittedCommand: string): void => {
    const trimmed = submittedCommand.trim();
    if (!trimmed) return;

    addLine(`$ ${trimmed}`, "input");

    const lowerCommand = trimmed.toLowerCase();

    if (process.env.NODE_ENV === "development" && lowerCommand === "dev complete") {
      addLine("You win!", "success");
      onComplete();
      return;
    }

    const [commandName, ...args] = trimmed.split(/\s+/);
    const lowerCommandName = commandName.toLowerCase();

    if (lowerCommandName === "clear") {
      setLines([]);
      return;
    }

    if (lowerCommandName === "exit") {
      addLine("Session terminated.", "output");
      setOpenedFiles({});
      return;
    }

    if (lowerCommandName === "help") {
      const helpOutput = Array.from(discoveredCommands)
        .sort()
        .map((cmd) => `  ${cmd}`);
      addLine("Available commands:", "output");
      helpOutput.forEach((line) => addLine(line, "output"));
      return;
    }

    if (lowerCommand === "ls") {
      handleListFiles(args);
      return;
    }

    if (lowerCommand === "cat") {
      handleCatFile(args);
      return;
    }

    if (lowerCommand === "grep") {
      handleGrep(args);
      return;
    }

    if (lowerCommand === "wc") {
      handleWordCount(args);
      return;
    }

    if (lowerCommand === "correlate") {
      handleCorrelate(args);
      return;
    }

    if (lowerCommand === "open") {
      handleOpenFile(args);
      return;
    }

    if (lowerCommand === "stat") {
      handleStat(args);
      return;
    }

    if (lowerCommand === "file") {
      handleFileInfo(args);
      return;
    }

    if (lowerCommand === "sudo") {
      handleSudo(args);
      return;
    }

    if (lowerCommand === "restore-permissions") {
      handleRestorePermissions(args);
      return;
    }

    if (lowerCommand === "base64") {
      handleBase64(args);
      return;
    }

    if (lowerCommand === "rot13") {
      handleRot13(args);
      return;
    }

    if (lowerCommand === "lockdown-rogue-backup") {
      handleLockdownRogue(args);
      return;
    }

    if (lowerCommand === "strings") {
      handleStrings(args);
      return;
    }

    if (lowerCommand === "hexdump") {
      handleHexdump(args);
      return;
    }

    if (lowerCommand === "diff") {
      handleDiff(args);
      return;
    }

    addLine(`Command not found: ${commandName}`, "error");
    addLine('Type "help" for available commands.', "hint");
  };

  const handleListFiles = (args: string[]) => {
    const hasLA = args.some((a) => a === "-la" || a === "-all");

    if (hasLA) {
      addDiscoveredCommand("ls -la");
      const files = Array.from(Object.values(fileSystem));
      files.forEach((f) => {
        const prefix = f.type === "directory" ? "[DIR] " : "";
        const name = f.hidden ? "." + f.name : f.name;
        addLine(`  ${prefix}${name}`, "output");
      });
      return;
    }

    addDiscoveredCommand("ls");
    const files = Array.from(Object.values(fileSystem))
      .filter((f) => !f.hidden)
      .sort((a, b) => a.name.localeCompare(b.name));

    addLine("Files:", "output");
    files.forEach((f) => {
      addLine(
        `  ${f.type === "directory" ? "[DIR] " : ""}${f.name}`,
        "output"
      );
    });
    addLine("(Use 'ls -la' to see hidden files and directories)", "output");
  };

  const handleCatFile = (args: string[]) => {
    const fileName = args.join(" ");
    if (!fileName) {
      addLine("Usage: cat <filename>", "error");
      return;
    }

    addDiscoveredCommand("cat");
    const file = fileSystem[fileName];

    if (!file) {
      addLine(`File not found: ${fileName}`, "error");
      return;
    }

    if (!file.readable) {
      addLine("Permission denied.", "error");
      return;
    }

    addLine(file.content, "output");
  };

  const handleGrep = (args: string[]) => {
    if (args.length < 2) {
      addLine("Usage: grep <pattern> <file>", "error");
      return;
    }

    addDiscoveredCommand("grep");

    const pattern = args[0];
    const fileName = args.slice(1).join(" ");
    const file = fileSystem[fileName];

    if (!file) {
      addLine(`File not found: ${fileName}`, "error");
      return;
    }

    if (!file.readable) {
      addLine("Permission denied.", "error");
      return;
    }

    const lineContent = file.content.split("\n");
    const matches = lineContent.filter((line) =>
      line.toLowerCase().includes(pattern.toLowerCase())
    );

    if (matches.length === 0) {
      addLine("No matches found.", "output");
      return;
    }

    addLine(`Matches for "${pattern}" in ${fileName}:`, "output");
    matches.forEach((match) => {
      addLine(match, "output");
    });
  };

  const handleWordCount = (args: string[]) => {
    if (args.length < 2 || args[0] !== "-l") {
      addLine("Usage: wc -l <file>", "error");
      return;
    }

    addDiscoveredCommand("wc");

    const fileName = args.slice(1).join(" ");
    const file = fileSystem[fileName];

    if (!file) {
      addLine(`File not found: ${fileName}`, "error");
      return;
    }

    if (!file.readable) {
      addLine("Permission denied.", "error");
      return;
    }

    const lineCount = file.content.split("\n").length;
    addLine(`${lineCount} ${fileName}`, "output");
  };

  const handleCorrelate = (args: string[]) => {
    if (args.length < 2) {
      addLine("Usage: correlate <file1> <file2>", "error");
      return;
    }

    addDiscoveredCommand("correlate");

    let file1Name: string | null = args[0];
    let file2Name: string | null = args[1];

    if (!fileSystem[file1Name]) {
      const matched = Object.keys(fileSystem).find(
        (key) => key === file1Name || key.startsWith(file1Name + ".")
      );
      file1Name = matched || null;
    }

    if (!fileSystem[file2Name]) {
      const matched = Object.keys(fileSystem).find(
        (key) => key === file2Name || key.startsWith(file2Name + ".")
      );
      file2Name = matched || null;
    }

    if (!file1Name || !file2Name) {
      addLine("Files not found.", "error");
      return;
    }

    const file1 = fileSystem[file1Name];
    const file2 = fileSystem[file2Name];

    if (!file1 || !file2) {
      addLine("Files not found.", "error");
      return;
    }

    if (!file1.readable || !file2.readable) {
      addLine("Permission denied.", "error");
      return;
    }

    if (
      (file1Name === "reindeer-schedule.log" && file2Name === "chimney-routes.db") ||
      (file1Name === "chimney-routes.db" && file2Name === "reindeer-schedule.log")
    ) {
      addLine("Analysis: Comparing reindeer schedule with chimney routes...", "output");
      addLine("Route 999 (Rudolph) does not exist in chimney-routes.db", "output");
      addLine("1 ORPHANED route: 51.2300N 0.0000W - no corresponding reindeer", "output");
      addLine("Conclusion: Route 999 was injected by intruder (data corruption)", "output");
      return;
    }

    addLine("No significant correlations found between files.", "output");
  };

  const handleOpenFile = (args: string[]) => {
    const searchName = args.join(" ");
    if (!searchName) {
      addLine("Usage: open <filename>", "error");
      return;
    }

    let fileName = fileSystem[searchName] ? searchName : null;
    
    if (!fileName) {
      const matchedFile = Object.keys(fileSystem).find(
        (key) => key === searchName || key.startsWith(searchName + ".")
      );
      fileName = matchedFile || null;
    }

    if (!fileName) {
      addLine(`File not found: ${searchName}`, "error");
      return;
    }

    const file = fileSystem[fileName];
    if (!file.readable) {
      addLine("Permission denied.", "error");
      return;
    }

    const fileNameStr = fileName as string;
    setOpenedFiles((prev) => ({
      ...prev,
      [fileNameStr]: {
        content: file.content,
        position: { x: 50 + Object.keys(prev).length * 20, y: 50 + Object.keys(prev).length * 20 },
        zIndex: nextZIndex,
      },
    }));
    setNextZIndex((prev) => prev + 1);
    addLine(`Opening ${fileNameStr}...`, "output");
  };

  const handleStat = (args: string[]) => {
    addDiscoveredCommand("stat");

    const fileName = args.join(" ");
    if (!fileName) {
      addLine("Usage: stat <filename>", "error");
      return;
    }

    const file = fileSystem[fileName];
    if (!file) {
      addLine(`File not found: ${fileName}`, "error");
      return;
    }

    if (!file.readable) {
      addLine("Permission denied.", "error");
      return;
    }

    addLine(`File: ${fileName}`, "output");
    addLine(
      `Type: ${file.type === "file" ? "regular file" : "directory"}`,
      "output"
    );
    addLine("Access: (-rw-r--r--) [0644]", "output");
    addLine("Owner: admin", "output");
    addLine("Modified: 2026-12-23 03:14:12", "output");
    addLine("Size: 2048 bytes", "output");
  };

  const handleFileInfo = (args: string[]) => {
    addDiscoveredCommand("file");

    const fileName = args.join(" ");
    if (!fileName) {
      addLine("Usage: file <filename>", "error");
      return;
    }

    const file = fileSystem[fileName];
    if (!file) {
      addLine(`File not found: ${fileName}`, "error");
      return;
    }

    if (!file.readable) {
      addLine("Permission denied.", "error");
      return;
    }

    if (fileName.endsWith(".log")) {
      addLine(`${fileName}: ASCII text log file`, "output");
    } else if (fileName.endsWith(".db")) {
      addLine(`${fileName}: database file`, "output");
    } else if (fileName.endsWith(".pem")) {
      addLine(`${fileName}: encrypted RSA key`, "output");
    } else {
      addLine(`${fileName}: ASCII text file`, "output");
    }
  };

  const handleSudo = (args: string[]) => {
    addDiscoveredCommand("sudo");
    if (args.length === 0) {
      addLine("Usage: sudo <command>", "error");
      return;
    }
    addLine("[sudo] password for admin:", "output");
    addLine("Permission denied (password required)", "error");
  };

  const handleRestorePermissions = (args: string[]) => {
    addDiscoveredCommand("restore-permissions");
    if (args.length === 0) {
      addLine("Usage: restore-permissions <filename>", "error");
      return;
    }
    addLine("File not found or already accessible.", "error");
  };

  const handleBase64 = (args: string[]) => {
    addDiscoveredCommand("base64");
    const fileName = args.join(" ");
    if (!fileName) {
      addLine("Usage: base64 <filename>", "error");
      return;
    }
    const file = fileSystem[fileName];
    if (!file) {
      addLine(`File not found: ${fileName}`, "error");
      return;
    }
    if (!file.readable) {
      addLine("Permission denied.", "error");
      return;
    }
    addLine(file.content, "output");
  };

  const handleRot13 = (args: string[]) => {
    addDiscoveredCommand("rot13");
    const input = args.join(" ");
    if (!input) {
      addLine("Usage: rot13 <text>", "error");
      return;
    }
    addLine("Not implemented", "output");
  };

  const handleLockdownRogue = (args: string[]) => {
    addDiscoveredCommand("lockdown-rogue-backup");
    if (args.length === 0) {
      addLine("Usage: lockdown-rogue-backup <system-id>", "error");
      return;
    }
    addLine("Not implemented", "output");
  };

  const handleStrings = (args: string[]) => {
    addDiscoveredCommand("strings");
    if (args.length < 1) {
      addLine("Usage: strings <filename>", "error");
      return;
    }
    const fileName = args.join(" ");
    const file = fileSystem[fileName];
    if (!file) {
      addLine(`File not found: ${fileName}`, "error");
      return;
    }
    if (!file.readable) {
      addLine("Permission denied.", "error");
      return;
    }
    addLine("No readable strings found.", "output");
  };

  const handleHexdump = (args: string[]) => {
    addDiscoveredCommand("hexdump");
    if (args.length < 1) {
      addLine("Usage: hexdump <filename>", "error");
      return;
    }
    const fileName = args.join(" ");
    const file = fileSystem[fileName];
    if (!file) {
      addLine(`File not found: ${fileName}`, "error");
      return;
    }
    if (!file.readable) {
      addLine("Permission denied.", "error");
      return;
    }
    addLine("Binary/hex output too large to display.", "output");
  };

  const handleDiff = (args: string[]) => {
    addDiscoveredCommand("diff");
    if (args.length < 2) {
      addLine("Usage: diff <file1> <file2>", "error");
      return;
    }
    const file1Name = args[0];
    const file2Name = args[1];
    const file1 = fileSystem[file1Name];
    const file2 = fileSystem[file2Name];
    if (!file1 || !file2) {
      addLine("Files not found.", "error");
      return;
    }
    if (!file1.readable || !file2.readable) {
      addLine("Permission denied.", "error");
      return;
    }
    addLine("No significant differences found.", "output");
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (command.trim()) {
      executeCommand(command);
      setCommandHistory((prev) => [...prev, command]);
      setHistoryIndex(-1);
      setCommand("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(newIndex);
      setCommand(commandHistory[newIndex] || "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === -1) return;
      const newIndex = historyIndex + 1;
      if (newIndex >= commandHistory.length) {
        setHistoryIndex(-1);
        setCommand("");
      } else {
        setHistoryIndex(newIndex);
        setCommand(commandHistory[newIndex]);
      }
    }
  };

  const handleWindowMouseDown = (fileName: string, e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest(".closeButton")) return;
    setDraggingFile(fileName);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setOpenedFiles((prev) => ({
      ...prev,
      [fileName]: {
        ...prev[fileName],
        zIndex: nextZIndex,
      },
    }));
    setNextZIndex((prev) => prev + 1);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!draggingFile) return;
      setOpenedFiles((prev) => ({
        ...prev,
        [draggingFile]: {
          ...prev[draggingFile],
          position: {
            x: e.clientX - dragOffset.x,
            y: e.clientY - dragOffset.y,
          },
        },
      }));
    };

    const handleMouseUp = () => {
      setDraggingFile(null);
    };

    if (draggingFile) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [draggingFile, dragOffset]);

  return (
    <div 
      className={terminalStyles.screen} 
      ref={terminalScreenRef}
      onClick={() => {
        const input = inputRef.current;
        if (input) {
          const cursorPos = input.selectionStart;
          input.focus({ preventScroll: true });
          input.setSelectionRange(cursorPos, cursorPos);
        }
      }}
    >
      <div className={terminalStyles.output} role="log" aria-live="polite">
        {lines.map((line, index) => (
          <div
            key={`${index}-${line.text}`}
            className={`${styles.line} ${line.type === "output" ? "" : styles[line.type]}`}
          >
            {line.text}
          </div>
        ))}
      </div>

      <form className={terminalStyles.commandLine} onSubmit={handleSubmit}>
        <label className={terminalStyles.prompt} htmlFor="audit-command">
          $
        </label>
        <span className={terminalStyles.inputDisplay} aria-hidden="true">
          <span>{command}</span>
          <span className={terminalStyles.cursor} />
        </span>
        <input
          ref={inputRef}
          id="audit-command"
          className={terminalStyles.commandInput}
          aria-label="Terminal command"
          autoComplete="off"
          autoFocus
          spellCheck={false}
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </form>

      {Object.entries(openedFiles).map(([fileName, windowData]) => (
        <div
          key={fileName}
          className={styles.fileWindow}
          style={{
            position: "absolute",
            left: `${windowData.position.x}px`,
            top: `${windowData.position.y}px`,
            zIndex: windowData.zIndex,
            cursor: draggingFile === fileName ? "grabbing" : "grab",
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <header
            className={styles.fileWindowTitlebar}
            onMouseDown={(e) => handleWindowMouseDown(fileName, e)}
            style={{ cursor: draggingFile === fileName ? "grabbing" : "grab" }}
          >
            <span>{fileName}</span>
            <button
              type="button"
              className={styles.closeButton}
              onClick={() => {
                setOpenedFiles((prev) => {
                  const newFiles = { ...prev };
                  delete newFiles[fileName];
                  return newFiles;
                });
              }}
            >
              ✕
            </button>
          </header>
          <div className={styles.fileWindowBody}>
            <textarea
              className={styles.fileEditor}
              value={windowData.content}
              readOnly
              spellCheck={false}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default OperationClauseAudit;
