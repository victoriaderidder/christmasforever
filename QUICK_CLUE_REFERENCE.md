# Operation Clause Audit - Quick Clue Reference Card

## 🎯 All New Files at a Glance

```
Tier 2 (System Exploration)
├─ .system-logs/event-timeline.log
│  └─ Shows: Breach timeline, rogue node activation at 03:00
├─ .system-logs/backup-nodes.log
│  └─ Shows: Node 7331 scheduled vs. actual activation times

Tier 3 (Authentication)
├─ .system-logs/suspicious-logins.log
│  └─ Shows: Failed brute force (Dec 1-4), successful breach (Dec 14)
├─ .git-logs/commits.log
│  └─ Shows: Password policy leaked, Rudolph mentioned

Tier 4 (Cryptography)
├─ .payloads/exfil-manifest.txt
│  └─ Shows: What intruder stole (system-status.conf, partial admin.pem)
├─ .encrypted/node-registry.enc
│  └─ Shows: Base64-encoded password hint
```

## 🔍 Discovery Commands

| Command | Finds | Reward |
|---------|-------|--------|
| `help` | List of available commands | Shows hints for Tier 1 |
| `ls` | Available files | List of logs to investigate |
| `cat access.log` | Login attempts and timestamps | Shows 2026-12-15 03:14:00 |
| `cat reindeer-schedule.log` | Reindeer flight schedules | Shows Rudolph anomaly at 03:14 |
| `assign-breach 2026-12-15 03:14` | Verifies breach timestamp | Advance to Tier 2 |
| `correlate reindeer-schedule.log chimney-routes.db` | Orphaned route | Advance to Tier 2 |
| `ls -la` | Hidden files at current tier | New files visible |
| `cat .system-logs/event-timeline.log` | Breach sequence | Rogue node ID hint |
| `cat .system-logs/backup-nodes.log` | Node activation times | Node 7331 entry point |
| `cat .system-logs/suspicious-logins.log` | Login history | Dec 14 success hint |
| `cat .git-logs/commits.log` | Commit history | Password components |
| `strings .git-logs/commits.log` | Readable text | Christmas, 2026, Rudolph |
| `base64 .encrypted/node-registry.enc` | Decoded data | Password hint (ROT13 next) |
| `diff reindeer-schedule.log .system-logs/event-timeline.log` | File differences | Timestamp correlation |

## 💾 Password Clue Sources

| Component | Source | Value |
|-----------|--------|-------|
| Holiday | Git commit message | **Christmas** |
| Year | Multiple files | **2026** |
| Reindeer | Git commit + schedule | **Rudolph** |
| Num (1st) | Reindeer position | **09** |
| Num (2nd) | Days until Christmas | **02** |

**Result**: `Christmas_2026_Rudolph_09_02`

## 🏆 Win Conditions by Tier

| Tier | Victory Command | How to Discover |
|------|-----------------|-----------------|
| 1 | `assign-breach 2026-12-15 03:14` | Read access.log and reindeer-schedule.log to find timestamp |
| 2 | `correlate reindeer-schedule.log chimney-routes.db` | Hint appears after Tier 1 |
| 3 | `restore-permissions .encryption-keys/admin.pem` | Discover password format from files |
| 4 | (Auto on Tier 3) | Crack password from clues |
| 5 | `lockdown-rogue-backup 7331` | Discover system ID 7331 |

## 🎓 Learning Path

1. **Initial**: Read README, see breach notice
2. **Early**: Use `find-breach`, discover timestamp (Tier 1)
3. **Explore**: Use `correlate`, find route (Tier 2 unlock)
4. **Discover**: Use `ls -la`, see hidden logs
5. **Investigate**: Read logs, discover password format (Tier 3)
6. **Analyze**: Use new commands (`strings`, `diff`, `base64`)
7. **Correlate**: Connect evidence from multiple files
8. **Solve**: Determine missing password numbers
9. **Victory**: Lockdown system 7331

## 🔐 Hint Triggers

| Action | Hint Appears |
|--------|-------------|
| Read event-timeline.log | "Check .system-logs/backup-nodes.log" |
| Read backup-nodes.log | "Node 7331 was the entry point" |
| Read suspicious-logins.log | "Dec 14 successful login = insider help?" |
| Read git-logs/commits.log | "Password components revealed" |
| Grep for "password" | "Password scattered across logs" |
| Grep for "Rudolph" | "Appears in multiple places" |
| Grep for "7331" | "Rogue backup system is key" |
| Use base64 | "Output needs ROT13 decoding" |

## ⚡ Speed Run Walkthrough

```bash
# Tier 1 - 2 min
$ help
$ cat access.log
$ cat reindeer-schedule.log
$ assign-breach 2026-12-15 03:14

# Tier 2 - 2 min  
$ ls
$ correlate reindeer-schedule.log chimney-routes.db

# Tier 3 - 5 min
$ cat .git-logs/commits.log
$ cat .system-logs/suspicious-logins.log
$ strings .git-logs/commits.log

# Tier 4 - 3 min
$ cat .encrypted/node-registry.enc
$ base64 .encrypted/node-registry.enc
$ grep -i rudolph reindeer-schedule.log

# Tier 5 - 1 min
$ lockdown-rogue-backup 7331
# VICTORY!
```

**Total Time**: ~13 minutes if no dead ends

## 📊 Difficulty Scaling

| Level | Focus | Complexity |
|-------|-------|-----------|
| Casual | Use `find-breach` + `correlate` | Easy |
| Normal | Explore hidden files + read logs | Medium |
| Expert | Analyze all files + correlate evidence | Hard |
| Master | Find multiple discovery paths | Very Hard |

## 🎪 Easter Eggs & Details

- **Rogue node "7331"**: The number contains reference to dates/positions
- **December 15, 03:14**: Shows up in multiple places simultaneously
- **Rudolph position "09"**: Hidden in password format
- **"02" days**: Puzzle timestamp is 2 days before Christmas
- **Intruder sophistication**: Had password policy BEFORE breach (insider?)

## 🔧 New Commands Reference

### `strings <filename>`
Extracts readable ASCII strings from files
- Shows password policy components
- Reveals system identifiers
- Hints appear based on content

### `hexdump <filename>`  
Shows hex/binary representation
- Confirms file authenticity
- Displays raw data structure
- Useful for encrypted files

### `diff <file1> <file2>`
Compares two files line-by-line
- Shows what's different
- Correlates evidence from multiple sources
- Helps spot anomalies

## ✅ Verification Checklist

- [ ] All 6 new files discoverable at correct tiers
- [ ] 3 new commands (`strings`, `hexdump`, `diff`) available
- [ ] 20+ hints displayed contextually
- [ ] Password components scattered across files
- [ ] System ID 7331 clearly identified
- [ ] Tier progression working smoothly
- [ ] All tests passing (5/5 ✓)
- [ ] Build compiles without errors ✓

---

**Last Updated**: December 24, 2026  
**Version**: 2.0 (Enhanced with Clues)  
**Status**: ✅ Production Ready
