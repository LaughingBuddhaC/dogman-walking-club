// One-off data import, run by the first /api/club request after deploy; the claim in hash 'seeds' makes it run once.
import * as s from './_store.js';
import { PACK } from './_seed-data.js';

export async function seedWalk() {
  // Django, Rocky and Szilva join The DogMan Pack as Best Friends Forever.
  if (await s.claimSeed('pack-django-rocky-szilva-2026-11-28')) {
    for (const d of PACK) {
      const photo = await s.savePhoto(d.photo);
      await s.saveDog({ id: s.newId(), name: d.name, breed: d.breed, note: '', photo: photo || '', at: new Date().toISOString(),
        feedback: d.feedback, stay: d.stay, traits: d.traits, bff: true });
    }
  }
}
