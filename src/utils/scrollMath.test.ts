import test from 'node:test';
import assert from 'node:assert/strict';
import { clamp01, computeStudioCameraPose, getActiveChapterIndex } from './scrollMath';

test('clamp01 bounds non-finite and out-of-range values', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.5), 1);
  assert.equal(clamp01(Number.NaN), 0);
  assert.equal(clamp01(0.42), 0.42);
});

test('getActiveChapterIndex maps scroll boundaries accurately', () => {
  assert.equal(getActiveChapterIndex(0), 0);
  assert.equal(getActiveChapterIndex(0.25), 1);
  assert.equal(getActiveChapterIndex(0.55), 2);
  assert.equal(getActiveChapterIndex(0.75), 3);
  assert.equal(getActiveChapterIndex(0.95), 4);
});

test('computeStudioCameraPose choreographs full-website studio travel from hero to footer', () => {
  const heroPose = computeStudioCameraPose(0, 0, 0);
  const reelPose = computeStudioCameraPose(0.62, 0, 0);
  const endPose = computeStudioCameraPose(1, 0, 0);

  assert.ok(heroPose.brandX > 0, 'Hero stages VISHION LABS 3D lockup on the right stage');
  assert.ok(reelPose.cameraY > heroPose.cameraY, 'Studio reel elevates to crane overhead angle');
  assert.ok(reelPose.beamBoost > heroPose.beamBoost, 'Volumetric beams amplify mid-journey');
  assert.ok(endPose.cameraZ > reelPose.cameraZ, 'Footer pulls back cleanly for finale framing');
});

test('computeStudioCameraPose responds safely to pointer parallax', () => {
  const base = computeStudioCameraPose(0.2, 0, 0);
  const shifted = computeStudioCameraPose(0.2, 1, -1);

  assert.ok(shifted.cameraX > base.cameraX);
  assert.ok(shifted.cameraY > base.cameraY);
});
