// Deterministic seeded RNG (mulberry32) and helpers.
// No wall-clock time, no Math.random anywhere in the game.

// mulberry32: a small, fast, deterministic PRNG.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Create an RNG object with helpers bound to one seeded stream.
export function createRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    // Integer in [min, max] inclusive.
    int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    },
    // Pick one element from an array.
    pick(arr) {
      return arr[Math.floor(next() * arr.length)];
    },
    // Weighted letter pick: common letters appear more often.
    letter() {
      const bag =
        'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTTUUUUVVWWXYYZ';
      return bag[Math.floor(next() * bag.length)];
    },
  };
}
