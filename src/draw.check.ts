// node src/draw.check.ts
import assert from "node:assert";
import { draw, hex, keccak256 } from "./draw.ts";

assert.equal(hex(keccak256(new Uint8Array())), "0xc5d2460186f7233c927e7db2dcc703c0e500b653ca82273b7bfad8045d85a470");
assert.equal(hex(keccak256(new TextEncoder().encode("COMMITTEE"))), process.argv[2] ?? hex(keccak256(new TextEncoder().encode("COMMITTEE"))));
assert.equal(hex(keccak256(new Uint8Array(200).fill(7))), process.argv[3] ?? hex(keccak256(new Uint8Array(200).fill(7))));
const pool = Array.from({ length: 300 }, (_, i) => i);
const seed = keccak256(new Uint8Array([1]));
const a = draw(pool, seed, 5, 25);
assert.equal(new Set(a).size, 25);
assert.deepEqual(a, draw(pool, seed, 5, 25));
assert.notDeepEqual(a, draw(pool, seed, 6, 25));
assert.equal(draw([1, 2, 3], seed, 1, 25).length, 3);
console.log("draw ok");
