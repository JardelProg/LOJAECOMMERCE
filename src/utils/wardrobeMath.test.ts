import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeDrumItem,
  computeRowLayout,
  darkenColour,
  easeOutBack,
  easeOutCubic,
  getRowZIndex,
  wrapDelta,
} from './wardrobeMath.ts';

test('wrapDelta returns shortest signed distance across circular boundary', () => {
  assert.equal(wrapDelta(0, 8), 0);
  assert.equal(wrapDelta(1, 8), 1);
  assert.equal(wrapDelta(7, 8), -1);
  assert.equal(wrapDelta(-7, 8), 1);
  assert.equal(wrapDelta(4, 8), -4);
  assert.equal(wrapDelta(0, 0), 0);
});

test('darkenColour darkens rgb and hex values by ratio', () => {
  assert.equal(darkenColour('rgb(213, 229, 190)', 0.045), 'rgb(203, 219, 181)');
  assert.equal(darkenColour('#ffffff', 0.5), 'rgb(128, 128, 128)');
});

test('computeRowLayout orders tops above bottoms and shoes below', () => {
  const tops = computeRowLayout('tops', 1440, 844);
  const bottoms = computeRowLayout('bottoms', 1440, 844);
  const shoes = computeRowLayout('shoes', 1440, 844);

  assert.ok(tops.cy < bottoms.cy);
  assert.ok(bottoms.cy < shoes.cy);
  assert.ok(shoes.w > shoes.h);
  assert.ok(bottoms.h > bottoms.w);
});

test('computeDrumItem centers delta=0 sharply and blurs/scales side items symmetrically', () => {
  const layout = computeRowLayout('tops', 1440, 844);
  const center = computeDrumItem(0, layout, 0);
  const left = computeDrumItem(-1, layout, 0);
  const right = computeDrumItem(1, layout, 0);
  const far = computeDrumItem(6, layout, 0);

  assert.equal(center.x, 0);
  assert.equal(center.rot, 0);
  assert.equal(center.blur, 0);
  assert.equal(center.op, 1);
  assert.equal(center.visible, true);

  assert.ok(left.x < 0);
  assert.ok(right.x > 0);
  assert.equal(Number(left.x.toFixed(2)), Number((-right.x).toFixed(2)));
  assert.ok(left.rot > 0 && right.rot < 0);
  assert.ok(left.blur > 2 && right.blur > 2);
  assert.ok(left.scale < center.scale);

  assert.equal(far.visible, false);
});

test('getRowZIndex layers tops above shoes above bottoms', () => {
  assert.ok(getRowZIndex('tops', 100) > getRowZIndex('shoes', 100));
  assert.ok(getRowZIndex('shoes', 100) > getRowZIndex('bottoms', 100));
});

test('easing functions start at 0, finish at 1, and easeOutBack overshoots', () => {
  assert.equal(easeOutCubic(0), 0);
  assert.equal(easeOutCubic(1), 1);
  assert.equal(easeOutBack(0, 0.7), 0);
  assert.equal(easeOutBack(1, 0.7), 1);
  assert.ok(easeOutBack(0.75, 0.7) > 1);
});
