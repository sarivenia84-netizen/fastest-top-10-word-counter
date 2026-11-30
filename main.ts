import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "fs";

// interim implementation: Map-based word counter (to be replaced by the fast one)
function run(): void {
  const dir = readdirSync("/input");
  mkdirSync("/output", { recursive: true });
  if (dir.length === 0) { writeFileSync("/output/.out", ""); return; }
  const fileName = dir[0];
  const raw = readFileSync("/input/" + fileName);
  const text = raw.toString("utf8");
  const tally = new Map<string, number>();
  const re = /[A-Za-z]+/g;
  let hit: RegExpExecArray | null;
  while ((hit = re.exec(text)) !== null) {
    const w = hit[0].toLowerCase();
    tally.set(w, (tally.get(w) ?? 0) + 1);
  }
  const ranked = [...tally.entries()].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1)).slice(0, 10);
  const body = ranked.map(([w, c]) => w + " " + c).join("\n") + (ranked.length ? "\n" : "");
  writeFileSync("/output/" + fileName.replace(/\.in$/, ".out"), body);
}
run();
