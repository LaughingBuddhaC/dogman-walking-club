// One-off data fix, run by the first /api/club request after deploy; the claim in hash 'seeds' makes it run once.
import * as s from './_store.js';

export async function seedWalk() {
  // The Boris walk of 10 Dec was published twice: keep one of each identical own walk (same day, dogs, km, minutes).
  if (await s.claimSeed('dedupe-own-walks-2026-12-20')) {
    const raw = await s.showcaseRaw(), seen = new Set();
    for (const k of Object.keys(raw).sort()) {
      const e = raw[k];
      if (!e.own) continue;
      const sig = [e.date, e.dog, e.km, e.minutes].join('|');
      if (seen.has(sig)) await s.deleteWalk(k); else seen.add(sig);
    }
  }
}
