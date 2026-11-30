import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "fs";

function solve(): void {
  let files: string[] = [];
  try { files = readdirSync("/input"); } catch { /* none */ }
  mkdirSync("/output", { recursive: true });
  if (files.length === 0) { writeFileSync("/output/.out", ""); return; }
  const name = files[0];
  const buf = readFileSync("/input/" + name);
  const u8 = new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  const n = buf.length;

  let cap = 1 << 16;
  let mask = cap - 1;
  let h1T = new Int32Array(cap);
  let h2T = new Int32Array(cap);
  let countT = new Uint32Array(cap);
  let lenT = new Uint16Array(cap);
  let offT = new Uint32Array(cap);
  let pool = new Uint8Array(1 << 20);
  let poolLen = 0;
  let used = 0;

  function rehash(): void {
    const oc = cap;
    cap <<= 1; mask = cap - 1;
    const nh = new Int32Array(cap), nh2 = new Int32Array(cap), nc = new Uint32Array(cap),
      nl = new Uint16Array(cap), no = new Uint32Array(cap);
    for (let i = 0; i < oc; i++) {
      if (h1T[i] === 0) continue;
      let s = (Math.imul(h1T[i], 0x9e3779b1) >>> 12) & mask;
      while (nh[s] !== 0) s = (s + 1) & mask;
      nh[s] = h1T[i]; nh2[s] = h2T[i]; nc[s] = countT[i]; nl[s] = lenT[i]; no[s] = offT[i];
    }
    h1T = nh; h2T = nh2; countT = nc; lenT = nl; offT = no;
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
      const sh = h1T[slot];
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
        h1T[slot] = a; h2T[slot] = h2; countT[slot] = 1; lenT[slot] = len; offT[slot] = off;
        if (++used * 5 > (cap * 3)) rehash();
        break;
      }
      if (sh === a && h2T[slot] === h2) { countT[slot]++; break; }
      slot = (slot + 1) & mask;
    }
  }

  function byteCmp(oa: number, la: number, ob: number, lb: number): number {
    const m = la < lb ? la : lb;
    for (let k = 0; k < m; k++) { const d = pool[oa + k] - pool[ob + k]; if (d !== 0) return d; }
    return la - lb;
  }
  const bestC = new Uint32Array(10);
  const bestO = new Uint32Array(10);
  const bestL = new Uint16Array(10);
  let bn = 0;
  for (let s = 0; s < cap; s++) {
    if (h1T[s] === 0) continue;
    const c = countT[s], o = offT[s], l = lenT[s];
    let pos = bn;
    for (let p = 0; p < bn; p++) {
      if (c > bestC[p] || (c === bestC[p] && byteCmp(o, l, bestO[p], bestL[p]) < 0)) { pos = p; break; }
    }
    if (pos >= 10) continue;
    if (bn < 10) bn++;
    for (let q = (bn < 10 ? bn : 10) - 1; q > pos; q--) { bestC[q] = bestC[q - 1]; bestO[q] = bestO[q - 1]; bestL[q] = bestL[q - 1]; }
    bestC[pos] = c; bestO[pos] = o; bestL[pos] = l;
  }

  let out = "";
  for (let p = 0; p < bn; p++) {
    out += Buffer.from(pool.subarray(bestO[p], bestO[p] + bestL[p])).toString("latin1") + " " + bestC[p] + "\n";
  }
  writeFileSync("/output/" + name.replace(/\.in$/, ".out"), out, "latin1");
}
solve();
