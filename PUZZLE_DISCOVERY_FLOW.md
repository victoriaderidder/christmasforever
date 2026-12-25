# Operation Clause Audit - Natural Discovery Flow

## Overview

The puzzle guides users through logical file discovery **without explicit hints**. Each file contains clues that cross-reference other files, creating a natural investigation path.

## How Discovery Works

The UI provides **implicit guidance** through:
1. **Opening message** - Tells user WHEN the breach occurred (2026-12-23 03:14)
2. **File content** - Files reference each other and explain what to look for
3. **Anomalies** - Marked with ⚠️ symbols to draw attention
4. **Command feedback** - `ls` hints at hidden files; `correlate` shows findings

## Natural User Investigation Path

### Step 1: User Runs `ls`
```
$ ls
Files:
  access.log
  chimney-routes.db
  reindeer-schedule.log
  system-status.conf
(Use 'ls -la' to see hidden files and directories)
```

**Discovery Trigger**: The output tells them hidden files exist. User is curious and runs `ls -la`.

### Step 2: User Runs `ls -la`
```
$ ls -la
Files:
  access.log
  chimney-routes.db
  reindeer-schedule.log
  system-status.conf
  .breach-payload/notes.txt
  .encrypted/node-registry.enc
  .git-logs/commits.log
  .payloads/exfil-manifest.txt
  .system-logs/admin-actions.log
  .system-logs/backup-nodes.log
  .system-logs/event-timeline.log
  .system-logs/suspicious-logins.log
```

**Discovery Trigger**: User sees many system logs. Naturally reads one to understand the incident.

### Step 3: User Reads `access.log` (Most Obvious File)
```
$ cat access.log
2026-12-23 03:12 | SYSTEM | Boot complete
2026-12-23 03:13 | admin  | Session start
2026-12-23 03:14 | root   | Unexpected authentication ⚠️  BREACH
2026-12-23 03:14 | error  | Unauthorized database modification ⚠️ 
2026-12-23 03:14 | admin  | Anomaly detected - containment initiated
2026-12-23 03:30 | admin  | Rogue connection severed

KEY FINDING: Breach occurred at exactly 2026-12-23 03:14
See: reindeer-schedule.log for activity at this timestamp
```

**Discovery Trigger**: File explicitly suggests reading `reindeer-schedule.log`. User follows the breadcrumb.

### Step 4: User Reads `reindeer-schedule.log`
```
$ cat reindeer-schedule.log
2026-12-23 03:12 | DASHER   | Route 001 | 8.3h
2026-12-23 03:13 | DANCER   | Route 002 | 8.3h
2026-12-23 03:13 | PRANCER  | Route 003 | 8.3h
2026-12-23 03:14 | RUDOLPH  | Route 999 | 0s [CLONE] ⚠️ ANOMALY
...

CRITICAL: Rudolph's entry at 03:14 uses invalid Route 999 and 0-second flight time
This matches the unauthorized access timestamp in access.log
Compare with chimney-routes.db to verify Route 999 validity
```

**Discovery Trigger**: File suggests using `correlate` command. User runs it.

### Step 5: User Runs `correlate reindeer-schedule.log chimney-routes.db`
```
$ correlate reindeer-schedule.log chimney-routes.db
Analysis: Comparing reindeer schedule with chimney routes...
Route 999 (Rudolph) does not exist in chimney-routes.db
1 ORPHANED route: 51.2300N 0.0000W - no corresponding reindeer
Conclusion: Route 999 was injected by intruder (data corruption)
```

**Discovery Trigger**: User now understands Rudolph is involved. Naturally reads files about Rudolph.

### Step 6: User Reads `system-status.conf` (To Understand Password Format)
```
$ cat system-status.conf
[SECURITY]
Policy: [Holiday]_[Year]_[Reindeer]_[Num]
Options: Christmas, Hanukkah, Thanksgiving, NewYear
Reindeer: 9 official names
Num: Typically 1-2 digits
Example: Christmas_2024_Dasher_01

ALERT: If this policy was leaked, password could be guessed
Check git logs for accidental exposure of password components
Check system logs for how intruder obtained access
```

**Discovery Trigger**: File points to git logs and system logs. User now has focus.

