import test from 'node:test';
import assert from 'node:assert/strict';
import { createGovernor, isSoftwareRenderer, lower, pickTier } from '../src/lib/quality.ts';

test('weak hardware starts lower', () => {
  assert.equal(pickTier({ memory: 8, cores: 12, desktop: true }), 'high');
  assert.equal(pickTier({ memory: 4, cores: 8, desktop: true }), 'medium');
  assert.equal(pickTier({ memory: 8, cores: 8, desktop: false }), 'medium');
  assert.equal(pickTier({ memory: 2, cores: 8, desktop: true }), 'low');
  assert.equal(pickTier({ cores: 2, desktop: true }), 'low');
  assert.equal(pickTier({ saveData: true, desktop: true }), 'low');
  assert.equal(pickTier({ desktop: true }), 'high'); // browsers that give no hints
});

test('CPU renderers are recognised', () => {
  assert.ok(isSoftwareRenderer('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device), SwiftShader driver)'));
  assert.ok(isSoftwareRenderer('Microsoft Basic Render Driver'));
  assert.ok(!isSoftwareRenderer('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)'));
});

/** Run the governor over `count` frames spaced `gap` ms apart; returns the tier it ends on. */
function run(gap, count, tier = 'high') {
  const slow = createGovernor(0);
  let now = 3000;
  for (let i = 0; i < count; i++) {
    now += gap;
    if (slow(gap, now, tier)) tier = lower(tier);
  }
  return tier;
}

test('steps down only when frames are really late', () => {
  assert.equal(run(16.7, 600), 'high');
  assert.equal(run(33.4, 600), 'low'); // a 30 Hz screen settles on low, not on a still picture
  assert.equal(run(70, 600), 'static');
  assert.equal(run(1000, 600), 'high'); // background tab
});
