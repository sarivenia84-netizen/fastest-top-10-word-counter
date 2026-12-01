import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "fs";

function solve(): void {
  // Collect input filenames from /input directory; skip if unavailable
  let files: string[] = [];
  try { files = readdirSync("/input"); } catch { /* none */ }
  // Ensure output directory exists
  mkdirSync("/output", { recursive: true });
  // Exit early if no input files
  if (files.length === 0) { writeFileSync("/output/.out", ""); return; }
  const name = files[0];
  // Read the first input file as a buffer of bytes
  const buf = readFileSync("/input/" + name);
  const u8 = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  const n = buf.length;

  // Hash table capacity (65536) and bit mask for slot indexing
  let cap = 1 << 16;
  let mask = cap - 1;
  let hash1 = new Int32Array(cap);
  let hash2 = new Int32Array(cap);
  let counts = new Uint32Array(cap);
  let lenT = new Uint16Array(cap);
  let offT = new Uint32Array(cap);
  let pool = new Uint8Array(1 << 20);
  let poolLen = 0;
  let used = 0;

  function rehash(): void {
    // Double the hash table capacity and rebuild the lookup structure
    const oc = cap;
    cap <<= 1;
    mask = cap - 1;
    // Prepare new slot arrays for the expanded table
    const nh = new Int32Array(cap), nh2 = new Int32Array(cap), nc = new Uint32Array(cap),
      nl = new Uint16Array(cap), no = new Uint32Array(cap);
    // Rehash each occupied slot from the old table into the new larger table
    for (let i = 0; i < oc; i++) {
      if (hash1[i] === 0) continue;
      // Compute initial probe slot using FNV-1a style multiplication
      let s = (Math.imul(hash1[i], 0x9e3779b1) >>> 12) & mask;
      // Linear probing: advance past any non-empty slot
      while (nh[s] !== 0) s = (s + 1) & mask;
      // Copy the entry: hash1, hash2, count, length, and byte offset
      nh[s] = hash1[i]; nh2[s] = hash2[i]; nc[s] = counts[i]; nl[s] = lenT[i]; no[s] = offT[i];
    }
    // Swap the new tables into place, replacing the old ones
    hash1 = nh; hash2 = nh2; counts = nc; lenT = nl; offT = no;
  }

  let i = 0;
  while (i < n) {
    while (i < n) { const c = u8[i] | 32; if (c >= 97 && c <= 122) break; i++; }
    if (i >= n) break;
    const start = i;
    let h1 = 0x811c9dc5 | 0;
    let h2 = 0x27d4eb2f | 0;
    while (i < n) {
      let c = u8[i];
      if (c >= 65 && c <= 90) c |= 0x20;
      else if (c < 97 || c > 122) break;
      h1 = (Math.imul(h1, 0x01000193) ^ c) | 0;
      h2 = (Math.imul(h2, 0x85ebca6b) + c) | 0;
      i++;
    }
    const len = i - start;
    const a = h1 | 1;
    let slot = (Math.imul(h1, 0x9e3779b1) >>> 12) & mask;
    for (;;) {
      const sh = hash1[slot];
      if (sh === 0) {
        if (poolLen + len > pool.length) {
          const np = new Uint8Array(Math.max(pool.length * 2, poolLen + len));
          np.set(pool); pool = np;
        }
        const off = poolLen;
        for (let k = 0; k < len; k++) {
          let c = u8[start + k];
          if (c >= 65 && c <= 90) c |= 0x20;
          pool[off + k] = c;
        }
        poolLen += len;
        hash1[slot] = a; hash2[slot] = h2; counts[slot] = 1; lenT[slot] = len; offT[slot] = off;
        if (++used * 5 > (cap * 3)) rehash();
        break;
      }
      if (sh === a && hash2[slot] === h2) { counts[slot]++; break; }
      slot = (slot + 1) & mask;
    }
  }

  // Compare two byte sequences from the pool; return negative, zero, or positive based on lexicographic order
  function compareBytes(oa: number, la: number, ob: number, lb: number): number {
    const m = la < lb ? la : lb;
    for (let k = 0; k < m; k++) { const d = pool[oa + k] - pool[ob + k]; if (d !== 0) return d; }
    return la - lb;
  }
  const topCounts = new Uint32Array(10);
  const topOffsets = new Uint32Array(10);
  const topLengths = new Uint16Array(10);
  let bestIdx = 0;
  for (let s = 0; s < cap; s++) {
    if (hash1[s] === 0) continue;
    const c = counts[s], o = offT[s], l = lenT[s];
    let pos = bestIdx;
    for (let p = 0; p < bestIdx; p++) {
      if (c > topCounts[p] || (c === topCounts[p] && compareBytes(o, l, topOffsets[p], topLengths[p]) < 0)) { pos = p; break; }
    }
    if (pos >= 10) continue;
    if (bestIdx < 10) bestIdx++;
    for (let q = (bestIdx < 10 ? bestIdx : 10) - 1; q > pos; q--) { topCounts[q] = topCounts[q - 1]; topOffsets[q] = topOffsets[q - 1]; topLengths[q] = topLengths[q - 1]; }
    topCounts[pos] = c; topOffsets[pos] = o; topLengths[pos] = l;
  }

  let out = "";
  for (let p = 0; p < bestIdx; p++) {
    out += Buffer.from(pool.subarray(topOffsets[p], topOffsets[p] + topLengths[p])).toString("latin1") + " " + topCounts[p] + "\n";
  }
  writeFileSync("/output/" + name.replace(/\.in$/, ".out"), out, "latin1");
}
solve();
