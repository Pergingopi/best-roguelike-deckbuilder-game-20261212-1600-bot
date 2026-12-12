// Seeded randomness: every run is reproducible from its seed word.
// A tiny mulberry32 generator plus helpers the whole game shares.

export function hashSeedWord(word) {
  let h = 2166136261 >>> 0;
  const text = String(word || "ember");
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seedWord) {
  let state = hashSeedWord(seedWord) || 1;
  function nextFloat() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  return {
    next: nextFloat,
    int(min, max) {
      return min + Math.floor(nextFloat() * (max - min + 1));
    },
    pick(list) {
      return list[Math.floor(nextFloat() * list.length)];
    },
    chance(probability) {
      return nextFloat() < probability;
    },
    shuffle(list) {
      const copy = list.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        const tmp = copy[i];
        copy[i] = copy[j];
        copy[j] = tmp;
      }
      return copy;
    },
    sample(list, count) {
      return this.shuffle(list).slice(0, count);
    },
    weighted(entries) {
      let total = 0;
      for (const entry of entries) total += entry.weight;
      let roll = nextFloat() * total;
      for (const entry of entries) {
        roll -= entry.weight;
        if (roll <= 0) return entry.value;
      }
      return entries[entries.length - 1].value;
    },
  };
}

export function randomSeedWord(rng) {
  const heads = ["ember", "ash", "ink", "tide", "moth", "cedar", "opal", "fern", "quartz", "velvet"];
  const tails = ["archive", "lantern", "ledger", "harbor", "garden", "cipher", "bell", "stair", "vault", "song"];
  const source = rng || makeRng(String(Date.now()));
  return source.pick(heads) + "-" + source.pick(tails) + "-" + source.int(10, 99);
}
