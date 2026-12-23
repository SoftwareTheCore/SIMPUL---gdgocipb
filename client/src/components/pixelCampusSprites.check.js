import assert from 'node:assert/strict';
import { createCampusCast, updateAndDrawSprites } from './pixelCampusSprites.js';

function makeCtx() {
  const ops = [];
  return {
    ops,
    fillStyle: '', strokeStyle: '', lineWidth: 1, globalAlpha: 1,
    clearRect() {}, save() {}, restore() {}, translate() {}, rotate() {},
    beginPath() {}, moveTo() {}, lineTo() {}, stroke() {},
    fillRect(x, y, w, h) { ops.push([Math.round(x), Math.round(y), Math.round(w), Math.round(h), this.fillStyle]); },
  };
}

const day = createCampusCast(1200, 420, 'siang');
const night = createCampusCast(1200, 420, 'malam');
assert.ok(night.walkers.length < day.walkers.length, 'night should have fewer walkers');
assert.ok(night.sitters.length < day.sitters.length, 'night should have fewer sitters');
assert.ok(day.leaves.length > 0 && day.birds.length > 0 && day.bikes.length > 0);

const ctx = makeCtx();
updateAndDrawSprites(ctx, day, 0.016, 0);
const f1 = ctx.ops.slice();
assert.ok(f1.length > 20, 'sprites should draw pixel rects');
ctx.ops.length = 0;
updateAndDrawSprites(ctx, day, 0.5, 0.5);
const f2 = ctx.ops.slice();
assert.notDeepEqual(f1, f2, 'sprites should move between frames');
console.log('pixelCampusSprites check ok');
