# Operation Clause Audit - Simplified Single-Phase Puzzle

## Overview

The Operation Clause Audit puzzle has been streamlined to a **single discovery phase** with minimal hand-holding. Users must explore the file system and piece together clues from file contents alone—no explicit instructions or progression system.

## Available Commands

Users start with access to basic commands:
- `help` - Show available commands
- `ls` / `ls -la` - List files
- `cat <file>` - Display file contents
- `open <file>` - Open file in draggable window
- `grep <pattern> <file>` - Search file contents
- `clear` - Clear terminal
- `exit` - Exit puzzle
- `wc -l <file>` - Count lines in file

Additional commands are available but won't trigger progression:
- `correlate <file1> <file2>` - Compare files
- `stat <file>` - Show file metadata
- `file <file>` - Display file type
- `sudo <command>` - Request elevated privileges (always denied)
- `base64 <file>` - Decode base64 data
- `rot13 <text>` - Decode ROT13 cipher
- `strings <file>` - Extract readable strings
- `hexdump <file>` - Display hexadecimal view
- `diff <file1> <file2>` - Compare files

## File System

All files are immediately available to explore. No unlock mechanism or tier-based progression.

### Key Files

**Initial/Obvious Files:**
- `access.log` - Shows unauthorized login at 03:14 UTC on 2026-12-23
- `reindeer-schedule.log` - Shows Rudolph's anomalous entry (Route 999, 0 seconds flight time)
- `chimney-routes.db` - Shows all routes, one orphaned: 51.2300N 0.0000W
- `system-status.conf` - Contains password policy format: `[Holiday]_[Year]_[Reindeer]_[Num]`

**Hidden Files (visible via `ls -la`):**
- `.system-logs/event-timeline.log` - Shows rogue_backup_node_7331 activated early (03:00 instead of 05:00)
- `.system-logs/backup-nodes.log` - Lists backup nodes, node 7331 scheduled for reactivation on 2026-12-23
- `.system-logs/suspicious-logins.log` - Failed brute force Dec 1-4, then successful login Dec 22-23 from rogue node
- `.git-logs/commits.log` - Reveals password components: Holiday=Christmas, Year=2026, Reindeer=Rudolph
- `.breach-payload/notes.txt` - Intruder's notes about only 2 days left and using Rudolph
- `.payloads/exfil-manifest.txt` - What files the intruder tried to steal
- `.encrypted/node-registry.enc` - Base64 encoded data about node activations
- `.encryption-keys/admin.pem` - Encrypted key (always readable)

## Clue Discovery Path

The puzzle relies entirely on **file content inspection**. Users must:

1. **Read `access.log`** → Notice timestamp 2026-12-23 03:14 (note: "only 2 days left" until Christmas = Dec 25, so 2 days is a clue)
2. **Read `reindeer-schedule.log`** → See Rudolph's anomalous entry at Route 999
3. **Read `system-status.conf`** → Learn password format: `[Holiday]_[Year]_[Reindeer]_[Num]`
4. **Read `.git-logs/commits.log`** → Discover Holiday=Christmas, Year=2026, Reindeer=Rudolph (password components leaked in commit messages)
5. **Correlate files** → Notice Rudolph appears in both schedule and commits
6. **Examine `.system-logs/event-timeline.log`** → Discover rogue_backup_node_7331 activated 2 hours early
7. **Examine `.breach-payload/notes.txt`** → Read "Only 2 days left" - reinforces the Dec 25 deadline
8. **Decipher password** → Combine clues to get: `Christmas_2026_Rudolph_09_02`
   - Holiday: Christmas
   - Year: 2026
   - Reindeer: Rudolph
   - Num: Either "09" (Rudolph's traditional 9th reindeer position) or "02" (days until Christmas)

## Design Philosophy

This simplified version emphasizes **esoteric discovery**:
- No explicit hints or progression messages
- No tier unlock system
- Commands are available but don't trigger state changes
- File contents are the only guide
- Users must infer relationships and connections

## User Experience

1. Terminal opens with minimal context: "CLAUSE FORENSIC AUDIT MODE - Anomaly detected"
2. User explores files with `ls` and `cat`
3. User discovers correlations through file reading
4. User can open multiple files side-by-side with `open` command
5. Terminal features:
   - Draggable file windows
   - Command history (arrow up/down)
   - Copy/paste support from files
   - Clean, minimal UI with no progress bar

## Technical Notes

- **No completion state**: The puzzle doesn't auto-complete. User can explore indefinitely.
- **All files readable**: No permission system or locks.
- **Commands do basic operations**: They show output but don't unlock anything.
- **Window system**: Files can be opened and dragged around for side-by-side comparison.
- **Timestamps**: All logs use HH:MM format (no seconds) consistently.
- **Extension handling**: Users can open files without typing full extensions (e.g., `open reindeer-schedule` finds `reindeer-schedule.log`).
