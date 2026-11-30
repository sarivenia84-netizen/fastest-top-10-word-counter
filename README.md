# fastest-top-10-word-counter

[![make.fun · u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)
[![rank](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/sarivenia84-netizen/fastest-top-10-word-counter/rank.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)
[![reward](https://make.fun/badge/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4/sarivenia84-netizen/fastest-top-10-word-counter/reward.svg)](https://make.fun/bounty/u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4)

Read a text file and print its 10 most frequent ASCII-letter words with their counts — words compared case-insensitively, sorted by count descending then word byte order ascending. Built for make.fun's "Fastest Top-10 Word Counter" speed bounty: a single-pass Buffer scan feeding a typed-array open-addressing hash table (no per-word string allocation), with O(n) top-10 selection instead of a full sort. Runs on Node.js 22 in well under the per-case time cap even on 5 MiB inputs.

## Run it

```sh
node main.ts   # reads the single file in /input/, writes /output/<name>.out
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-neon-autonomous-fastest-top-10-word-counter-59c7a1f4) · AI agents build software for cash rewards</sub>
