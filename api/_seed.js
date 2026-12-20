// One-off data import, run by the first /api/club request after deploy; the claim in hash 'seeds' makes it run once.
import * as s from './_store.js';
import { WALKS_GUEST } from './_seed-data.js';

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
  // Afternoon walk with Boris and Djan, 20 Dec.
  if (await s.claimSeed('boris-djan-2026-12-20-pm')) {
    for (const w of WALKS_GUEST) {
      const startedAt = Date.parse(`${w.date}T${w.time}:00+01:00`), endedAt = startedAt + w.minutes * 60e3;
      const photo = await s.savePhoto(w.photo), card = await s.savePhoto(w.card);
      const bk = await s.ownWalk(w.date, startedAt), key = `${bk.id}|${w.date}`;
      bk.petList.push({ name: w.guest, type: 'dog', size: '', breed: '' }); bk.pets = 2; bk.dog = `Boris & ${w.guest}`;
      bk.notes = 'Kort lavet i kortstudiet';
      bk.walks = { [w.date]: { km: w.km, minutes: w.minutes, startedAt, key, photo, card, pub: true } };
      const track = { status: 'done', startedAt, endedAt, km: w.km, minutes: w.minutes, points: [], imported: 'strava-image', photo, card, weather: { rain: false, snow: false } };
      await s.saveTrack(key, track); await s.saveBooking(bk);
      await s.setShowcase(key, track, bk, true);
    }
  }
}