### Step 7: User Reads `.git-logs/commits.log`
```
$ cat .git-logs/commits.log
Commit a3f2b1c | 2026-12-10 10:30 | admin
Message: Password policy shared. Format: [Holiday]_[Year]_[Reindeer]_[Num]

Commit f1d8c9b | 2026-12-10 11:00 | admin ⚠️ PASSWORD COMPONENT LEAKED
Message: Password changed. Using Rudolph (lead reindeer this year).

...

CRITICAL: Commit f1d8c9b reveals password component: Reindeer = Rudolph
Combined with format from a3f2b1c:
  - Holiday: ?
  - Year: ?
  - Reindeer: Rudolph ✓
  - Num: ?

Check system-status.conf and reindeer-schedule.log for other components
```

**Discovery Trigger**: User now knows they need Holiday and Year. Naturally deduces these from context (Christmas delivery system, Dec 2026 date).

### Step 8: User Reads `.system-logs/event-timeline.log`
```
$ cat .system-logs/event-timeline.log
2026-12-23 03:00 | Rogue_backup_node_7331 activated (EARLY - scheduled for 05:00) ⚠️ 
...

CLUE: Node 7331 woke 2 hours early - how? Check .system-logs/backup-nodes.log
Entry point revealed: See .system-logs/suspicious-logins.log for password breach
```

**Discovery Trigger**: File points to `suspicious-logins.log` for password breach details.

### Step 9: User Reads `.system-logs/suspicious-logins.log`
```
$ cat .system-logs/suspicious-logins.log
2026-12-01 14:23 | Failed password attempt from 192.168.1.1 | attempt 1/3
2026-12-02 09:14 | Failed password attempt from 192.168.1.1 | attempt 2/3
2026-12-04 22:08 | Failed password attempt from 192.168.1.1 | attempt 3/3 - LOCKED
2026-12-10 03:00 | Account unlocked by maintenance
2026-12-22 16:45 | Successful login from rogue_backup_node_7331 ⚠️ PASSWORD GUESSED
...

HOW DID THEY GET THE PASSWORD?
  - See .git-logs/commits.log for leaked password components
  - See system-status.conf for password policy
  - Holiday: Check what's being delivered (Christmas)
  - Year: Current year (2026)
  - Reindeer: Revealed in git commits (Rudolph)
  - Num: Deduced from context or position
```

**Discovery Trigger**: File explicitly asks where the number comes from. User reads `.breach-payload/notes.txt` for clues.

### Step 10: User Reads `.breach-payload/notes.txt`
```
$ cat .breach-payload/notes.txt
Only 2 days left. Need speed.
Rudolph - special one this year. Used in the schedule.
...

NOTE: "2 days left" references December 25th (Christmas Eve to Christmas Day countdown)
```

**Discovery Complete**: User now has all components:
- **Holiday**: Christmas (from delivery context and read operations)
- **Year**: 2026 (from date stamps)
- **Reindeer**: Rudolph (from git commits)
- **Num**: Either 09 (Rudolph's traditional 9th position) or 02 (days until Christmas on 2026-12-23)

**Result**: Password is `Christmas_2026_Rudolph_09_02`

## Key Design Elements

### Cross-References Guide Discovery
Each file ends with hints about what to read next:
- `access.log` → suggests `reindeer-schedule.log`
- `reindeer-schedule.log` → suggests `correlate` command
- `system-status.conf` → suggests git logs and system logs
- `.git-logs/commits.log` → suggests other files for components
- `.system-logs/event-timeline.log` → suggests other system logs
- `.system-logs/suspicious-logins.log` → suggests `.breach-payload/notes.txt`

### Anomalies Draw Attention
⚠️ symbols highlight:
- Breach time in access.log
- Anomalous Rudolph entry in reindeer-schedule
- Early node activation in event-timeline
- Password leak in git commits
- Successful password guess in suspicious-logins

### UI Signals Guide Exploration
- `ls` output suggests using `ls -la` to see hidden files
- Files reference other files by name
- Command output explains findings clearly
- No arbitrary restrictions—everything is readable

## No "Handholding" But Discoverable

The puzzle achieves the balance by:
- **NOT** providing explicit "[Hint: ...]" messages
- **NOT** showing a progress bar or tier system
- **NOT** restricting file access
- **BUT** using file content itself to guide discovery

Users must read carefully and follow logical trails, but the files themselves provide the direction. It feels like **natural investigation** rather than **guided storytelling**.

## Information Density

Each file contains:
1. **Specific data** (logs, commits, notes)
2. **Anomalies** marked with ⚠️
3. **One cross-reference** to the next relevant file
4. **Context clues** (like "2 days left" = Dec 25 countdown)

This creates a natural chain of discovery without feeling like hand-holding.
