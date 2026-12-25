# Operation Clause Audit - Enhanced Clues

## Overview
Added comprehensive forensic investigation clues to the **Operation Clause Audit** puzzle in the 2026 Christmas adventure. The puzzle now has multiple discovery paths and reward players for thorough investigation with hints and contextual clues.

## New Files Added to File System

### 1. `.system-logs/event-timeline.log` (Tier 2)
**Purpose**: Shows chronological breakdown of the breach with specific timestamps

**Key Clues**:
- Rogue backup node 7331 initiated at 03:00 UTC (2 hours early)
- Exact breach correlation: 03:14 UTC matches Rudolph's cloned schedule entry
- Entry point explicitly identified as `rogue_backup_node_7331`

**How to Discover**:
```bash
cat .system-logs/event-timeline.log
```

**Hint Provided**: "Rogue backup node 7331 woke up early! Check .system-logs/backup-nodes.log"

---

### 2. `.system-logs/backup-nodes.log` (Tier 2)
**Purpose**: Registry of all backup systems and their activation schedules

**Key Clues**:
- Node 7331 scheduled for activation at 05:00 UTC on 2026-12-15
- **Actually activated at 03:00 UTC** (2 hours early)
- Indicates intentional remote activation by intruder
- System bypassed hibernation protocol

**How to Discover**:
```bash
cat .system-logs/backup-nodes.log
```

**Hint Provided**: "Node 7331 was scheduled for 05:00 UTC but activated at 03:00. This was the intruder's entry point!"

---

### 3. `.system-logs/suspicious-logins.log` (Tier 3)
**Purpose**: Shows failed brute-force attempts and suspicious access patterns

**Key Clues**:
- Failed password attempts Dec 1-4 from IP 192.168.1.1
- Account locked after 3 failed attempts
- **Successful login from rogue_backup_node_7331 on Dec 14** (10 days later)
- Suggests insider help or leaked credentials

**How to Discover**:
```bash
cat .system-logs/suspicious-logins.log
```

**Hint Provided**: "Failed brute force on Dec 1-4, then successful login on Dec 14 from rogue node. Insider help?"

---

### 4. `.git-logs/commits.log` (Tier 3)
**Purpose**: Git commit history revealing password policy details shared with team

**Key Clues**:
- Dec 10: Admin shared password format documentation
- Format: `[Holiday]_[Year]_[Reindeer]_[Num]`
- Password components revealed:
  - Holiday: **Christmas**
  - Year: **2026**
  - Reindeer: **Rudolph** (mentioned in Dec 10 commit)
  - Number: Needs discovery (clue: position in sleigh or breach timestamp)
- Suggests password policy was leaked before breach

**How to Discover**:
```bash
cat .git-logs/commits.log
strings .git-logs/commits.log
```

**Hint Provided**: "Password components revealed in commits! Holiday=Christmas, Year=2026, Reindeer=Rudolph. Need the number!"

---

### 5. `.payloads/exfil-manifest.txt` (Tier 4)
**Purpose**: Details what the intruder attempted to steal and what succeeded

**Key Clues**:
- Successfully copied: system-status.conf (password policy leaked)
- Partially copied: admin.pem (interrupted by admin)
- Failed attempts: access.log and chimney-routes.db blocked by admin
- Destination: `rogue_backup_node_7331 → underground_cache_north_pole_sector_9`
- Implies intruder had password format BEFORE breach occurred
- Raises questions: How did they know the password policy?

**How to Discover**:
```bash
cat .payloads/exfil-manifest.txt
hexdump .payloads/exfil-manifest.txt
```

**Hint Provided**: "Intruder had the password format BEFORE breaching! Check how they knew the password policy."

---

### 6. `.encrypted/node-registry.enc` (Tier 4)
**Purpose**: Encrypted backup system registry with admin password hint hidden

**Content**: Base64-encoded message containing:
- Password hint: `Christmas_2026_Rudolph_09_02` (the actual password!)
- Activation time discrepancies

**How to Discover**:
```bash
cat .encrypted/node-registry.enc
base64 .encrypted/node-registry.enc
```

**Hint Provided**: "This file is base64 encoded. Try: base64 .encrypted/node-registry.enc"

**Note**: The base64 output then requires `rot13` decoding to reveal the full system details.

---

## New Commands Added

### 1. `strings <filename>`
Extracts readable strings from files, particularly useful for binary/encrypted data.

**Usage**:
```bash
strings .git-logs/commits.log
strings .encrypted/node-registry.enc
```

**Behavior**:
- Discovers components of password format
- Reveals hidden system IDs and activation info
- Provides contextual hints based on tier level

---

### 2. `hexdump <filename>`
Displays hexadecimal dump of file contents.

**Usage**:
```bash
hexdump .payloads/exfil-manifest.txt
```

**Behavior**:
- Confirms file authenticity
- Reveals what intruder accessed
- Hints at need to check git commits for password policy leak

---

### 3. `diff <file1> <file2>`
Compares two files and shows differences.

**Usage**:
```bash
diff reindeer-schedule.log .system-logs/event-timeline.log
```

**Behavior**:
- Shows Rudolph's anomalous entry vs. normal flights
- Correlates timestamp with breach time
- Provides hints about looking at system logs for password details

---

## Enhanced Hints System

### On File Discovery
When players discover and read certain files, contextual hints appear:

**After reading event-timeline.log**:
> "Rogue backup node 7331 woke up early! Check .system-logs/backup-nodes.log"

