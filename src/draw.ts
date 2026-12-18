// The committee draw from SystemCommittee.sol: partial Fisher-Yates, keccak seed, rejection sampling.
const MASK = (1n << 64n) - 1n;
const RC: bigint[] = [];
const ROT: number[] = Array(25).fill(0);
{
  let r = 1;
  for (let i = 0; i < 24; i++) {
    let c = 0n;
    for (let j = 0; j < 7; j++) {
      if (r & 1) c |= 1n << BigInt((1 << j) - 1);
      r = r & 0x80 ? ((r << 1) ^ 0x171) & 0xff : r << 1;
    }
    RC.push(c);
  }
  let x = 1, y = 0;
  for (let t = 0; t < 24; t++) {
    ROT[x + 5 * y] = (((t + 1) * (t + 2)) / 2) % 64;
    [x, y] = [y, (2 * x + 3 * y) % 5];
  }
}
const rotl = (v: bigint, n: number) => (n ? ((v << BigInt(n)) | (v >> BigInt(64 - n))) & MASK : v);

export function keccak256(data: Uint8Array): Uint8Array {
  const rate = 136;
  const buf = new Uint8Array(Math.ceil((data.length + 1) / rate) * rate);
  buf.set(data);
  buf[data.length] ^= 1;
  buf[buf.length - 1] ^= 0x80;
  const s: bigint[] = Array(25).fill(0n);
  for (let o = 0; o < buf.length; o += rate) {
    for (let i = 0; i < rate; i++) s[i >> 3] ^= BigInt(buf[o + i]) << BigInt((i & 7) * 8);
    for (let r = 0; r < 24; r++) {
      const c = [0, 1, 2, 3, 4].map((x) => s[x] ^ s[x + 5] ^ s[x + 10] ^ s[x + 15] ^ s[x + 20]);
      for (let i = 0; i < 25; i++) s[i] ^= c[((i % 5) + 4) % 5] ^ rotl(c[((i % 5) + 1) % 5], 1);
      const b: bigint[] = Array(25);
      for (let x = 0; x < 5; x++) for (let y = 0; y < 5; y++) b[y + 5 * ((2 * x + 3 * y) % 5)] = rotl(s[x + 5 * y], ROT[x + 5 * y]);
      for (let i = 0; i < 25; i++) {
        const y = 5 * Math.floor(i / 5);
        s[i] = b[i] ^ (~b[y + ((i + 1) % 5)] & MASK & b[y + ((i + 2) % 5)]);
      }
      s[0] ^= RC[r];
    }
  }
  return Uint8Array.from({ length: 32 }, (_, i) => Number((s[i >> 3] >> BigInt((i & 7) * 8)) & 255n));
}

export const hex = (b: Uint8Array) => "0x" + Array.from(b, (v) => v.toString(16).padStart(2, "0")).join("");
const word = (n: number | bigint) => Uint8Array.from(BigInt(n).toString(16).padStart(64, "0").match(/../g)!, (h) => parseInt(h, 16));
const concat = (...a: Uint8Array[]) => Uint8Array.from(a.flatMap((x) => [...x]));
const ascii = (s: string) => new TextEncoder().encode(s);

function uniform(x: Uint8Array, n: number) {
  const N = BigInt(n), span = 1n << 256n, limit = span - (span % N);
  let y = BigInt(hex(x));
  while (y >= limit) y = BigInt(hex(keccak256(word(y))));
  return Number(y % N);
}

/** Picks up to `need` distinct entries of `ready`, as `_draw` does on chain. */
export function draw<T>(ready: T[], seed: Uint8Array, epoch: number, need: number, chainId = 9988990): T[] {
  const cand = [...ready];
  const out: T[] = [];
  const e = word(epoch).slice(28); // uint32, packed
  for (let i = 0; out.length < need && i < cand.length && i < 200; i++) {
    const h = keccak256(concat(seed, ascii("COMMITTEE"), word(chainId), e, word(i)));
    const j = i + uniform(h, cand.length - i);
    [cand[i], cand[j]] = [cand[j], cand[i]];
    out.push(cand[i]);
  }
  return out;
}
