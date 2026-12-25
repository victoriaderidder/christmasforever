# Operation Clause Audit - Clue Discovery Flow

## Natural UI-Based Progression

The puzzle guides players through a logical progression based entirely on UI interactions:

```
┌─────────────────────────────────────────────────────────────────┐
│                 TIER 1: FIND THE BREACH                         │
│            (Read Logs → Discover Date/Time → Assign)            │
└─────────────────────────────────────────────────────────────────┘

INITIAL STATE:
  CLAUSE FORENSIC AUDIT MODE
  System breach detected on 2026-12-15 at 03:14
  Type "help" to discover available commands.

STEP 1: Player types "help"
  $ help
  Available commands:
    assign-breach
    cat
    clear
    exit
    ls
    open
  
  [Hint: Try 'ls' to see available files]
  [Hint: Read the logs to find the breach timestamp]
  [Hint: Once you find the date and time, use 'assign-breach' to verify]

STEP 2: Player reads logs to discover timestamp
  $ cat access.log
  2026-12-15 03:14:00 | unknown| Unauthorized login attempt
  
  $ cat reindeer-schedule.log
  2026-12-15 03:14:00 | RUDOLPH  | Departure: ANOMALOUS FLIGHT TIME (0 seconds)

STEP 3: Player uses assign-breach with discovered date/time
  $ assign-breach 2026-12-15 03:14
  
  ✓ BREACH CONFIRMED
  ✓ Anomaly detected at 2026-12-15 03:14 UTC
  ✓ Reindeer schedule shows cloned entry: RUDOLPH with 0 second flight time
  ✓ This timestamp matches the unauthorized access in access.log
  
  [Hint: Use 'correlate' to compare the reindeer schedule with chimney routes]
  → TIER 2 UNLOCKED


┌─────────────────────────────────────────────────────────────────┐
│                   TIER 2: TRACE THE ROUTE                       │
│            (System Log Discovery - New Files!)                  │
└─────────────────────────────────────────────────────────────────┘

  $ correlate reindeer-schedule.log chimney-routes.db
  ✓ 1 ORPHANED route detected: 51.2300N 0.0000W
  → This coordinate is arbitrary, not a real household
  → Possible intruder injection point

  New Clue Discovery:
  $ ls -la                                    [NEWLY ACCESSIBLE]
  → Reveals hidden log files at this tier:
     .system-logs/event-timeline.log
     .system-logs/backup-nodes.log

  $ cat .system-logs/event-timeline.log
  → "rogue_backup_node_7331 initialization detected"
  → Shows activation at 03:00 UTC (2 hours early!)
  → Hint: "Rogue backup node 7331 woke up early!"

  $ cat .system-logs/backup-nodes.log
  → Node 7331 scheduled for 05:00 UTC, actual: 03:00 UTC
  → "Intruder bypassed hibernation protocol"
  → Hint: "This was the intruder's entry point!"


┌─────────────────────────────────────────────────────────────────┐
│              TIER 3: RESTORE PERMISSIONS                        │
│       (Git History & Suspicious Activity - More New Files!)     │
└─────────────────────────────────────────────────────────────────┘

  $ cat .system-logs/suspicious-logins.log
  → Dec 1-4: Failed password attempts (3/3 max)
  → Dec 10: Account unlocked after maintenance
  → Dec 14: ✓ SUCCESSFUL login from rogue_backup_node_7331
  → Dec 15: Duplicate login (breach attempt)
  → Insight: Password compromised between Dec 10-14?

  $ cat .git-logs/commits.log
  → Commit Dec 10 10:30: "Holiday password policy documentation"
  → Message reveals format: "[Holiday]_[Year]_[Reindeer]_[Num]"
  → Commit Dec 10 11:00: "Password changed... Using Rudolph"
  → Insight: Password components LEAKED!
  → Hint: "Password components revealed in commits!"
           "Holiday=Christmas, Year=2026, Reindeer=Rudolph"
           "Need the number!"

  Using New Commands:
  $ strings .git-logs/commits.log
  → "Holiday: Christmas"
  → "Year: 2026"
  → "Reindeer: Rudolph"
  → Hint: "[Hint: Look for 'Num' clues]"

  $ diff reindeer-schedule.log .system-logs/event-timeline.log
  → Shows Rudolph's anomalous entry vs. normal flights
  → Timestamp correlation confirmed
  → Hint: "Look at system logs for password policy commit"

  $ restore-permissions .encryption-keys/admin.pem
  → ✓ Permissions restored - file now readable!


┌─────────────────────────────────────────────────────────────────┐
│                TIER 4: CRACK THE PASSWORD                       │
│    (Encryption & Exfiltration Data - Even More New Files!)      │
└─────────────────────────────────────────────────────────────────┘

  New files unlocked:
  $ cat .payloads/exfil-manifest.txt
  → Target files the intruder accessed:
     [X] system-status.conf    (successfully copied)
     [X] reindeer-schedule.log (successfully copied)
     [X] admin.pem             (partially copied)
     [ ] access.log            (blocked by admin)
     [ ] chimney-routes.db     (blocked by admin)
  → Destination: rogue_backup_node_7331 → underground_cache
  → Insight: Intruder HAD password before breach!
  → Hint: "Check how they knew the password policy"

  $ cat .encrypted/node-registry.enc
  → Encrypted data visible
  → Hint: "This file is base64 encoded"

  $ base64 .encrypted/node-registry.enc
  → Outputs encoded message (ROT13 next step)
  → Contains: "Activation Date: 2026-12-15"
  → Contains: "Activation Time: 03:14:00"
  → Contains system ID and status info

  $ hexdump .payloads/exfil-manifest.txt
  → Confirms authenticity of exfil data
  → Shows what the intruder successfully stole
  → Hint: "They had the password format BEFORE breaching"

  CLUE CONSOLIDATION:
  ✓ Password Format: [Holiday]_[Year]_[Reindeer]_[Num]
  ✓ Holiday: Christmas (from git commits)
  ✓ Year: 2026 (from multiple sources)
  ✓ Reindeer: Rudolph (from git + schedule)
  ⚠ Number: ???? (need to determine)

  Search for Num clues:
  $ grep -i "09\|02" reindeer-schedule.log
  → Could find position or numbers associated with dates
  
  Alternative clue: Breach timestamp components
  → 03:14 → "09" and "02" or "14" and "02" or "15"
  → "02" = 2 days until Christmas
  → "09" = Rudolph's traditional 9th reindeer position


┌─────────────────────────────────────────────────────────────────┐
│                 TIER 5: LOCKDOWN ROGUE SYSTEM                   │
│                    (System Resolution)                          │
└─────────────────────────────────────────────────────────────────┘

  Final password discovered: Christmas_2026_Rudolph_09_02
  
  Where the numbers come from:
  → "09" = Rudolph's reindeer position (traditional 9th)
  → "02" = Days remaining until Christmas when breach occurred

  Using all clues gathered:
  $ lockdown-rogue-backup 7331
  → ✓ Initiating lockdown sequence...
  → ✓ Rogue System #7331 terminating
  → ✓ Backup process halted
  → ✓ CLAUSE system secured
  → ✓ PUZZLE COMPLETE


═══════════════════════════════════════════════════════════════════
                        CLUE DEPENDENCY MAP
═══════════════════════════════════════════════════════════════════

                        Initial Files
                             │
                   ┌──────────┼──────────┐
                   ▼          ▼          ▼
                README    access.log   system-status.conf
                   │          │             │
                   │    reindeer-schedule.log
                   │          │
                   └────┬─────┘
                        ▼
                  find-breach T1
                        │
                        ▼
            Unlock: .system-logs/
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
  event-timeline  backup-nodes    suspicious-logins
        │               │               │
        └───────────────┼───────────────┘
                        ▼
                 Unlock: .git-logs/
                        │
                 commits.log discovered
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
    Holiday="Xmas"  Year=2026   Reindeer=Rudolph
        │               │               │
        └───────────────┼───────────────┘
                        ▼
            restore-permissions T3
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
  exfil-manifest  node-registry   suspicious-logins
        │               │               │
        │          base64 decode    "09" and "02"
        │               │           found in context
        │               ▼
        │          ROT13 output
        │               │
        └───────────────┼───────────────┘
                        ▼
            Password: Christmas_2026_Rudolph_09_02
                        │
                        ▼
            lockdown-rogue-backup 7331 T5
                        │
                        ▼
                    VICTORY!


═══════════════════════════════════════════════════════════════════
                      ALTERNATIVE CLUE PATHS
═══════════════════════════════════════════════════════════════════

Path A: LINEAR INVESTIGATION
  README → find-breach → correlate → cat files → grep → strings → base64

Path B: COMMAND DISCOVERY FOCUS  
  find-breach → correlate → diff → grep (with hints) → strings → base64

Path C: FILE EXPLORATION
  ls -la → cat each file → hints guide next file → correlate connections

All paths converge at: Password components + System ID → Solution


═══════════════════════════════════════════════════════════════════
                        KEY INSIGHTS BY TIER
═══════════════════════════════════════════════════════════════════

Tier 1: "WHEN did the breach happen?"
  Answer: 2026-12-15 03:14 (from Rudolph's anomalous schedule entry)

Tier 2: "WHERE did they enter?"
  Answer: Through rogue_backup_node_7331 (from event timeline)

Tier 3: "HOW did they get credentials?"
  Answer: Password policy leaked in git commits on Dec 10

Tier 4: "WHAT did they steal?"
  Answer: system-status.conf (with password policy), partial admin.pem

Tier 5: "WHO was behind it and HOW to stop it?"
  Answer: System 7331 reactivated; lockdown with correct system ID
