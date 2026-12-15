// Lancer : npx esbuild scripts/test-perks.mjs --bundle --platform=node --format=esm --outfile=/tmp/tp.mjs && node /tmp/tp.mjs (depuis la racine)
import assert from 'node:assert/strict';
import { perksOn, effect, planBuy, hasFlag, catalog } from '../worker/perks.js';
import { readFileSync } from 'node:fs';
const PERKS = JSON.parse(readFileSync('app/src/perks.json'));
//
const on = { ...PERKS, enabled: true }, now = 1e12, day = 864e5;
assert.equal(perksOn(), false); assert.equal(catalog().length, 0);
assert.equal(planBuy({}, 99999, 'pk_coin2', now).ok, false);               // désactivé : refuse
assert.equal(effect({ pk_coin2: { until: now + 1 } }, 'tm.coins', now, 10), 10); // désactivé : sans effet
let r = planBuy({}, 1000, 'pk_coin2', now, on); assert.ok(r.ok); assert.equal(r.eclats, 200);
assert.equal(effect(r.state, 'tm.coins', now, 10, on), 20);
assert.equal(effect(r.state, 'tm.coins', now + 8 * day, 10, on), 10);     // expiré
assert.equal(planBuy({}, 10, 'pk_coin2', now, on).error, 'Pas assez d’Éclats');
assert.equal(planBuy({}, 10, 'nope', now, on).error, 'Avantage inconnu');
const s2 = { pk_coin2: { until: now + day }, pk_coin3: { until: now + day } };
assert.equal(effect(s2, 'tm.coins', now, 1, on), 3);                       // plafond ×3
r = planBuy({}, 5000, 'pk_shield', now, on); assert.ok(hasFlag(r.state, 'tm.shield', now + 9e12, on));
assert.equal(planBuy(r.state, 5000, 'pk_shield', now, on).error, 'Déjà possédé');
console.log('perks : OK');