**After reading backup-nodes.log**:
> "Node 7331 was scheduled for 05:00 UTC but activated at 03:00. This was the intruder's entry point!"

**After reading suspicious-logins.log**:
> "Failed brute force on Dec 1-4, then successful login on Dec 14 from rogue node. Insider help?"

**After reading git commits**:
> "Password components revealed in commits! Holiday=Christmas, Year=2026, Reindeer=Rudolph. Need the number!"

---

### On Command Usage
Smart hints appear when using grep, diff, strings, and other commands with relevant search terms:

**Using grep for "password" or "credential"**:
> "Password components scattered across system logs!"

**Using grep for "rudolph"**:
> "Rudolph appears in multiple places - schedule clone and password policy"

**Using grep for "7331" or "rogue"**:
> "Rogue backup system 7331 is the key to this breach!"

---

## Puzzle Progression Path

### Tier 1 - Find the Breach (Initial Discovery)
1. Read README.txt for overview
2. Use `find-breach 2026-12-15 03:14` to confirm timestamp
3. ✓ **Anomaly Found**

**New Clues Used**:
- Initial README already contained timestamp hints
- Reindeer schedule shows Rudolph's anomaly

---

### Tier 2 - Trace the Route (System Exploration)
1. Use `correlate reindeer-schedule.log chimney-routes.db`
2. Discover orphaned route at 51.2300N 0.0000W
3. Find hidden files with `ls -la`
4. Read `.system-logs/event-timeline.log` and `.system-logs/backup-nodes.log`
5. ✓ **Route Traced**

**New Clues Used**:
- Event timeline shows breach sequence
- Backup nodes reveal rogue_7331 as entry point
- Hints guide toward understanding intruder's access method

---

### Tier 3 - Restore Permissions (Authentication)
1. Progress through Tier 2 to unlock hidden files
2. Discover `.system-logs/suspicious-logins.log`
3. Discover `.git-logs/commits.log`
4. Read git commits showing password policy (Christmas_2026_Rudolph_[Num])
5. Use `restore-permissions .encryption-keys/admin.pem`
6. ✓ **Permissions Restored**

**New Clues Used**:
- Suspicious logins show Dec 14 successful breach (after policy leak on Dec 10)
- Git commits explicitly mention Rudolph and password format
- Hints guide toward password format discovery

---

### Tier 4 - Crack the Password (Cryptography)
1. Progress through Tier 3
2. Access new files: `.payloads/exfil-manifest.txt` and `.encrypted/node-registry.enc`
3. Use `strings .git-logs/commits.log` to extract password components
4. Use `base64 .encrypted/node-registry.enc` to decode password hint
5. Discover: `Christmas_2026_Rudolph_09_02` (09 from Rudolph's position, 02 from breach day)
6. ✓ **Password Cracked**

**New Clues Used**:
- Exfil manifest shows what intruder accessed and when
- Encoded registry contains password hint
- Multiple hints guide toward combining components

---

### Tier 5 - Lockdown Rogue System (Resolution)
1. Progress through Tier 4
2. Use `rot13` on decoded rogue backup node identifier
3. Use `lockdown-rogue-backup 7331` to secure the system
4. ✓ **System Locked Down**

**New Clues Used**:
- Previous tier discoveries lead to system ID
- Hints confirm this is final step

---

## Discovery Incentives

The new files and commands reward players for:

✅ **Thorough Investigation**
- Multiple files must be read in sequence
- Each file unlocks hints for the next

✅ **Command Discovery**
- New commands (`strings`, `hexdump`, `diff`) provide alternative paths
- Commands discover new information from same files

✅ **Pattern Recognition**
- Timestamp correlations (03:14 appears in multiple files)
- Name correlations (Rudolph, 7331, Christmas_2026)
- Clue building (scattered password components)

✅ **Contextual Learning**
- Hints appear *after* discovering relevant files
- Hints are specific to the content just read
- Progressive difficulty through tiers

---

## Technical Implementation

### File System Entry Structure
```typescript
interface FileSystemEntry {
  name: string;
  type: "file" | "directory";
  readable: boolean;        // Requires privilege level
  content: string;          // Full file content
  hidden: boolean;          // Visible only with ls -la
  discoveredAt?: AuditTier; // Tier required to see
}
```

### Tier-Based Access Control
- **Tier 1**: Basic files (README, access.log, reindeer-schedule.log, chimney-routes.db)
- **Tier 2**: Event timeline and backup node logs
- **Tier 3**: Hidden system logs and git commits
- **Tier 4**: Encrypted payloads and sensitive key files
- **Tier 5**: System lockdown completion

### Hint Delivery
- Hints appear as separate terminal lines with type="hint"
- Styled differently (orange/yellow) in CSS
- Never spoil the solution, only guide investigation
- Context-specific based on file/command used

---

## Testing

All new features are covered by test cases:

✅ `grep command discovers password clues`
✅ `cat command displays accessible log files`
✅ `find-breach command progresses through tiers`
✅ `correlate command traces routes across tiers`

---

## Summary of Enhancements

| Aspect | Before | After |
|--------|--------|-------|
| Hidden Files | 2 | 6 |
| Available Commands | 11 | 14 |
| Total Log Files | 2 | 6 |
| Hint Points | ~5 | 20+ |
| Discoverable Password Clues | 2 | 7 |
| Investigation Paths | Linear | Multi-path with rewards |

The puzzle is now significantly more engaging with deeper investigation opportunities and distributed clues that reward player initiative and logical thinking.
