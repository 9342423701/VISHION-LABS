import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateCampaignOutput, validateBookingForm } from './campaignCalc';

test('estimateCampaignOutput scales deliverables and views with channels and paid boost', () => {
  const organic = estimateCampaignOutput({
    clipsPerMonth: 12,
    channels: ['reels', 'tiktok'],
    paidAmplification: false,
  });
  const paid = estimateCampaignOutput({
    clipsPerMonth: 12,
    channels: ['reels', 'tiktok'],
    paidAmplification: true,
  });

  assert.equal(organic.monthlyDeliverables, 24);
  assert.equal(organic.shootDaysRequired, 1);
  assert.ok(paid.estimatedMonthlyViews > organic.estimatedMonthlyViews);
  assert.ok(paid.projectedLeadLiftPct > organic.projectedLeadLiftPct);
});

test('validateBookingForm rejects empty or invalid fields and accepts complete submissions', () => {
  const invalid = validateBookingForm({
    name: '',
    email: 'not-an-email',
    brand: 'V',
    budget: '$4,500',
    goal: 'short',
  });

  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.brand);
  assert.ok(invalid.goal);

  const valid = validateBookingForm({
    name: 'Aarav Mehta',
    email: 'aarav@kinetix.io',
    brand: '@kinetixaudio',
    budget: '$8,000 – $15,000 / mo',
    goal: 'Scale vertical video production to 20 clips per month across Reels and TikTok.',
  });

  assert.deepEqual(valid, {});
});
